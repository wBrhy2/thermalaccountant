"""One-time migration from the upstream RoomMind install (the v3.0 rename).

ThermalAccountant continues the RoomMind fork under a new integration domain,
so a v2 install becomes an orphaned one on update: config entry for a domain
that no longer loads, registry rows whose platform is gone, and `.storage`
files under the old keys. This module is the importer for all of it.

Runs during the first ``async_setup_entry`` of the new config entry, before
platforms are forwarded, so the restored entity classes find the migrated
registry rows by unique id (recorder options, names and enabled state stay
with the row; only the ids move).

The legacy files are COPIED, never renamed or deleted (the old roomsense-era
migrator renamed its source): a user who tries v3 and goes back to v2 must
find their intact RoomMind install waiting.
"""

from __future__ import annotations

import asyncio
import json
import logging
import shutil
from pathlib import Path
from typing import Any

from homeassistant.config_entries import ConfigEntry, ConfigEntryNotReady
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.entity_registry import RegistryEntry, RegistryEntryDisabler
from homeassistant.helpers.typing import UNDEFINED

from .const import (
    ACTIVITY_LOG_FILENAME,
    DOMAIN,
    HISTORY_DIR_NAME,
    LEGACY_ACTIVITY_LOG_FILENAME,
    LEGACY_DOMAIN,
    LEGACY_ENTITY_PREFIX,
    LEGACY_HISTORY_DIR,
)
from .store import STORAGE_VERSION

_LOGGER = logging.getLogger(__name__)

# Renamed entities listed in the one-time repair issue.
_ISSUE_ENTITY_LIMIT = 30


def _storage_dir(hass: HomeAssistant) -> Path:
    return Path(str(hass.config.path(".storage")))


def _legacy_store_paths(hass: HomeAssistant) -> tuple[Path, Path]:
    """(new, legacy) paths of the main room store."""
    base = _storage_dir(hass)
    return base / DOMAIN, base / LEGACY_DOMAIN


def legacy_integration_present(hass: HomeAssistant) -> bool:
    """True when the old integration folder is still on disk.

    Then both integrations load and fight over the legacy storage, and the
    legacy entities carry live states that refuse migration. Adoption must
    wait until HACS/user removal is done.
    """
    return Path(str(hass.config.path("custom_components", LEGACY_DOMAIN))).exists()


def has_legacy_entities(hass: HomeAssistant) -> bool:
    """True while any registry row still belongs to the legacy platform."""
    registry = er.async_get(hass)
    entities = getattr(registry, "entities", None)
    if entities is None:
        # Registry not loaded yet: nothing can be adopted right now.
        return False
    return any(entry.platform == LEGACY_DOMAIN for entry in entities.values())


def _copy_csv_merge(new_dir: Path, old_dir: Path) -> None:
    """Copy legacy history CSVs, prepending them into existing files (#legacy merge).

    Same header policy as the roomsense-era migrator: old rows first, the new
    file's header is not duplicated.
    """
    new_dir.mkdir(parents=True, exist_ok=True)
    for old_csv in sorted(old_dir.iterdir()):
        if old_csv.suffix != ".csv":
            continue
        new_csv = new_dir / old_csv.name
        if new_csv.exists():
            old_lines = old_csv.read_text().splitlines()
            new_lines = new_csv.read_text().splitlines()
            merged = old_lines + new_lines[1:] if new_lines else old_lines
            new_csv.write_text("\n".join(merged) + "\n")
        else:
            shutil.copy2(old_csv, new_csv)


