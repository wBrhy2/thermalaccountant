"""ThermalAccountant – Holistic room climate management for Home Assistant."""

from __future__ import annotations

import hashlib
import json
import logging
from collections.abc import Callable
from datetime import timedelta
from pathlib import Path

import voluptuous as vol
from homeassistant.components.frontend import (
    add_extra_js_url,
    async_register_built_in_panel,
    async_remove_panel,
)
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import Event, HomeAssistant, ServiceCall, SupportsResponse
from homeassistant.helpers import area_registry as ar
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.event import async_track_time_interval
from homeassistant.helpers.typing import ConfigType

from .const import DOMAIN, LEGACY_PANEL_URL_PATH, PLATFORMS, VERSION
from .control.direct_valve import async_release_all_valves, clear_valve_cache
from .coordinator import ThermalAccountantCoordinator
from .deprecation import async_schedule_deprecation_check
from .managers.electrical_provider import ElectricalEstimatorProvider
from .manual_actions.manager import parse_action_event
from .migrate import async_import_legacy_storage, async_migrate_from_legacy
from .store import ThermalAccountantStore
from .utils.area_utils import rooms_with_area
from .utils.device_utils import configured_valves
from .websocket_api import async_pause_room, async_register_websocket_commands, async_resume_room

_LOGGER = logging.getLogger(__name__)

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

CARD_URL = "/thermalaccountant/thermalaccountant-card.js"
PANEL_URL = "/thermalaccountant/thermalaccountant-panel.js"


def _asset_version(js_path: Path) -> str:
    """The version query for a bundled JS asset: version plus a content stamp.

    The stamp makes every rebuild bust the browser module cache, even when the
    integration version itself did not change (a redeployed build of the same
    version otherwise keeps serving the previously cached bundle).
    """
    try:
        stamp = hashlib.md5(js_path.read_bytes(), usedforsecurity=False).hexdigest()[:8]
    except OSError:
        return VERSION
    return f"{VERSION}-{stamp}"


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Set up the ThermalAccountant integration (YAML, runs once)."""
    hass.data.setdefault(DOMAIN, {})
    async_register_websocket_commands(hass)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Set up ThermalAccountant from a config entry."""
    # Ensure the store is created and loaded (once across all entries)
    store = hass.data[DOMAIN].get("store")
    if not store:
        await _async_migrate_storage(hass)
        # v3.0 rename: bring the old RoomMind storage over before the store loads.
        await async_import_legacy_storage(hass)
        store = ThermalAccountantStore(hass)
        await store.async_load()
        hass.data[DOMAIN]["store"] = store

    # v3.0 rename: re-home orphaned RoomMind entities (idempotent; each step is
    # a no-op once done) BEFORE the platforms restore, so the entity classes
    # find the migrated registry rows by unique id instead of creating new ones.
    await async_migrate_from_legacy(hass, entry)

    # One-time notice after the electricity-price supersession: the stored
    # price source now drives the Time-of-Use engine (D1 replacement).
    if getattr(store, "migrated_price_source", ""):
        ir.async_create_issue(
            hass,
            DOMAIN,
            "energy_price_replaced",
            is_fixable=False,
            is_persistent=True,
            severity=ir.IssueSeverity.WARNING,
            translation_key="energy_price_replaced",
            translation_placeholders={"entity": store.migrated_price_source},
        )

    clear_valve_cache()  # after an unload, which stopped valve control
    coordinator = ThermalAccountantCoordinator(hass, entry)
    # Before the first refresh: its commands are what later setpoint changes are judged against (#259)
    entry.async_on_unload(coordinator.device_setpoints.async_track(hass))
    await coordinator.async_config_entry_first_refresh()

    hass.data[DOMAIN][entry.entry_id] = coordinator
    hass.data[DOMAIN]["coordinator"] = coordinator

    async def _async_tick_sequences(_now: object) -> None:
        await coordinator.async_tick_sequences()

    entry.async_on_unload(async_track_time_interval(hass, _async_tick_sequences, timedelta(seconds=60)))

    async def _async_manual_action_event(event: Event) -> None:
        parsed = parse_action_event(str(event.data.get("action") or ""))
        if parsed is None:
            return
        prompt_id, action = parsed
        try:
            await coordinator.async_respond_manual_action(prompt_id, action)
        except ValueError as err:
            _LOGGER.debug("Manual action response ignored: %s", err)

    entry.async_on_unload(hass.bus.async_listen("mobile_app_notification_action", _async_manual_action_event))

    async def _config_sync_exchange(call: ServiceCall) -> dict:
        if call.data.get("protocol_version") != 1:
            return {"protocol_version": 1, "operations": [], "acks": [], "error": "protocol_mismatch"}
        return await coordinator._config_sync.async_receive(
            list(call.data.get("operations") or []),
            [str(item) for item in call.data.get("acks") or []],
        )

    if not hass.services.has_service(DOMAIN, "config_sync_exchange"):
        hass.services.async_register(
            DOMAIN,
            "config_sync_exchange",
            _config_sync_exchange,
            schema=vol.Schema(
                {
                    vol.Required("protocol_version"): int,
                    vol.Optional("operations", default=[]): list,
                    vol.Optional("acks", default=[]): list,
                }
            ),
            supports_response=SupportsResponse.ONLY,
        )
    hass.data[DOMAIN]["electrical_estimator"] = ElectricalEstimatorProvider(coordinator)
    from .managers.tariff_provider import TariffProvider

    hass.data[DOMAIN]["tariff_provider"] = TariffProvider(coordinator)

    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    entry.async_on_unload(async_track_area_changes(hass))

    # Clean up orphaned entities (e.g. cover entities for rooms without covers)
    coordinator.cleanup_orphaned_entities()
    async_schedule_deprecation_check(hass)

    await _async_register_panel(hass)
    await _async_register_card(hass)
    if store.get_settings().get("auto_add_interactive_cards"):
        await coordinator.async_sync_manual_action_dashboard_cards()
    await _async_check_version_mismatch(hass)

    return True