def _import_storage_sync(hass: HomeAssistant) -> bool:
    """Copy legacy files under the new keys. True when anything moved.

    Idempotence rule: legacy files SURVIVE (v2 rollback needs them), so the
    new main store is written LAST and its presence is the completion marker
    - a crash mid-copy re-runs the whole import cleanly next boot.
    """
    base = _storage_dir(hass)
    new_main, old_main = _legacy_store_paths(hass)
    if not (old_main.exists() and not new_main.exists()):
        return False

    try:
        payload: dict[str, Any] = json.loads(old_main.read_text())
    except (OSError, ValueError):
        _LOGGER.warning("Legacy RoomMind storage unreadable, migration skipped")
        return False

    old_history = base / LEGACY_HISTORY_DIR
    if old_history.is_dir():
        _copy_csv_merge(base / HISTORY_DIR_NAME, old_history)
        _LOGGER.info("Copied RoomMind analytics history into %s", HISTORY_DIR_NAME)

    old_activity = base / LEGACY_ACTIVITY_LOG_FILENAME
    new_activity = base / ACTIVITY_LOG_FILENAME
    if old_activity.exists() and not new_activity.exists():
        shutil.copy2(old_activity, new_activity)
        _LOGGER.info("Copied RoomMind activity log to %s", ACTIVITY_LOG_FILENAME)

    # HA's Store asserts the file's key matches the requested one.
    payload["key"] = DOMAIN
    payload["version"] = max(int(payload.get("version", 1)), STORAGE_VERSION)
    new_main.write_text(json.dumps(payload))
    _LOGGER.info("Imported RoomMind rooms storage as %s", DOMAIN)
    return True


async def async_import_legacy_storage(hass: HomeAssistant) -> bool:
    """Copy the legacy `.storage` artifacts over their new names (kept for rollback)."""
    imported: bool = await hass.async_add_executor_job(_import_storage_sync, hass)
    return imported


def _migrate_ids(entry: RegistryEntry) -> tuple[str | None, str | None]:
    """(new_entity_id, new_unique_id) for a legacy row; None keeps the current value."""
    new_unique: str | None = None
    if entry.unique_id and entry.unique_id.startswith(LEGACY_ENTITY_PREFIX):
        new_unique = f"{DOMAIN}_{entry.unique_id[len(LEGACY_ENTITY_PREFIX):]}"
    head, _, object_id = entry.entity_id.partition(".")
    new_eid: str | None = None
    if object_id.startswith(LEGACY_ENTITY_PREFIX):
        candidate = f"{head}.{DOMAIN}_{object_id[len(LEGACY_ENTITY_PREFIX):]}"
        if candidate != entry.entity_id:
            new_eid = candidate
    return new_eid, new_unique


def async_adopt_legacy_entities(hass: HomeAssistant, entry: ConfigEntry) -> list[tuple[str, str]]:
    """Re-home every orphaned RoomMind registry row to this integration.

    Idempotent: after the first pass no row matches the legacy platform, so
    later setups simply find nothing. Returns the (old_entity_id, new_entity_id)
    pairs that were actually moved.
    """
    registry = er.async_get(hass)
    entities = getattr(registry, "entities", None)
    if entities is None:
        return []
    legacy_rows = [row for row in entities.values() if row.platform == LEGACY_DOMAIN]
    moved: list[tuple[str, str]] = []

    for row in legacy_rows:
        old_eid = row.entity_id
        new_eid, new_unique = _migrate_ids(row)
        # The migration API refuses any entity with a loaded state; orphans can
        # still carry a restored/unavailable one from the last v2 session.
        hass.states.async_remove(old_eid)
        try:
            registry.async_update_entity_platform(
                old_eid,
                DOMAIN,
                new_config_entry_id=entry.entry_id,
                new_unique_id=new_unique if new_unique is not None else UNDEFINED,
            )
        except ValueError:
            _LOGGER.warning("Could not adopt %s, it still carries a live state; leaving it orphaned", old_eid)
            continue
        target = new_eid or old_eid
        if new_eid:
            if registry.async_get(new_eid) is not None:
                # Name collision (e.g. a fresh thermalaccountant entity took it
                # before the migration ran): keep the old id, the row is ours now.
                target = old_eid
            else:
                registry.async_update_entity(old_eid, new_entity_id=new_eid)
        adopted = registry.async_get(target)
        if adopted is not None and adopted.disabled_by == RegistryEntryDisabler.CONFIG_ENTRY:
            # Disabled with the old entry's removal pending; the new entry is enabled.
            registry.async_update_entity(target, disabled_by=None)
        moved.append((old_eid, target))

    return moved


def async_report_legacy_migration(hass: HomeAssistant, moved: list[tuple[str, str]]) -> None:
    """One-time dismissable notice listing the renamed entities (#v3 migration)."""
    if not moved:
        return
    lines = [
        f"- `{old}` → `{new}`" if old != new else f"- `{new}` (re-homed, name kept)" for old, new in moved[:_ISSUE_ENTITY_LIMIT]
    ]
    if len(moved) > _ISSUE_ENTITY_LIMIT:
        lines.append(f"- …and {len(moved) - _ISSUE_ENTITY_LIMIT} more")
    ir.async_create_issue(
        hass,
        DOMAIN,
        "renamed_entities",
        is_fixable=False,
        is_persistent=True,
        severity=ir.IssueSeverity.WARNING,
        translation_key="renamed_entities",
        translation_placeholders={"entities": "\n".join(lines)},
    )


def async_raise_legacy_folder_issue(hass: HomeAssistant) -> None:
    """Blocker: the old integration folder must go before adoption can run."""
    ir.async_create_issue(
        hass,
        DOMAIN,
        "legacy_folder_present",
        is_fixable=False,
        is_persistent=True,
        severity=ir.IssueSeverity.ERROR,
        translation_key="legacy_folder_present",
        translation_placeholders={"legacy": LEGACY_DOMAIN},
    )


async def async_retire_legacy_entries(hass: HomeAssistant) -> None:
    """Delete config entries of the vanished legacy domain once its rows are ours.

    Deleting the entry is what normally purges registry rows, so this must run
    strictly after adoption; adopted rows already point at the new entry.
    """
    for old in hass.config_entries.async_entries(LEGACY_DOMAIN):
        try:
            await hass.config_entries.async_remove(old.entry_id)
            _LOGGER.info("Removed the leftover %s config entry after migration", LEGACY_DOMAIN)
        except Exception:  # noqa: BLE001 - never fail setup over the old entry
            _LOGGER.warning("Could not remove the old %s config entry, remove it manually", LEGACY_DOMAIN)


async def async_migrate_from_legacy(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Entry point used by async_setup_entry: full RoomMind -> ThermalAccountant pass.

    Safe to call on every setup: each step is a no-op once it has run.
    Raises ConfigEntryNotReady while the legacy folder is present: setup must not
    continue and claim unique ids the orphans will need once adoption can run.
    """
    # Entry setup can begin before the entity registry finishes loading (HA core
    # orders this, harnesses with patched clocks may not). A legacy scan on an
    # unloaded registry reads as empty and would skip adoption silently.
    for _ in range(30):
        if getattr(er.async_get(hass), "entities", None) is not None:
            break
        await asyncio.sleep(1)
    if not list(hass.config_entries.async_entries(LEGACY_DOMAIN)) and not has_legacy_entities(hass):
        ir.async_delete_issue(hass, DOMAIN, "legacy_folder_present")
        return
    if legacy_integration_present(hass):
        async_raise_legacy_folder_issue(hass)
        _LOGGER.warning("Old %s integration folder still installed, setup blocked until it is removed", LEGACY_DOMAIN)
        raise ConfigEntryNotReady(
            "Remove the custom_components/roommind folder (see the repairs screen) before ThermalAccountant can finish setup"
        )
    moved = async_adopt_legacy_entities(hass, entry)
    if moved:
        _LOGGER.info("Adopted %d entities from the legacy %s integration", len(moved), LEGACY_DOMAIN)
    async_report_legacy_migration(hass, moved)
    await async_retire_legacy_entries(hass)