def async_track_area_changes(hass: HomeAssistant) -> Callable[[], None]:
    """A room rests while its Home Assistant area is deleted and runs again once it is back (#494)."""

    async def _async_area_updated(event: Event[ar.EventAreaRegistryUpdatedData]) -> None:
        area_id = event.data["area_id"]
        if hass.data[DOMAIN]["store"].get_room(area_id) is None:
            return
        if event.data["action"] == "remove":
            _LOGGER.info("Area '%s' was deleted, its room rests until the area is back or it is deleted", area_id)
            await async_pause_room(hass, area_id)
        elif event.data["action"] == "create":
            _LOGGER.info("Area '%s' is back, its room runs again", area_id)
            await async_resume_room(hass, area_id)

    unsub: Callable[[], None] = hass.bus.async_listen(ar.EVENT_AREA_REGISTRY_UPDATED, _async_area_updated)
    return unsub


async def _async_migrate_storage(hass: HomeAssistant) -> None:
    """Migrate storage from old 'roomsense' name if present."""
    storage_dir = Path(hass.config.path(".storage"))
    await hass.async_add_executor_job(_migrate_storage_sync, storage_dir)


def _migrate_storage_sync(storage_dir: Path) -> None:
    """Blocking portion of storage migration — must run in an executor."""
    # Rename main storage file
    old_path = storage_dir / "roomsense"
    new_path = storage_dir / "thermalaccountant"
    if old_path.exists() and not new_path.exists():
        old_path.rename(new_path)
        _LOGGER.info("Migrated storage file from 'roomsense' to 'thermalaccountant'")
    # Update the internal storage key so HA's Store recognises the data
    if new_path.exists():
        try:
            data = json.loads(new_path.read_text())
            if data.get("key") == "roomsense":
                data["key"] = "thermalaccountant"
                new_path.write_text(json.dumps(data, indent=2))
                _LOGGER.info("Migrated storage key from 'roomsense' to 'thermalaccountant'")
        except Exception:  # noqa: BLE001
            _LOGGER.warning("Failed to migrate storage key")
    # Migrate history CSV directory
    import shutil

    old_history = storage_dir / "roomsense_history"
    new_history = storage_dir / "thermalaccountant_history"
    if old_history.exists():
        if not new_history.exists():
            old_history.rename(new_history)
            _LOGGER.info("Migrated history directory to 'thermalaccountant_history'")
        else:
            # Both exist — merge old CSVs into new (append old data before new)
            for old_csv in old_history.iterdir():
                new_csv = new_history / old_csv.name
                if new_csv.exists():
                    old_lines = old_csv.read_text().splitlines()
                    new_lines = new_csv.read_text().splitlines()
                    # old_lines[0] is header, old_lines[1:] is data
                    # new_lines[0] is header, new_lines[1:] is new data
                    merged = old_lines + new_lines[1:]
                    new_csv.write_text("\n".join(merged) + "\n")
                else:
                    old_csv.rename(new_csv)
            shutil.rmtree(old_history)
            _LOGGER.info("Merged old history into 'thermalaccountant_history'")


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Unload a ThermalAccountant config entry."""
    unload_ok: bool = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unload_ok:
        await _async_release_all_valves(hass)
    if unload_ok:
        hass.data[DOMAIN].pop(entry.entry_id)
        hass.data[DOMAIN].pop("coordinator", None)
        hass.data[DOMAIN].pop("electrical_estimator", None)
        hass.data[DOMAIN].pop("tariff_provider", None)

    # Remove panel if no entries remain
    if not hass.data[DOMAIN]:
        async_remove_panel(hass, "thermalaccountant")

    return unload_ok


async def _async_release_all_valves(hass: HomeAssistant) -> None:
    """Hand pinned valves back to their TRVs (#413): without ThermalAccountant nobody would.

    A reload pins them again on the next cycle.
    """
    store = hass.data.get(DOMAIN, {}).get("store")
    await async_release_all_valves(
        hass, configured_valves(rooms_with_area(hass, store.get_rooms())) if store is not None else {}
    )


async def _async_check_version_mismatch(hass: HomeAssistant) -> None:
    """Compare in-memory VERSION (from boot) with manifest.json on disk."""
    manifest_path = Path(__file__).parent / "manifest.json"
    try:
        disk_version: str = await hass.async_add_executor_job(lambda: json.loads(manifest_path.read_text())["version"])
    except Exception:  # noqa: BLE001
        return

    if disk_version != VERSION:
        ir.async_create_issue(
            hass,
            DOMAIN,
            "restart_required",
            is_fixable=True,
            is_persistent=False,
            severity=ir.IssueSeverity.WARNING,
            translation_key="restart_required",
            translation_placeholders={"version": disk_version},
        )
        _LOGGER.warning(
            "ThermalAccountant on disk is %s but running %s – restart required",
            disk_version,
            VERSION,
        )
    else:
        ir.async_delete_issue(hass, DOMAIN, "restart_required")


async def _async_asset_version(hass: HomeAssistant, js_path: Path) -> str:
    """_asset_version off the event loop (HA 2026 flags blocking reads in custom setups)."""
    return await hass.async_add_executor_job(_asset_version, js_path)


async def _async_register_card(hass: HomeAssistant) -> None:
    """Load the dashboard card on every frontend page, so it needs no manual resource (#346).

    The version query makes browsers fetch the new card after an update.
    """
    if hass.data[DOMAIN].get("card_registered"):
        return

    card_js = Path(__file__).parent / "frontend" / "thermalaccountant-card.js"
    if not card_js.exists():
        _LOGGER.warning("ThermalAccountant card JS not found at %s – dashboard card not available", card_js)
        return

    try:
        await hass.http.async_register_static_paths([StaticPathConfig(CARD_URL, str(card_js), False)])
    except RuntimeError:
        _LOGGER.debug("ThermalAccountant card static path already registered")

    add_extra_js_url(hass, f"{CARD_URL}?v={await _async_asset_version(hass, card_js)}")
    hass.data[DOMAIN]["card_registered"] = True


async def _async_register_panel(hass: HomeAssistant) -> None:
    """Register the ThermalAccountant custom panel in the sidebar."""
    if hass.data[DOMAIN].get("panel_registered"):
        return

    panel_js = Path(__file__).parent / "frontend" / "thermalaccountant-panel.js"
    if not panel_js.exists():
        _LOGGER.warning(
            "ThermalAccountant panel JS not found at %s – sidebar panel not registered",
            panel_js,
        )
        return

    try:
        await hass.http.async_register_static_paths([StaticPathConfig(PANEL_URL, str(panel_js), False)])
    except RuntimeError:
        _LOGGER.debug("ThermalAccountant static path already registered")

    panel_version = await _async_asset_version(hass, panel_js)

    try:
        async_register_built_in_panel(
            hass,
            component_name="custom",
            sidebar_title="ThermalAccountant",
            sidebar_icon="mdi:home-thermometer",
            frontend_url_path="thermalaccountant",
            # update=True: an integration reload rewrites the registered js_url,
            # so the version stamp below reaches the browser without a full restart.
            update=True,
            config={
                "_panel_custom": {
                    "name": "thermalaccountant-panel",
                    "embed_iframe": False,
                    "trust_external": False,
                    "js_url": f"{PANEL_URL}?v={panel_version}",
                }
            },
        )
    except ValueError:
        _LOGGER.debug("ThermalAccountant panel already registered")

    # v3.0 rename: keep the old /lovelace/roommind bookmark resolving, same bundle,
    # no sidebar entry of its own. Dropped with the legacy card alias in a later major.
    try:
        async_register_built_in_panel(
            hass,
            component_name="custom",
            frontend_url_path=LEGACY_PANEL_URL_PATH,
            update=True,
            config={
                "_panel_custom": {
                    "name": "thermalaccountant-panel",
                    "embed_iframe": False,
                    "trust_external": False,
                    "js_url": f"{PANEL_URL}?v={panel_version}",
                }
            },
        )
    except ValueError:
        _LOGGER.debug("Legacy ThermalAccountant panel alias already registered")

    hass.data[DOMAIN]["panel_registered"] = True
    _LOGGER.info("ThermalAccountant panel registered in sidebar")
