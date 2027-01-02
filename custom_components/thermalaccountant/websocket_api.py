"""WebSocket API for ThermalAccountant room CRUD operations."""

from __future__ import annotations

import logging
import time
import uuid
from collections.abc import Mapping
from typing import TYPE_CHECKING

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import area_registry as ar
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import floor_registry as fr

from .const import (
    ANCILLARY_NOMINAL_W_MAX,
    ANCILLARY_SOURCES_MAX,
    C_REF_WH_PER_K_MAX,
    C_REF_WH_PER_K_MIN,
    CLIMATE_MODES,
    COMPRESSOR_GROUP_SPEC_KEYS,
    CONFLICT_RESOLUTIONS,
    CONTROL_MODE_BANGBANG,
    CONTROL_MODE_RHC,
    DEFAULT_COMPRESSOR_MIN_OFF_MINUTES,
    DEFAULT_COMPRESSOR_MIN_RUN_MINUTES,
    DEFAULT_CONFLICT_RESOLUTION,
    DEFAULT_CONTROL_MODE,
    DEFAULT_CURRENCY_SYMBOL,
    DEFAULT_TOU_COOL_MAX,
    DEFAULT_TOU_COOL_MIN,
    DEFAULT_TOU_HEAT_MAX,
    DEFAULT_TOU_HEAT_MIN,
    DEFAULT_TOU_SWING,
    DEVICE_OVERRIDE_HOLD_MAX_MINUTES,
    DEVICE_OVERRIDE_HOLD_STEP_MINUTES,
    DOMAIN,
    INTERIOR_BOUNDARIES_MAX,
    INTERIOR_BOUNDARY_FLOWS,
    INTERIOR_BOUNDARY_KINDS,
    INTERIOR_CLOSED_FACTOR_DEFAULT,
    INTERIOR_DOOR_DEFAULT_STATE,
    INTERIOR_G_WK_MAX,
    LEGACY_CONTROL_MODE_MPC,
    MAX_CO2_THRESHOLD,
    MAX_PRICE_SHIFT_K,
    MIN_CO2_THRESHOLD,
    MIN_OCCUPANCY_ECO_DELAY_MINUTES,
    MIN_OCCUPANCY_MANUAL_RESUME_DELAY_MINUTES,
    MODEL_COMPLEXITY_LEVELS,
    OVERRIDE_CUSTOM,
    OVERRIDE_TYPES,
    PRIOR_RHC_Q_MAX_W,
    PRIOR_RHC_Q_MIN_W,
    SENSOR_FROZEN_MINUTES_DEFAULT,
    TOU_EDGES,
    TOU_EXTRA_TIER_ID_CHARS,
    TOU_EXTRA_TIER_KINDS,
    TOU_LOOKAHEADS,
    TOU_PHASES,
    TOU_ROW_ACTIONS,
    TOU_ROW_UNTILS,
    TOU_SCHEDULE_MINUTES_MAX,
    TOU_SCHEDULE_MINUTES_MIN,
    TOU_SCHEDULE_SHIFT_MAX,
    TOU_SCHEDULE_SHIFT_MIN,
    TOU_SCHEDULE_TEMP_MAX,
    TOU_SCHEDULE_TEMP_MIN,
    TOU_SHIFT_DIRECTIONS,
    TOU_SIDES,
    TOU_TIER_SOURCES,
    TOU_TIER_UNKNOWN,
    TOU_TIERS,
    TOU_UNTILS,
    TOU_VALUE_MODES,
    TOU_WEEKDAYS,
    VENTILATION_DOMAINS,
    build_override_live,
    is_override_suppressed,
)
from .control.direct_valve import async_release_valve
from .control.house_map import (
    TILE_PRESETS,
    HouseMapError,
    RevisionConflict,
    describe_map,
    sync_map_room_boundaries,
    unit_mode,
    validate_map,
)
from .managers.savings_tracker import SavingsTracker
from .managers.weather_manager import SPLIT_FORECAST_FIELDS, WeatherManager
from .manual_actions.manager import ManualActionManager
from .services.analytics_service import (
    _compute_target_forecast,  # noqa: F401 - re-exported for tests
    _csv_to_points,  # noqa: F401 - re-exported for tests
    _safe_float,  # noqa: F401 - re-exported for tests
    build_analytics_data,
)
from .surveys.estimator import room_shares
from .surveys.geometry import apply_survey_r, survey_elements
from .utils.area_utils import REST_SWITCHED_OFF, rooms_with_area, rooms_without_area
from .utils.device_utils import (
    COIL_DRY_INHERIT,
    COIL_DRY_MODE_FAN_ONLY,
    COIL_DRY_MODES,
    COIL_DRY_ON,
    COIL_DRY_OVERRIDES,
    DEFAULT_COIL_DRY_DRAIN_MINUTES,
    DEFAULT_COIL_DRY_FAN_MODE,
    DEFAULT_COIL_DRY_MIN_COOLING_MINUTES,
    DEFAULT_COIL_DRY_MINUTES,
    SETPOINT_OFFSET_MAX,
    SETPOINT_OFFSET_MIN,
    VALVE_CLOSING_MODES,
    ValveEntities,
    get_valve_entities,
)
from .utils.notification_utils import dismiss_manual_action_prompt, dismiss_survey_prompt
from .utils.schedule_utils import mask_override_band, next_schedule_change, override_preset_band

_LOGGER = logging.getLogger(__name__)


def _validate_device_idle_action(device: dict) -> dict:
    """Enforce type-specific idle_action constraints.

    idle_action="low" lowers the setpoint to min_temp while keeping the
    device in its active hvac_mode. For ACs this would cool continuously
    toward the minimum, which is never the intent. Restrict "low" to TRVs.
    """
    if device.get("type") == "ac" and device.get("idle_action") == "low":
        raise vol.Invalid("idle_action='low' is only supported for TRVs (type='trv')")
    return device


def _validate_device_coil_dry(device: dict) -> dict:
    """Enforce that coil dry is only enabled on ACs.

    A TRV has no evaporator coil, so "on" is meaningless there. "inherit" and
    "off" stay allowed for both types so a uniform device dict is always valid.
    """
    if device.get("type") == "trv" and device.get("coil_dry") == COIL_DRY_ON:
        raise vol.Invalid("coil_dry='on' is only supported for ACs (type='ac')")
    return device


def _number_entity_or_empty(value: object) -> str:
    """A ``number.*`` entity id, or "" for none."""
    if value is None or value == "":
        return ""
    if not isinstance(value, str) or not value.startswith("number."):
        raise vol.Invalid("must be a number entity")
    return value


def _binary_sensor_or_empty(value: object) -> str:
    """A ``binary_sensor.*`` entity id, or "" for none."""
    if value is None or value == "":
        return ""
    if not isinstance(value, str) or not value.startswith("binary_sensor."):
        raise vol.Invalid("must be a binary sensor entity")
    return value


def _device_override_hold_minutes(value: object) -> int:
    """How long device overrides stick (None = until the schedule changes, 0 = until changed back)."""
    minutes = vol.Coerce(int)(value)
    vol.Range(min=0, max=DEVICE_OVERRIDE_HOLD_MAX_MINUTES)(minutes)
    if minutes % DEVICE_OVERRIDE_HOLD_STEP_MINUTES:
        raise vol.Invalid("must be in half-hour steps")
    return minutes


def _validate_device_valve(device: dict) -> dict:
    """Direct valve control (#413) is for TRVs; it takes effect once both degree entities are set."""
    opening, closing = device.get("valve_opening_entity"), device.get("valve_closing_entity")
    if (opening or closing) and device.get("type") != "trv":
        raise vol.Invalid("direct valve control is only supported for TRVs (type='trv')")
    if device.get("valve_closing_entity") and device.get("valve_closing_entity") == device.get("valve_opening_entity"):
        raise vol.Invalid("valve_opening_entity and valve_closing_entity must differ")
    return device


if TYPE_CHECKING:
    from homeassistant.components.websocket_api import ActiveConnection

    from .coordinator import ThermalAccountantCoordinator
    from .store import ThermalAccountantStore


def _get_coordinator(hass: HomeAssistant) -> ThermalAccountantCoordinator | None:
    """Return the ThermalAccountantCoordinator from hass.data, or None."""
    coordinator: ThermalAccountantCoordinator | None = hass.data.get(DOMAIN, {}).get("coordinator")
    return coordinator


_ROOM_SAVE_FIELDS = (
    "thermostats",
    "acs",
    "devices",
    "temperature_sensor",
    "humidity_sensor",
    "backup_temperature_sensors",
    "sensor_calibration",
    "sensor_calibrate_from",
    "sensor_auto_calibrate",
    "sensor_frozen_check",
    "backup_humidity_sensors",
    "backup_co2_sensors",
    "backup_voc_sensors",
    "backup_ventilation_sensors",
    "sensor_groups",
    "occupancy_sensors",
    "occupancy_eco_enabled",
    "occupancy_eco_delay",
    "occupancy_manual_enabled",
    "occupancy_manual_resume_delay",
    "ancillary_sources",
    "interior_boundaries",
    "c_ref_wh_per_k",
    "alpha_out_wk",
    "model_complexity_max",
    "preheat_enabled",
    "prior_rhc_enabled",
    "prior_rhc_q_heat",
    "price_shift",
    "tou_store_enabled",
    "tou_heat_min",
    "tou_heat_max",
    "tou_cool_min",
    "tou_cool_max",
    "tou_swing",
    "tou_overrides",
    "tou_schedule_enabled",
    "follow_device_setpoint",
    "device_override_hold_minutes",
    "climate_mode",
    "schedules",
    "schedule_selector_entity",
    "window_sensors",
    "window_open_delay",
    "window_close_delay",
    "comfort_temp",
    "eco_temp",
    "comfort_heat",
    "comfort_cool",
    "eco_heat",
    "eco_cool",
    "presence_persons",
    "display_name",
    "heating_system_type",
    "covers",
    "covers_auto_enabled",
    "covers_deploy_threshold",
    "covers_min_position",
    "covers_outdoor_min_temp",
    "covers_override_minutes",
    "cover_schedules",
    "cover_schedule_selector_entity",
    "cover_orientations",
    "covers_night_close",
    "covers_night_close_elevation",
    "covers_night_close_offset_minutes",
    "covers_night_position",
    "covers_snap_deploy",
    "covers_window_hold",
    "cover_min_positions",
    "ignore_presence",
    "is_outdoor",
    "heat_source_orchestration",
    "heat_source_primary_delta",
    "heat_source_outdoor_threshold",
    "heat_source_ac_min_outdoor",
    "heat_source_price_aware",
    "valve_protection_exclude",
    "climate_control_enabled",
    "co2_sensor",
    "co2_threshold",
    "voc_sensor",
    "voc_threshold",
    "ventilation_entity",
)

_SETTINGS_SAVE_FIELDS = (
    "outdoor_temp_sensor",
    "outdoor_humidity_sensor",
    "sensor_stale_minutes",
    "temp_readout_window_min",
    "sensor_frozen_check_enabled",
    "sensor_frozen_minutes",
    "sensor_auto_calibrate_enabled",
    "outdoor_cooling_min",
    "outdoor_heating_max",
    "control_mode",
    "weather_entity",
    "weather_split_enabled",
    "forecast_temp_entity",
    "forecast_cloud_entity",
    "forecast_humidity_entity",
    "forecast_precipitation_entity",
    "current_cloud_sensor",
    "current_wind_sensor",
    "forecast_wind_entity",
    "outdoor_unavailable_notify",
    "climate_control_active",
    "auto_add_interactive_cards",
    "currency_symbol",
    "learning_disabled_rooms",
    "model_complexity",
    "hidden_rooms",
    "vacation_temp",
    "vacation_until",
    "prediction_enabled",
    "presence_enabled",
    "presence_persons",
    "presence_away_action",
    "presence_clears_override",
    "schedule_off_action",
    "valve_protection_enabled",
    "valve_protection_interval_days",
    "coil_dry_enabled",
    "coil_dry_minutes",
    "coil_dry_mode",
    "coil_dry_fan_mode",
    "coil_dry_min_cooling_minutes",
    "coil_dry_drain_minutes",
    "mold_detection_enabled",
    "mold_humidity_threshold",
    "mold_f_rsi",
    "mold_sustained_minutes",
    "mold_notification_cooldown",
    "mold_notifications_enabled",
    "mold_notification_targets",
    "mold_prevention_enabled",
    "mold_prevention_intensity",
    "mold_prevention_notify_enabled",
    "mold_prevention_notify_targets",
    "room_order",
    "group_by_floor",
    "compressor_groups",
    "heat_source_devices",
    "gas_sources",
    "config_sync_enabled",
    "tou_enabled",
    "tou_tier_source",
    "tou_lookahead",
    "tou_rate_entity",
    "tou_period_entity",
    "tou_next_change_entity",
    "tou_next_rate_entity",
    "tou_next_period_entity",
    "tou_next_change_tier",
    "tou_calendar_entities",
    "tou_rate_windows",
    "tou_flag_entities",
    "tou_price_weighting",
    "tou_arrive_solver",
    "tou_cop_weighting",
    "fuel_costs",
    "tou_peak_threshold",
    "tou_mid_threshold",
    "tou_ultra_threshold",
    "tou_heat_min",
    "tou_heat_max",
    "tou_cool_min",
    "tou_cool_max",
    "tou_swing",
    "tou_min_savings_pct",
    "tou_period_aliases",
    "tou_coast_max_minutes",
    "activity_log_enabled",
    "tou_schedules",
    "tou_rules",
    "tou_extra_tiers",
)


# _safe_float, _csv_to_points and _compute_target_forecast are imported from
# .services.analytics_service (see imports above) and re-exported so that
# existing callers (incl. tests) keep working.


def _compute_anyone_home(hass: HomeAssistant, settings: dict) -> bool:
    """Return True if at least one tracked person is home (or fail-safe)."""
    from .utils.presence_utils import is_presence_away

    return not is_presence_away(hass, {}, settings)  # all away


def _validate_no_own_entities(config: dict, own_prefix: str) -> str | None:
    """Check that no ThermalAccountant-owned entities are assigned. Returns error message or None."""
    for field in (
        "thermostats",
        "acs",
        "window_sensors",
        "covers",
        "occupancy_sensors",
        "backup_temperature_sensors",
        "backup_humidity_sensors",
        "backup_co2_sensors",
        "backup_voc_sensors",
        "backup_ventilation_sensors",
    ):
        for eid in config.get(field, []):
            if eid.split(".", 1)[-1].startswith(own_prefix):
                return f"Cannot assign ThermalAccountant's own entity '{eid}' to a room"
    for device in config.get("devices", []):
        eid = device.get("entity_id", "")
        if eid.split(".", 1)[-1].startswith(own_prefix):
            return f"Cannot assign ThermalAccountant's own entity '{eid}' to a room"
    for field in ("temperature_sensor", "humidity_sensor", "co2_sensor", "voc_sensor", "ventilation_entity"):
        eid = config.get(field, "")
        if eid and eid.split(".", 1)[-1].startswith(own_prefix):
            return f"Cannot assign ThermalAccountant's own entity '{eid}' to a room"
    for cfg in (config.get("sensor_groups") or {}).values():
        for eid in cfg.get("backups", []) if isinstance(cfg, dict) else []:
            if eid.split(".", 1)[-1].startswith(own_prefix):
                return f"Cannot assign ThermalAccountant's own entity '{eid}' to a room"
    return None


def _hhmm_ok(text: str) -> bool:
    """True when text parses as HH:MM (0-23, 0-59)."""
    parts = text.split(":")
    if len(parts) < 2 or not (parts[0].isdigit() and parts[1].isdigit()):
        return False
    return 0 <= int(parts[0]) <= 23 and 0 <= int(parts[1]) <= 59


# Shared tariff rule definition fields (settings["tou_rules"] entries, and the
# optional `definition` a card row carries while the rule is being created or
# edited). heat/cool hold a °C target for set/arrive and a Δ for raise/lower,
# or a climate mode name for change_mode; a blank side skips that mode. See
# TouManager.row_records for compilation.
_TOU_RULE_DEF_FIELDS = {
    vol.Required("name"): str,
    # Tier relaxed to str: the static schema cannot know the extra-tier
    # registry's ids; _tou_rule_def_error validates against them.
    vol.Optional("tier", default="any"): str,
    vol.Optional("edge", default="start"): vol.In(TOU_EDGES),
    vol.Required("action"): vol.In(TOU_ROW_ACTIONS),
    vol.Optional("heat"): vol.Any(None, "comfort", "eco", *CLIMATE_MODES, vol.Coerce(float)),
    vol.Optional("cool"): vol.Any(None, "comfort", "eco", *CLIMATE_MODES, vol.Coerce(float)),
    vol.Optional("until", default="tier_window"): vol.In(TOU_ROW_UNTILS),
    vol.Optional("minutes", default=0): vol.Coerce(int),
    vol.Optional("clock", default=""): str,
    vol.Optional("days", default=[]): vol.All([vol.In(TOU_WEEKDAYS)], vol.Length(max=7)),
    vol.Optional("between", default=None): vol.Any(
        None,
        {vol.Required("from"): str, vol.Required("to"): str},
    ),
}


def _extra_tier_ids(settings: dict) -> tuple[str, ...]:
    """Tier ids the extra-tier registry currently defines (for rule anchors)."""
    out: list[str] = []
    for entry in settings.get("tou_extra_tiers") or []:
        if isinstance(entry, dict) and entry.get("id"):
            out.append(str(entry["id"]))
    return tuple(out)


def _tou_extra_tiers_error(entries: list) -> str | None:
    """Message for the extra-tier registry, or None when coherent."""
    seen: set[str] = set()
    for entry in entries:
        tid = str(entry.get("id") or "")
        if (
            not tid
            or len(tid) > 32
            or tid in TOU_TIERS
            or tid in (TOU_TIER_UNKNOWN, "any")
            or not all(c in TOU_EXTRA_TIER_ID_CHARS for c in tid)
        ):
            return f"Invalid extra tier id '{tid}'"
        if tid in seen:
            return "Extra tier IDs must be unique"
        seen.add(tid)
        if not str(entry.get("name") or "").strip():
            return "Extra tiers need a name"
        # An empty entity_id is a valid DRAFT: the add button creates one so the
        # user can name and bind it in place. Such rows stay inert (the manager
        # treats them as never-holding) until sensing is attached.
        kind = str(entry.get("kind") or "binary_on")
        if kind == "state" and not [str(s) for s in entry.get("states") or [] if str(s).strip()]:
            return f"Tier '{tid}': state activation needs at least one state"
    return None


def _tou_rule_def_error(defn: dict, allowed_tiers: tuple[str, ...] = ()) -> str | None:
    """Validate one tariff rule definition; return an error message or None.

    ``allowed_tiers`` carries the extra-tier registry ids: a rule may anchor
    on a generator or a solar window just as on a grid period, and only the
    handler (not the static schema) can know those user-created labels.
    """
    name = str(defn.get("name") or "").strip()
    if not name:
        return "Tariff rules need a name"
    action = str(defn.get("action") or "")
    if action not in TOU_ROW_ACTIONS:
        return f"Unknown action '{action}'"
    tier = str(defn.get("tier") or "any")
    if tier != "any" and tier not in TOU_TIERS and tier not in allowed_tiers:
        return f"Unknown tariff period '{tier}'"
    sides = [v for v in (defn.get("heat"), defn.get("cool")) if v is not None]
    if not sides:
        return "Tariff rules need a heating or a cooling value"
    named = [v for v in sides if isinstance(v, str)]
    numbers = [v for v in sides if not isinstance(v, str)]
    if action == "change_mode":
        # The sides of a change-mode row are climate mode names, never
        # temperatures or named presets.
        if any(v not in CLIMATE_MODES for v in named) or numbers:
            return "'change_mode' needs a climate mode per side"
    elif any(v not in ("comfort", "eco") for v in named):
        return "Unknown value in a rule side"
    if action in ("set", "arrive"):
        # Named values (Comfort/Eco) aim at the room's own targets: no
        # numeric range to check, only the plain temperatures.
        if not all(TOU_SCHEDULE_TEMP_MIN <= float(v) <= TOU_SCHEDULE_TEMP_MAX for v in numbers):
            return f"'{action}' needs temperatures {TOU_SCHEDULE_TEMP_MIN:g}-{TOU_SCHEDULE_TEMP_MAX:g} °C"
    elif action != "change_mode" and named:
        # raise/lower are deltas; a named value cannot express one.
        return f"'{action}' needs numeric deltas, not a named temperature"
    if action in ("raise", "lower") and not all(
        TOU_SCHEDULE_SHIFT_MIN <= abs(float(v)) <= TOU_SCHEDULE_SHIFT_MAX for v in sides
    ):
        return f"'{action}' needs deltas {TOU_SCHEDULE_SHIFT_MIN:g}-{TOU_SCHEDULE_SHIFT_MAX:g} °C"
    until = str(defn.get("until") or "tier_window")
    if until not in TOU_ROW_UNTILS:
        return f"Unknown end '{until}'"
    if action == "arrive":
        # Arrival modes (see TouManager._rule_records): an arrival clock means
        # "reach by HH:MM" (the edge must be parseable); no clock means the
        # room coasts through the anchored period to its end. Any-tier arrivals
        # would fire on every boundary, and fixed minutes end nothing.
        if str(defn.get("tier") or "any") == "any":
            return "'arrive' needs a tariff period to anchor on"
        if until == "minutes":
            return "'arrive' cannot end after a fixed duration"
        clock = str(defn.get("clock") or "")
        if clock:
            if not _hhmm_ok(clock):
                return "'arrive' needs 'HH:MM' or no clock to coast through the period"
        elif until == "clock":
            return "'clock' end needs 'HH:MM'"
    elif until == "clock" and not _hhmm_ok(str(defn.get("clock") or "")):
        return "'clock' end needs 'HH:MM'"
    if until == "minutes" and not (
        TOU_SCHEDULE_MINUTES_MIN <= int(defn.get("minutes") or 0) <= TOU_SCHEDULE_MINUTES_MAX
    ):
        return f"Minute ends need {TOU_SCHEDULE_MINUTES_MIN}-{TOU_SCHEDULE_MINUTES_MAX} minutes"
    between = defn.get("between")
    if between and not (_hhmm_ok(str(between.get("from") or "")) and _hhmm_ok(str(between.get("to") or ""))):
        return "'between' needs 'HH:MM' values"
    return None


async def _async_upsert_tou_rules(hass: HomeAssistant, rows: list[dict]) -> None:
    """Apply card row definitions to the shared rule library.

    The rule's name is its identity: same name means the same rule in every
    room. Unchanged name → propagate the edit to every room referencing it.
    New name → fork a derivative, this room alone repoints. Name that already
    belongs to another rule → merge: the incoming definition overwrites the
    canonical entry and every reference to the old id repoints to it, so the
    rename onto an existing name applies to all rooms sharing it.
    """
    store = hass.data[DOMAIN]["store"]
    library = [r for r in (store.get_settings().get("tou_rules") or []) if isinstance(r, dict)]
    by_id = {str(r.get("id", "")): r for r in library}
    by_name = {str(r.get("name", "")).strip(): r for r in library}
    remaps: dict[str, str] = {}  # old rule id -> canonical id (merge)
    changed = False
    for row in rows:
        defn = row.get("definition")
        if not isinstance(defn, dict):
            continue
        # The card may echo the id it knows; ids are library-owned, never
        # client-carried (a merge would otherwise rewrite the canonical id).
        defn = {k: v for k, v in defn.items() if k != "id"}
        name = str(defn.get("name") or "").strip()
        rid = str(row.get("rule_id") or "")
        existing = by_id.get(rid)
        same_name = by_name.get(name)
        if same_name is not None and same_name is not existing:
            canonical_id = str(same_name["id"])
            same_name.clear()
            same_name.update({"id": canonical_id, **defn, "name": name})
            if existing is not None:
                # merged away: every room pointing at the old id follows
                library.remove(existing)
                by_id.pop(rid, None)
                remaps[rid] = canonical_id
                by_name.pop(str(existing.get("name", "")).strip(), None)
            by_name[name] = same_name
            row["rule_id"] = canonical_id
            changed = True
        elif existing is not None and str(existing.get("name", "")).strip() == name:
            existing.clear()
            existing.update({"id": rid, **defn, "name": name})
            changed = True
        else:
            # fork (renamed away from a still-shared rule) or brand-new rule
            new_id = uuid.uuid4().hex if (existing is not None or not rid) else rid
            entry: dict = {"id": new_id, **defn, "name": name}
            library.append(entry)
            by_id[new_id] = entry
            by_name[name] = entry
            row["rule_id"] = new_id
            changed = True

    if not changed and not remaps:
        return
    await store.async_save_settings({"tou_rules": library})
    # Merge repoints other rooms' rows too (same name, same rule everywhere).
    if remaps:
        for area_id, room in store.get_rooms().items():
            room_rows = room.get("tou_overrides") or []
            if any(str(r.get("rule_id") or "") in remaps for r in room_rows if isinstance(r, dict)):
                updated = [
                    {**r, "rule_id": remaps.get(str(r.get("rule_id") or ""), str(r.get("rule_id") or ""))}
                    if isinstance(r, dict)
                    else r
                    for r in room_rows
                ]
                await store.async_update_room(area_id, {"tou_overrides": updated})


async def _async_prune_tou_rules(hass: HomeAssistant) -> None:
    """Drop shared rules no room row references anymore.

    Reference counting is state-blind: a room whose schedule or Time-of-Use
    is switched off still holds its rows, and through them the rules — a
    temporary measure never loses data. Only removing the row or the room
    drops the count.
    """
    store = hass.data[DOMAIN]["store"]
    library = store.get_settings().get("tou_rules") or []
    if not isinstance(library, list) or not library:
        return
    referenced = {
        str(row.get("rule_id") or "")
        for room in store.get_rooms().values()
        for row in (room.get("tou_overrides") or [])
        if isinstance(row, dict)
    }
    kept = [e for e in library if isinstance(e, dict) and str(e.get("id")) in referenced]
    if len(kept) != len(library):
        await store.async_save_settings({"tou_rules": kept})


def _validate_no_duplicate_devices(config: dict) -> str | None:
    """Check for duplicate entity_ids in devices[]. Returns error message or None."""
    device_eids = [d["entity_id"] for d in config.get("devices", [])]
    if len(device_eids) != len(set(device_eids)):
        return "devices[] contains duplicate entity_ids"
    return None


def _validate_interior_boundaries(store, area_id: str, config: dict) -> str | None:
    """A boundary must name an existing neighbor, declared from one side only."""
    boundaries = config.get("interior_boundaries")
    if boundaries is None:
        return None
    rooms = store.get_rooms()
    for b in boundaries:
        if not isinstance(b, dict):
            return "interior boundary is malformed"
        target_area = str(b.get("neighbor_area_id") or "")
        if b.get("neighbor_zone_id"):
            return "interior boundaries to virtual zones are no longer supported: use a room section"
        if not target_area:
            return "an interior boundary needs a neighbor room"
        if target_area == area_id or target_area not in rooms:
            return f"interior boundary neighbor room '{target_area}' does not exist"
        target = target_area
        # The other side declaring the same edge would double its conductance.
        for ob in (rooms.get(target, {}) or {}).get("interior_boundaries") or []:
            if isinstance(ob, dict) and ob.get("neighbor_area_id") == area_id:
                return f"room '{target}' already declares the boundary between you: edit it there"
    return None


# ---------------------------------------------------------------------------
# List rooms
# ---------------------------------------------------------------------------


@websocket_api.websocket_command({vol.Required("type"): "thermalaccountant/rooms/list"})
@websocket_api.async_response
async def websocket_list_rooms(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict,
) -> None:
    """Return all rooms with current state."""
    store = hass.data[DOMAIN]["store"]
    stored = store.get_rooms()
    rooms = rooms_with_area(hass, stored)

    # Merge live state from coordinator
    coordinator = _get_coordinator(hass)
    # If coordinator has no data yet but rooms exist, trigger an immediate refresh
    if coordinator and rooms and not coordinator.rooms:
        await coordinator.async_request_refresh()
    live_states = coordinator.rooms if coordinator else {}

    # Outdoor temperature availability gates EKF training (#301).  Surface the
    # paused state per room so the frontend can show an explanatory badge.
    outdoor_available = coordinator is not None and coordinator.outdoor_temp_effective is not None
    settings = store.get_settings()
    learning_disabled = set(settings.get("learning_disabled_rooms", []))
    boost_anchors = settings.get("boost_applied_at", {})

    # Build response: config + live state per room
    # Override fields are computed from the store (always up-to-date) rather
    # than from the coordinator (which refreshes on a 10s cycle).
    result = {}
    for area_id, room_config in rooms.items():
        room_data = dict(room_config)
        live = live_states.get(area_id, {})
        # Managed Mode rooms train too (on the device reading), only outdoor areas never do.
        if not outdoor_available and area_id not in learning_disabled and not room_config.get("is_outdoor", False):
            learning_paused_reason: str | None = "outdoor_unavailable"
        else:
            learning_paused_reason = None

        external_alpha = None
        if coordinator is not None:
            manager = getattr(coordinator, "_model_manager", None)
            if manager is not None and area_id in manager.get_room_ids():
                try:
                    model = manager.get_model(area_id)
                    external_alpha = model.U / model.C
                except Exception:  # noqa: BLE001 - a missing model leaves the value absent
                    external_alpha = None
        room_data["live"] = {
            "external_alpha": external_alpha,
            "current_temp": live.get("current_temp"),
            "current_humidity": live.get("current_humidity"),
            "target_temp": live.get("target_temp"),
            "heat_target": live.get("heat_target"),
            "cool_target": live.get("cool_target"),
            "mode": live.get("mode", "idle"),
            "heating_power": live.get("heating_power", 0),
            "device_setpoint": live.get("device_setpoint"),
            "window_open": live.get("window_open", False),
            **build_override_live(
                room_config,
                suppressed=is_override_suppressed(room_config, settings, live.get("presence_away", False)),
            ),
            "active_schedule_index": live.get("active_schedule_index", -1),
            "confidence": live.get("confidence"),
            "q_aux": live.get("q_aux", 0.0),
            "complexity": live.get("complexity"),
            "rhc_active": live.get("rhc_active", False),
            "presence_away": live.get("presence_away", False),
            "occupancy_vacant": live.get("occupancy_vacant", False),
            "co2": live.get("co2"),
            "voc": live.get("voc"),
            "sensor_groups": live.get("sensor_groups", {}),
            "air_quality_bad": live.get("air_quality_bad", False),
            "air_quality_reason": live.get("air_quality_reason"),
            "ventilation_active": live.get("ventilation_active", False),
            "mold_risk_level": live.get("mold_risk_level", "ok"),
            "mold_surface_rh": live.get("mold_surface_rh"),
            "mold_surface_temp": live.get("mold_surface_temp"),
            "mold_prevention_active": live.get("mold_prevention_active", False),
            "mold_prevention_delta": live.get("mold_prevention_delta", 0),
            "n_observations": live.get("n_observations", 0),
            # A paused room does not fade the boost, so no countdown for it
            "boost_applied_at": None if area_id in learning_disabled else boost_anchors.get(area_id),
            "blind_position": live.get("blind_position"),
            "cover_auto_paused": live.get("cover_auto_paused", False),
            "cover_override_until": live.get("cover_override_until"),
            "cover_forced_reason": live.get("cover_forced_reason", ""),
            "cover_reason": live.get("cover_reason", ""),
            "active_cover_schedule_index": live.get("active_cover_schedule_index", -1),
            "active_heat_sources": live.get("active_heat_sources"),
            "learning_paused_reason": learning_paused_reason,
            "compressor_protection_active": live.get("compressor_protection_active", False),
            "compressor_protection_reason": live.get("compressor_protection_reason"),
            "compressor_protection_until": live.get("compressor_protection_until"),
            "coil_dry_active": live.get("coil_dry_active", False),
            "coil_dry_phase": live.get("coil_dry_phase"),
            "coil_dry_until": live.get("coil_dry_until"),
            "coil_dry_entities": live.get("coil_dry_entities", []),
            "schedule_temp_warnings": live.get("schedule_temp_warnings", []),
            "price_level": live.get("price_level"),
            "preheat": live.get("preheat"),
            "setback": live.get("setback"),
            "price_shift_heat": live.get("price_shift_heat", 0.0),
            "price_shift_cool": live.get("price_shift_cool", 0.0),
            # RHC decision snapshot (Activity tab): only present while the
            # activity log is on, so the payload is byte-identical otherwise.
            **({"rhc_plan": live["rhc_plan"]} if live.get("rhc_plan") else {}),
            "recent_temps": coordinator.recent_temps.get(area_id) if coordinator else [],
        }
        result[area_id] = room_data

    # Vacation state from settings
    vacation_until = settings.get("vacation_until")
    vacation_active = bool(vacation_until and time.time() < vacation_until)

    # TOU tariff snapshot from the last cycle (absent while Time-of-Use is off,
    # so the payload is byte-identical to the pre-TOU base when disabled).
    coordinator_data = getattr(coordinator, "data", None) if coordinator else None
    tou_snapshot = coordinator_data.get("tou") if isinstance(coordinator_data, dict) else None
    tou_tier_info = None
    if tou_snapshot:
        manager = getattr(coordinator, "_tou_manager", None)
        info = manager.tier_info(settings) if manager is not None else None
        tou_tier_info = info if isinstance(info, dict) else None

    savings_payload = None
    savings_tracker = getattr(coordinator, "_savings", None) if coordinator else None
    if isinstance(savings_tracker, SavingsTracker):
        savings_payload = savings_tracker.snapshot(time.time())
        currency = getattr(hass.config, "currency", None)
        if isinstance(currency, str) and currency:
            savings_payload["currency"] = currency
        symbol = settings.get("currency_symbol")
        savings_payload["currency_symbol"] = (
            symbol.strip() if isinstance(symbol, str) and symbol.strip() else DEFAULT_CURRENCY_SYMBOL
        )

    connection.send_result(
        msg["id"],
        {
            "rooms": result,
            "rooms_without_area": [
                {"area_id": area_id, "display_name": room.get("display_name", "")}
                for area_id, room in rooms_without_area(hass, stored).items()
            ],
            # Countdowns in the browser compare against this, not against the device's own clock
            "server_time": time.time(),
            "outdoor_temp": coordinator.outdoor_temp_effective if coordinator else None,
            "outdoor_humidity": coordinator.outdoor_humidity if coordinator else None,
            "vacation_active": vacation_active,
            "vacation_temp": settings.get("vacation_temp") if vacation_active else None,
            "vacation_until": vacation_until if vacation_active else None,
            "hidden_rooms": settings.get("hidden_rooms", []),
            "room_order": settings.get("room_order", []),
            "zones": store.get_zones(),
            "zone_graph": coordinator._zone_graph.for_diagnostics() if coordinator else {},
            "group_by_floor": settings.get("group_by_floor", False),
            "control_mode": settings.get("control_mode", DEFAULT_CONTROL_MODE),
            "climate_control_active": settings.get("climate_control_active", True),
            "presence_enabled": settings.get("presence_enabled", False),
            "presence_persons": settings.get("presence_persons", []),
            "presence_away_action": settings.get("presence_away_action", "eco"),
            "presence_clears_override": settings.get("presence_clears_override", False),
            "schedule_off_action": settings.get("schedule_off_action", "eco"),
            "anyone_home": _compute_anyone_home(hass, settings),
            "valve_protection_enabled": settings.get("valve_protection_enabled", False),
            "sensor_frozen_check_enabled": bool(settings.get("sensor_frozen_check_enabled", False)),
            "sensor_frozen_minutes": settings.get("sensor_frozen_minutes", SENSOR_FROZEN_MINUTES_DEFAULT),
            "sensor_auto_calibrate_enabled": bool(settings.get("sensor_auto_calibrate_enabled", True)),
            "coil_dry_enabled": settings.get("coil_dry_enabled", False),
            "coil_dry_minutes": settings.get("coil_dry_minutes", DEFAULT_COIL_DRY_MINUTES),
            "coil_dry_mode": settings.get("coil_dry_mode", COIL_DRY_MODE_FAN_ONLY),
            "coil_dry_fan_mode": settings.get("coil_dry_fan_mode", DEFAULT_COIL_DRY_FAN_MODE),
            "coil_dry_min_cooling_minutes": settings.get(
                "coil_dry_min_cooling_minutes", DEFAULT_COIL_DRY_MIN_COOLING_MINUTES
            ),
            "coil_dry_drain_minutes": settings.get("coil_dry_drain_minutes", DEFAULT_COIL_DRY_DRAIN_MINUTES),
            "compressor_groups": settings.get("compressor_groups", []),
            # Shared tariff rule library: cards resolve row rule_id -> definition.
            "tou_rules": settings.get("tou_rules", []),
            # The registry itself, so cards can anchor rules on it (and PR-08
            # renders it) without a second round-trip.
            "tou_extra_tiers": settings.get("tou_extra_tiers", []),
            # Effective store limits, so room cards can state what an empty
            # per-room override inherits (managers/tou_manager.py make_adjuster).
            "tou_limits": {
                "heat_min": settings.get("tou_heat_min", DEFAULT_TOU_HEAT_MIN),
                "heat_max": settings.get("tou_heat_max", DEFAULT_TOU_HEAT_MAX),
                "cool_min": settings.get("tou_cool_min", DEFAULT_TOU_COOL_MIN),
                "cool_max": settings.get("tou_cool_max", DEFAULT_TOU_COOL_MAX),
                "swing": settings.get("tou_swing", DEFAULT_TOU_SWING),
            },
            # The global master switch gates the room cards' energy-price box (D8).
            "tou_enabled": bool(settings.get("tou_enabled", False)),
            # Opt-in 24h decision log shown on the Activity tab.
            "activity_log_enabled": bool(settings.get("activity_log_enabled", False)),
            **({"tou": tou_snapshot} if tou_snapshot else {}),
            # Tier dictionary: what the bound sources actually feed (prices,
            # vocabulary, unmapped strings) for the settings panel.
            **({"tou_tier_info": tou_tier_info} if tou_tier_info else {}),
            # Lifetime savings against a plain thermostat; absent before the
            # coordinator has a tracker, so older payloads stay unchanged.
            **({"savings": savings_payload} if savings_payload is not None else {}),
        },
    )


# ---------------------------------------------------------------------------
# Save room (upsert: create or update)
# ---------------------------------------------------------------------------


@websocket_api.websocket_command(
    {
        vol.Required("type"): "thermalaccountant/rooms/save",
        vol.Required("area_id"): str,
        vol.Optional("thermostats"): [str],
        vol.Optional("acs"): [str],
        vol.Optional("devices"): [
            vol.All(
                {
                    vol.Required("entity_id"): str,
                    vol.Required("type"): vol.In(["trv", "ac"]),
                    vol.Optional("role", default="auto"): vol.In(["primary", "secondary", "auto"]),
                    vol.Optional("heating_system_type", default=""): vol.In(["", "radiator", "underfloor"]),
                    vol.Optional("idle_action", default="off"): vol.In(["off", "fan_only", "setback", "low"]),
                    vol.Optional("idle_fan_mode", default="low"): str,
                    # No default: devices without it keep their stored form (#255)
                    vol.Optional("setback_auto_off"): bool,
                    vol.Optional("setpoint_mode", default="proportional"): vol.In(["proportional", "direct"]),
                    vol.Optional("setpoint_offset", default=0.0): vol.All(
                        vol.Coerce(float), vol.Range(min=SETPOINT_OFFSET_MIN, max=SETPOINT_OFFSET_MAX)
                    ),
                    vol.Optional("coil_dry", default=COIL_DRY_INHERIT): vol.In(COIL_DRY_OVERRIDES),
                    vol.Optional("coil_dry_minutes", default=0): vol.All(vol.Coerce(int), vol.Range(min=0, max=60)),
                    vol.Optional("coil_dry_mode", default=""): vol.In(["", *COIL_DRY_MODES]),
                    vol.Optional("coil_dry_fan_mode", default=""): str,
                    vol.Optional("valve_opening_entity"): _number_entity_or_empty,
                    vol.Optional("valve_closing_entity"): _number_entity_or_empty,
                    # No default: devices without it keep their stored form (#482)
                    vol.Optional("valve_closing_mode"): vol.In(VALVE_CLOSING_MODES),
                    # Nameplate specs for COP/capacity modeling (optional, no defaults)
                    vol.Optional("seer"): vol.All(vol.Coerce(float), vol.Range(min=1, max=40)),
                    vol.Optional("seer2"): vol.All(vol.Coerce(float), vol.Range(min=1, max=40)),
                    vol.Optional("btu_heating"): vol.All(vol.Coerce(float), vol.Range(min=1000, max=200000)),
                    vol.Optional("btu_cooling"): vol.All(vol.Coerce(float), vol.Range(min=1000, max=200000)),
                    vol.Optional("btu_head"): vol.All(vol.Coerce(float), vol.Range(min=1000, max=200000)),
                    vol.Optional("low_temp_btu"): vol.All(vol.Coerce(float), vol.Range(min=1000, max=200000)),
                    vol.Optional("low_temp_point_c"): vol.All(vol.Coerce(float), vol.Range(min=-40, max=40)),
                    vol.Optional("min_operating_temp_c"): vol.All(vol.Coerce(float), vol.Range(min=-40, max=40)),
                    vol.Optional("inverter_type"): vol.In(["", "inverter", "fixed_speed", "dual_stage"]),
                    vol.Optional("fuel_type"): vol.In(["", "electric", "gas", "oil", "propane", "dual_fuel"]),
                    vol.Optional("electric_type"): vol.In(["", "heat_pump", "resistance"]),
                    vol.Optional("heat_fuel"): vol.In(["", "heat_pump", "resistance", "gas", "oil", "propane"]),
                    vol.Optional("heat_fuel_aux"): vol.In(["", "heat_pump", "resistance", "gas", "oil", "propane"]),
                    vol.Optional("cool_fuel"): vol.In(["", "heat_pump", "gas", "oil", "propane"]),
                    vol.Optional("cool_eta_pct"): vol.All(vol.Coerce(float), vol.Range(min=1, max=200)),
                    vol.Optional("heat_active"): bool,
                    vol.Optional("heat_aux_active"): bool,
                    vol.Optional("cool_active"): bool,
                    vol.Optional("afue_pct"): vol.All(vol.Coerce(float), vol.Range(min=40, max=100)),
                    vol.Optional("burner_stages"): vol.In(["", "single_stage", "two_stage", "modulating"]),
                },
                _validate_device_idle_action,
                _validate_device_coil_dry,
                _validate_device_valve,
            )
        ],
        vol.Optional("temperature_sensor"): str,
        vol.Optional("humidity_sensor"): str,
        # Ranked temperature views in trust order (climate units are full sources,
        # corrected by their learned head offset), manual calibration per entity
        # (°C added to its reading), learned-offset master.
        # sensor_calibrate_from maps entity -> reference entity: the seed offset was
        # aligned to the reference live, and the learned EMA measures against it.
        vol.Optional("backup_temperature_sensors"): [str],
        vol.Optional("sensor_calibration"): {str: vol.All(vol.Coerce(float), vol.Range(min=-10, max=10))},
        vol.Optional("sensor_calibrate_from"): {str: str},
        vol.Optional("sensor_auto_calibrate"): bool,
        # Frozen-source suspension: None = follow the global setting.
        vol.Optional("sensor_frozen_check"): vol.Any(None, bool),
        # Ranked backups and per-group calibration/switches for the other groups.
        vol.Optional("backup_humidity_sensors"): [str],
        vol.Optional("backup_co2_sensors"): [str],
        vol.Optional("backup_voc_sensors"): [str],
        vol.Optional("backup_ventilation_sensors"): [str],
        vol.Optional("sensor_groups"): {
            str: vol.Schema(
                {
                    vol.Optional("backups"): [str],
                    vol.Optional("calibration"): {str: vol.Coerce(float)},
                    vol.Optional("calibrate_from"): {str: str},
                    vol.Optional("auto_calibrate"): bool,
                    vol.Optional("frozen_check"): bool,
                },
                extra=vol.ALLOW_EXTRA,
            )
        },
        vol.Optional("occupancy_sensors"): [str],
        vol.Optional("occupancy_eco_enabled"): bool,
        vol.Optional("occupancy_eco_delay"): vol.All(
            vol.Coerce(int), vol.Range(min=MIN_OCCUPANCY_ECO_DELAY_MINUTES, max=240)
        ),
        vol.Optional("occupancy_manual_enabled"): bool,
        vol.Optional("occupancy_manual_resume_delay"): vol.All(
            vol.Coerce(int), vol.Range(min=MIN_OCCUPANCY_MANUAL_RESUME_DELAY_MINUTES, max=240)
        ),
        # Ancillary heat sources (ovens, water heaters, dryers): live duty feeds the model's beta_a
        vol.Optional("ancillary_sources"): vol.All(
            vol.Length(max=ANCILLARY_SOURCES_MAX),
            [
                vol.Schema(
                    {
                        vol.Required("entity_id"): str,
                        vol.Optional("kind", default=""): vol.In(["", "power", "binary", "energy"]),
                        vol.Optional("nominal_w", default=0.0): vol.All(
                            vol.Coerce(float), vol.Range(min=0, max=ANCILLARY_NOMINAL_W_MAX)
                        ),
                        vol.Optional("label", default=""): str,
                    }
                )
            ],
        ),
        # Interior boundaries toward room sections (control/zone_graph.py):
        # exactly one neighbor room id, door state from a sensor. The tuning
        # fields below are backend-owned (defaults when the panel omits them);
        # neighbor_zone_id stays in the schema only so _validate_interior_
        # boundaries can reject legacy clients with a clear message.
        vol.Optional("interior_boundaries"): vol.All(
            vol.Length(max=INTERIOR_BOUNDARIES_MAX),
            [
                vol.Schema(
                    {
                        vol.Optional("id", default=""): str,
                        vol.Exclusive("neighbor_area_id", "neighbor"): str,
                        vol.Exclusive("neighbor_zone_id", "neighbor"): str,
                        vol.Optional("kind", default="opening"): vol.In(INTERIOR_BOUNDARY_KINDS),
                        vol.Optional("sensor_entity", default=""): _binary_sensor_or_empty,
                        vol.Optional("g_nominal_wk", default=0.0): vol.All(
                            vol.Coerce(float), vol.Range(min=0, max=INTERIOR_G_WK_MAX)
                        ),
                        vol.Optional("closed_factor", default=INTERIOR_CLOSED_FACTOR_DEFAULT): vol.All(
                            vol.Coerce(float), vol.Range(min=0.01, max=1.0)
                        ),
                        vol.Optional("flow", default="auto"): vol.In(INTERIOR_BOUNDARY_FLOWS),
                        vol.Optional("default_state", default=INTERIOR_DOOR_DEFAULT_STATE): vol.In(["open", "closed"]),
                        vol.Optional("label", default=""): str,
                    }
                )
            ],
        ),
        vol.Optional("c_ref_wh_per_k"): vol.Any(
            None, vol.All(vol.Coerce(float), vol.Range(min=C_REF_WH_PER_K_MIN, max=C_REF_WH_PER_K_MAX))
        ),
        # Exterior loss of an unmeasured pass-through room node (W/K); None = from map
        vol.Optional("alpha_out_wk"): vol.Any(
            None, vol.All(vol.Coerce(float), vol.Range(min=0, max=INTERIOR_G_WK_MAX))
        ),
        vol.Optional("preheat_enabled"): bool,
        vol.Optional("price_shift"): vol.All(vol.Coerce(float), vol.Range(min=0, max=MAX_PRICE_SHIFT_K)),
        # RHC on stand-in priors during the learning phase. blank/None = auto:
        # on for rooms with a compressor (AC-type device or compressor-protection
        # group member), off elsewhere. The assumed heater size is watts.
        vol.Optional("prior_rhc_enabled"): vol.Any(None, bool),
        # Complexity ceiling for this room's model ladder; None = follow the global setting.
        vol.Optional("model_complexity_max"): vol.Any(None, vol.In(MODEL_COMPLEXITY_LEVELS)),
        vol.Optional("prior_rhc_q_heat"): vol.Any(
            None, vol.All(vol.Coerce(float), vol.Range(min=PRIOR_RHC_Q_MIN_W, max=PRIOR_RHC_Q_MAX_W))
        ),
        # Time-of-Use store layer: per-room participation and consent limits
        # (blank/None = inherit the global limits from settings).
        vol.Optional("tou_store_enabled"): bool,
        vol.Optional("tou_heat_min"): vol.Any(None, vol.All(vol.Coerce(float), vol.Range(min=5, max=35))),
        vol.Optional("tou_heat_max"): vol.Any(None, vol.All(vol.Coerce(float), vol.Range(min=5, max=40))),
        vol.Optional("tou_cool_min"): vol.Any(None, vol.All(vol.Coerce(float), vol.Range(min=5, max=35))),
        vol.Optional("tou_cool_max"): vol.Any(None, vol.All(vol.Coerce(float), vol.Range(min=5, max=40))),
        vol.Optional("tou_swing"): vol.Any(None, vol.All(vol.Coerce(float), vol.Range(min=0, max=10))),
        # Tariff schedule rows edited on the device card: thin references into
        # the shared rule library (settings["tou_rules"]) with a per-row
        # enabled toggle. `definition` rides along only while the card creates
        # or edits the rule; _async_upsert_tou_rules applies it (propagate /
        # fork on rename / merge onto a same-named rule) and it is never
        # stored on the room. The optional `id` is tolerated because the card
        # echoes the library entry's id while editing (upsert strips it).
        # Rows in the ignored pre-release inline format (no rule_id) are
        # dropped by the next save.
        vol.Optional("tou_schedule_enabled"): bool,
        vol.Optional("tou_overrides"): [
            {
                vol.Required("id"): str,
                vol.Required("rule_id"): str,
                vol.Optional("enabled", default=True): bool,
                vol.Optional("definition"): {
                    **_TOU_RULE_DEF_FIELDS,
                    vol.Optional("id"): str,
                },
            }
        ],
        vol.Optional("follow_device_setpoint"): bool,
        vol.Optional("device_override_hold_minutes"): vol.Any(None, _device_override_hold_minutes),
        vol.Optional("climate_mode"): vol.In(CLIMATE_MODES),
        vol.Optional("schedules"): [{vol.Required("entity_id"): str}],
        vol.Optional("schedule_selector_entity"): str,
        vol.Optional("window_sensors"): [str],
        vol.Optional("window_open_delay"): vol.Coerce(int),
        vol.Optional("window_close_delay"): vol.Coerce(int),
        vol.Optional("comfort_temp"): vol.Coerce(float),
        vol.Optional("eco_temp"): vol.Coerce(float),
        vol.Optional("comfort_heat"): vol.Coerce(float),
        vol.Optional("comfort_cool"): vol.Coerce(float),
        vol.Optional("eco_heat"): vol.Coerce(float),
        vol.Optional("eco_cool"): vol.Coerce(float),
        vol.Optional("presence_persons"): [str],
        vol.Optional("display_name"): str,
        vol.Optional("heating_system_type"): vol.In(["", "radiator", "underfloor"]),
        vol.Optional("covers"): [str],
        vol.Optional("covers_auto_enabled"): bool,
        vol.Optional("covers_deploy_threshold"): vol.All(vol.Coerce(float), vol.Range(min=0)),
        vol.Optional("covers_min_position"): vol.All(vol.Coerce(int), vol.Range(min=0, max=99)),
        vol.Optional("covers_outdoor_min_temp"): vol.Any(None, vol.All(vol.Coerce(float), vol.Range(min=0, max=35))),
        vol.Optional("covers_override_minutes"): vol.All(vol.Coerce(int), vol.Range(min=0, max=480)),
        vol.Optional("cover_schedules"): [
            {
                vol.Required("entity_id"): str,
                vol.Optional("mode", default="force"): vol.In(["force", "gate"]),
            }
        ],
        vol.Optional("cover_schedule_selector_entity"): str,
        vol.Optional("cover_orientations"): {str: vol.All(vol.Coerce(int), vol.Range(min=0, max=359))},
        vol.Optional("covers_night_close"): bool,
        vol.Optional("covers_night_close_elevation"): vol.All(vol.Coerce(float), vol.Range(min=-18, max=10)),
        vol.Optional("covers_night_close_offset_minutes"): vol.All(vol.Coerce(int), vol.Range(min=-120, max=120)),
        vol.Optional("covers_night_position"): vol.All(vol.Coerce(int), vol.Range(min=0, max=100)),
        vol.Optional("covers_snap_deploy"): bool,
        vol.Optional("covers_window_hold"): bool,
        vol.Optional("cover_min_positions"): {str: vol.All(vol.Coerce(int), vol.Range(min=0, max=99))},
        vol.Optional("ignore_presence"): bool,
        vol.Optional("is_outdoor"): bool,
        vol.Optional("valve_protection_exclude"): [str],
        vol.Optional("heat_source_orchestration"): bool,
        vol.Optional("heat_source_primary_delta"): vol.All(vol.Coerce(float), vol.Range(min=0.5, max=5.0)),
        vol.Optional("heat_source_outdoor_threshold"): vol.All(vol.Coerce(float), vol.Range(min=-20, max=25)),
        vol.Optional("heat_source_ac_min_outdoor"): vol.All(vol.Coerce(float), vol.Range(min=-30, max=5)),
        vol.Optional("heat_source_price_aware"): bool,
        vol.Optional("climate_control_enabled"): bool,
        vol.Optional("co2_sensor"): str,
        vol.Optional("co2_threshold"): vol.All(
            vol.Coerce(int), vol.Range(min=MIN_CO2_THRESHOLD, max=MAX_CO2_THRESHOLD)
        ),
        vol.Optional("voc_sensor"): str,
        # In the sensor's own unit (index, ppb, µg/m³); None = the reading is shown, not judged
        vol.Optional("voc_threshold"): vol.Any(None, vol.All(vol.Coerce(float), vol.Range(min=0.001, max=1e6))),
        vol.Optional("ventilation_entity"): vol.Any(
            "", vol.All(str, vol.Match(rf"^({'|'.join(VENTILATION_DOMAINS)})\.[a-z0-9_]+$"))
        ),
    }
)
@websocket_api.async_response
async def websocket_save_room(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict,
) -> None:
    """Create or update a room configuration."""
    store = hass.data[DOMAIN]["store"]
    area_id = msg["area_id"]

    # Build config dict from optional fields present in the message
    config: dict = {}
    for key in _ROOM_SAVE_FIELDS:
        if key in msg:
            config[key] = msg[key]
    # Pre-rename panel assets send the old prior_mpc_* keys: map them across.
    for legacy, new in (("prior_mpc_enabled", "prior_rhc_enabled"), ("prior_mpc_q_heat", "prior_rhc_q_heat")):
        if legacy in msg and new not in msg:
            config[new] = msg[legacy]

    # Reject ThermalAccountant's own entities to prevent self-assignment (#86)
    own_prefix = f"{DOMAIN}_"
    err = _validate_no_own_entities(config, own_prefix)
    if err:
        connection.send_error(msg["id"], "invalid_entity", err)
        return
    # Reject duplicate entity_ids in devices[]
    err = _validate_no_duplicate_devices(config)
    if err:
        connection.send_error(msg["id"], "duplicate_entity", err)
        return

    # Interior boundaries: reject a boundary whose neighbor does not exist, and
    # one that duplicates the other side's declaration of the same edge.
    err = _validate_interior_boundaries(store, area_id, config)
    if err:
        connection.send_error(msg["id"], "invalid_format", err)
        return

    # Tariff schedule rows (device card): rows are references into the shared
    # library; an attached definition is validated, upserted, and then stripped
    # so only the thin reference is stored on the room.
    overrides = config.get("tou_overrides")
    if overrides:
        row_ids = [str(r.get("id", "")) for r in overrides]
        if len(row_ids) != len(set(row_ids)):
            connection.send_error(msg["id"], "duplicate_tou_override_id", "Tariff schedule IDs must be unique")
            return
        for r in overrides:
            defn = r.get("definition")
            if defn is not None:
                # Anchors may name an extra tier from the registry as well as
                # a grid period: validate against the live registry.
                err = _tou_rule_def_error(defn, _extra_tier_ids(store.get_settings()))
                if err:
                    connection.send_error(msg["id"], "invalid_tou_override", err)
                    return
            elif not str(r.get("rule_id") or ""):
                connection.send_error(
                    msg["id"],
                    "invalid_tou_override",
                    "A schedule row must reference a rule or carry its definition",
                )
                return
        # Upsert now (before the room write): the merge remap loop repoints
        # other rooms' rows, and this room's rows were already mutated to the
        # canonical ids, so the save below stores the final references.
        await _async_upsert_tou_rules(hass, overrides)
        # Definitions are library state, never room state: store thin
        # references. An empty list passes through as-is (it clears the rows).
        config["tou_overrides"] = [{k: v for k, v in r.items() if k != "definition"} for r in overrides]

    if ("thermostats" in config or "acs" in config) and "devices" not in config:
        _LOGGER.warning(
            "Room save for '%s' uses legacy thermostats/acs fields without devices. "
            "This is deprecated and will be removed in a future version.",
            area_id,
        )

    # Shared exterior-unit specs live on the compressor group, not on the
    # head unit: a grouped device saved here keeps only its per-head fields
    # (btu_head included), so a stale client cannot reintroduce divergent
    # per-head values. Solo devices keep their specs as before.
    group_members = {
        eid for group in store.get_settings().get("compressor_groups") or [] for eid in group.get("members") or []
    }
    if group_members:
        for dev in config.get("devices") or []:
            if dev.get("entity_id") in group_members:
                for key in COMPRESSOR_GROUP_SPEC_KEYS:
                    dev.pop(key, None)

    old_valves = get_valve_entities((store.get_room(area_id) or {}).get("devices", []))
    room = await store.async_save_room(area_id, config)
    new_valves = get_valve_entities(room.get("devices", []))
    await _async_release_dropped_valves(hass, area_id, old_valves, new_valves)
    if overrides is not None:
        # Rows the card just removed were the last references: drop those
        # rules from the shared library (state-blind counting).
        await _async_prune_tou_rules(hass)

    # Notify coordinator to create/update sensor entities for the room
    coordinator = _get_coordinator(hass)
    if coordinator:
        await coordinator.async_room_added(room)

    connection.send_result(msg["id"], {"room": room})


# ---------------------------------------------------------------------------
# Virtual zones (hallways): storage-only nodes of the zone graph
# ---------------------------------------------------------------------------


def _valid_zone_id(zone_id: str) -> bool:
    return (
        bool(zone_id) and len(zone_id) <= 48 and zone_id[0].isalpha() and all(c.isalnum() or c in "-_" for c in zone_id)
    )


@websocket_api.websocket_command({vol.Required("type"): "thermalaccountant/zones/list"})
@websocket_api.async_response
async def websocket_list_zones(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict,
) -> None:
    store = hass.data[DOMAIN]["store"]
    connection.send_result(msg["id"], {"zones": store.get_zones()})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "thermalaccountant/zones/save",
        vol.Required("zone_id"): str,
        vol.Optional("name", default=""): str,
        # Blending mass (Wh/K) and the optional exterior-wall loss (W/K), plan O2
        vol.Optional("c_wh_per_k"): vol.Any(
            None, vol.All(vol.Coerce(float), vol.Range(min=C_REF_WH_PER_K_MIN, max=C_REF_WH_PER_K_MAX))
        ),
        vol.Optional("alpha_out_wk"): vol.Any(
            None, vol.All(vol.Coerce(float), vol.Range(min=0, max=INTERIOR_G_WK_MAX))
        ),
    }
)
@websocket_api.async_response
async def websocket_save_zone(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict,
) -> None:
    """Create or update a virtual zone. The graph picks it up next cycle."""
    store = hass.data[DOMAIN]["store"]
    zone_id = str(msg["zone_id"]).strip().lower()
    if not _valid_zone_id(zone_id):
        connection.send_error(msg["id"], "invalid_format", "zone_id must be a short slug of letters, digits, - and _")
        return
    if store.get_room(zone_id) is not None:
        connection.send_error(msg["id"], "invalid_format", "zone_id collides with a room")
        return
    config = {key: msg[key] for key in ("name", "c_wh_per_k", "alpha_out_wk") if key in msg}
    zone = await store.async_save_zone(zone_id, config)
    connection.send_result(msg["id"], {"zone": zone})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "thermalaccountant/zones/delete",
        vol.Required("zone_id"): str,
    }
)
@websocket_api.async_response
async def websocket_delete_zone(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict,
) -> None:
    """Delete a virtual zone and every boundary pointing at it."""
    store = hass.data[DOMAIN]["store"]
    if store.get_zone(str(msg["zone_id"])) is None:
        connection.send_error(msg["id"], "not_found", "This zone no longer exists.")
        return
    await store.async_delete_zone(str(msg["zone_id"]))
    connection.send_result(msg["id"], {"ok": True})


async def _async_release_dropped_valves(
    hass: HomeAssistant,
    area_id: str,
    old: dict[str, ValveEntities],
    new: dict[str, ValveEntities],
    *,
    hand_back: bool = True,
) -> None:
    """Hand valves ThermalAccountant no longer controls back to their TRVs (#413).

    Nobody else would: without the config ThermalAccountant does not know these number
    entities any more, and the valve would stay pinned where it was last set. A changed
    closing mode alone is left to the next cycle (#482): a release in the old mode would
    open a TRV-ZBT fully while it idles.
    """
    for climate_eid, valve in old.items():
        kept = new.get(climate_eid)
        if kept is not None and kept[:2] == valve[:2]:
            continue
        try:
            await async_release_valve(
                hass,
                climate_eid,
                valve.opening,
                valve.closing,
                area_id=area_id,
                hand_back=hand_back,
                idle_opening=valve.idle_opening,
            )
        except Exception:  # noqa: BLE001
            _LOGGER.warning("Room '%s': releasing the valve of '%s' failed", area_id, climate_eid, exc_info=True)


# ---------------------------------------------------------------------------
# Delete room
# ---------------------------------------------------------------------------


@websocket_api.websocket_command(
    {
        vol.Required("type"): "thermalaccountant/rooms/delete",
        vol.Required("area_id"): str,
    }
)
@websocket_api.async_response
async def websocket_delete_room(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict,
) -> None:
    """Delete a room."""
    area_id = msg["area_id"]
    if not await async_remove_room(hass, area_id):
        connection.send_error(msg["id"], "not_found", f"Room '{area_id}' not found")
        return
    connection.send_result(msg["id"], {"success": True})


async def _async_drop_boost_anchors(store: ThermalAccountantStore, area_ids: list[str] | None = None) -> None:
    """Forget the boost anchor with the model it counted on (None = every room)."""
    anchors = store.get_settings().get("boost_applied_at", {})
    if not anchors:
        return
    kept = {} if area_ids is None else {a: n for a, n in anchors.items() if a not in area_ids}
    if kept != anchors:
        await store.async_save_settings({"boost_applied_at": kept})


async def _async_forget_in_room_lists(store: ThermalAccountantStore, area_id: str) -> None:
    """Drop a deleted room from the settings lists, else a new room in the same area inherits them."""
    settings = store.get_settings()
    changes = {
        key: [a for a in settings[key] if a != area_id]
        for key in ("hidden_rooms", "room_order", "learning_disabled_rooms")
        if area_id in (settings.get(key) or [])
    }
    if changes:
        await store.async_save_settings(changes)


async def async_remove_room(hass: HomeAssistant, area_id: str) -> bool:
    """Delete a room with its entities, valves, model and history; False if it is not stored."""
    store = hass.data[DOMAIN]["store"]
    room = store.get_room(area_id)
    if room is None:
        return False
    coordinator = _get_coordinator(hass)
    switched_off = bool(coordinator and coordinator.note_room_deleted(area_id, room))
    await store.async_delete_room(area_id)

    # The room target as setpoint would let a TRV that is switched off next cycle heat on by itself
    await _async_release_dropped_valves(
        hass, area_id, get_valve_entities(room.get("devices", [])), {}, hand_back=not switched_off
    )
    await _async_forget_in_room_lists(store, area_id)
    # The deleted room's rows were the last references: prune the library.
    await _async_prune_tou_rules(hass)

    if coordinator:
        await coordinator.async_room_removed(area_id)
    # Stored right away, after the in-memory model is gone: else it only went with the next thermal save
    await store.async_clear_thermal_data_room(area_id)
    await _async_drop_boost_anchors(store, [area_id])
    return True


async def async_pause_room(hass: HomeAssistant, area_id: str) -> None:
    """Stop running a room whose area was deleted, keeping what is stored for it (#494)."""
    coordinator = _get_coordinator(hass)
    if hass.data[DOMAIN]["store"].get_room(area_id) is not None and coordinator:
        await coordinator.async_room_paused(area_id)


async def async_resume_room(hass: HomeAssistant, area_id: str) -> None:
    """Run a resting room again once an area with its id exists (#494)."""
    store = hass.data[DOMAIN]["store"]
    if store.get_room(area_id) is None:
        return
    await store.async_update_room(area_id, {REST_SWITCHED_OFF: False})
    coordinator = _get_coordinator(hass)
    if coordinator:
        await coordinator.async_room_added(store.get_room(area_id))


# ---------------------------------------------------------------------------
# Set override
# ---------------------------------------------------------------------------


@websocket_api.websocket_command(
    {
        vol.Required("type"): "thermalaccountant/override/set",
        vol.Required("area_id"): str,
        vol.Required("override_type"): vol.In(OVERRIDE_TYPES),
        vol.Optional("heat"): vol.Coerce(float),
        vol.Optional("cool"): vol.Coerce(float),
        vol.Optional("duration"): vol.Coerce(float),  # hours (omit or 0 for permanent)
        # Until the active schedule's next block boundary; `duration` is the fallback without one
        vol.Optional("until_schedule_change", default=False): bool,
    }
)
@websocket_api.async_response
async def websocket_override_set(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict,
) -> None:
    """Set a temporary override for a room."""
    store = hass.data[DOMAIN]["store"]
    area_id = msg["area_id"]
    override_type = msg["override_type"]
    duration_hours = msg.get("duration")

    room = store.get_room(area_id)
    if room is None:
        connection.send_error(msg["id"], "not_found", f"Room '{area_id}' not found")
        return

    if override_type == OVERRIDE_CUSTOM:
        heat = msg.get("heat")
        cool = msg.get("cool")
        if heat is None and cool is None:
            connection.send_error(msg["id"], "invalid", "Custom override requires heat and/or cool")
            return
    else:
        heat, cool = override_preset_band(room, override_type)

    heat, cool = mask_override_band(heat, cool, room.get("climate_mode", "auto"))

    if heat is not None and cool is not None and cool < heat:
        connection.send_error(msg["id"], "invalid", "Cooling target must be >= heating target")
        return

    override_until = (time.time() + duration_hours * 3600) if duration_hours else None
    if msg.get("until_schedule_change"):
        next_change = next_schedule_change(hass, room)
        if next_change is not None and next_change > time.time():
            override_until = next_change

    await store.async_update_room(
        area_id,
        {
            "override_heat": heat,
            "override_cool": cool,
            "override_until": override_until,
            "override_type": override_type,
        },
    )

    coordinator = _get_coordinator(hass)
    if coordinator:
        coordinator.clear_override_seed(area_id)
        await coordinator.async_request_refresh()

    connection.send_result(msg["id"], {"success": True})


# ---------------------------------------------------------------------------
# Clear override
# ---------------------------------------------------------------------------


@websocket_api.websocket_command(
    {
        vol.Required("type"): "thermalaccountant/override/clear",
        vol.Required("area_id"): str,
    }
)
@websocket_api.async_response
async def websocket_override_clear(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict,
) -> None:
    """Clear an active override for a room."""
    store = hass.data[DOMAIN]["store"]
    area_id = msg["area_id"]

    room = store.get_room(area_id)
    if room is None:
        connection.send_error(msg["id"], "not_found", f"Room '{area_id}' not found")
        return

    await store.async_update_room(
        area_id,
        {
            "override_heat": None,
            "override_cool": None,
            "override_until": None,
            "override_type": None,
        },
    )

    coordinator = _get_coordinator(hass)
    if coordinator:
        coordinator.clear_override_seed(area_id)
        await coordinator.async_request_refresh()

    connection.send_result(msg["id"], {"success": True})


# ---------------------------------------------------------------------------
# Get settings
# ---------------------------------------------------------------------------


@websocket_api.websocket_command({vol.Required("type"): "thermalaccountant/settings/get"})
@websocket_api.async_response
async def websocket_get_settings(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict,
) -> None:
    """Return global settings."""
    store = hass.data[DOMAIN]["store"]
    connection.send_result(msg["id"], {"settings": store.get_settings()})


# ---------------------------------------------------------------------------
# Save settings
# ---------------------------------------------------------------------------


@websocket_api.websocket_command(
    {
        vol.Required("type"): "thermalaccountant/settings/forecast_source/check",
        vol.Required("sources"): {vol.In(tuple(SPLIT_FORECAST_FIELDS)): str},
    }
)
@websocket_api.async_response
async def websocket_check_forecast_sources(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict,
) -> None:
    """Check whether split forecast entities deliver data for their field."""
    manager = WeatherManager(hass)
    results = await manager.async_check_split_sources(msg["sources"])
    connection.send_result(msg["id"], {"sources": results})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "thermalaccountant/settings/save",
        vol.Optional("outdoor_temp_sensor"): str,
        vol.Optional("outdoor_humidity_sensor"): str,
        vol.Optional("sensor_stale_minutes"): vol.All(vol.Coerce(float), vol.Range(min=10, max=1440)),
        vol.Optional("temp_readout_window_min"): vol.All(vol.Coerce(float), vol.Range(min=0, max=120)),
        vol.Optional("sensor_frozen_check_enabled"): bool,
        vol.Optional("sensor_frozen_minutes"): vol.All(vol.Coerce(int), vol.Range(min=15, max=120)),
        vol.Optional("sensor_auto_calibrate_enabled"): bool,
        vol.Optional("outdoor_cooling_min"): vol.Coerce(float),
        vol.Optional("outdoor_heating_max"): vol.Coerce(float),
        vol.Optional("control_mode"): vol.In([CONTROL_MODE_RHC, CONTROL_MODE_BANGBANG, LEGACY_CONTROL_MODE_MPC]),
        vol.Optional("weather_entity"): str,
        vol.Optional("weather_split_enabled"): bool,
        vol.Optional("forecast_temp_entity"): str,
        vol.Optional("forecast_cloud_entity"): str,
        vol.Optional("forecast_humidity_entity"): str,
        vol.Optional("forecast_precipitation_entity"): str,
        vol.Optional("current_cloud_sensor"): str,
        vol.Optional("current_wind_sensor"): str,
        vol.Optional("forecast_wind_entity"): str,
        vol.Optional("outdoor_unavailable_notify"): bool,
        vol.Optional("climate_control_active"): bool,
        vol.Optional("auto_add_interactive_cards"): bool,
        vol.Optional("currency_symbol"): vol.All(str, vol.Length(min=1, max=8)),
        vol.Optional("learning_disabled_rooms"): [str],
        # Thermal model complexity ceiling served globally (1 core, 2 standard, 3 ancillary, 4 structure)
        vol.Optional("model_complexity"): vol.In(MODEL_COMPLEXITY_LEVELS),
        vol.Optional("hidden_rooms"): [str],
        vol.Optional("prediction_enabled"): bool,
        vol.Optional("vacation_temp"): vol.Coerce(float),
        vol.Optional("vacation_until"): vol.Any(vol.Coerce(float), None),
        vol.Optional("presence_enabled"): bool,
        vol.Optional("presence_persons"): [str],
        vol.Optional("presence_away_action"): vol.In(["eco", "off"]),
        vol.Optional("presence_clears_override"): bool,
        vol.Optional("schedule_off_action"): vol.In(["eco", "off"]),
        vol.Optional("valve_protection_enabled"): bool,
        vol.Optional("valve_protection_interval_days"): vol.All(vol.Coerce(int), vol.Range(min=1, max=90)),
        vol.Optional("coil_dry_enabled"): bool,
        vol.Optional("coil_dry_minutes"): vol.All(vol.Coerce(int), vol.Range(min=1, max=60)),
        vol.Optional("coil_dry_mode"): vol.In(COIL_DRY_MODES),
        vol.Optional("coil_dry_fan_mode"): str,
        vol.Optional("coil_dry_min_cooling_minutes"): vol.All(vol.Coerce(int), vol.Range(min=1, max=240)),
        vol.Optional("coil_dry_drain_minutes"): vol.All(vol.Coerce(int), vol.Range(min=0, max=15)),
        vol.Optional("mold_detection_enabled"): bool,
        vol.Optional("mold_humidity_threshold"): vol.All(vol.Coerce(float), vol.Range(min=50, max=90)),
        vol.Optional("mold_f_rsi"): vol.All(vol.Coerce(float), vol.Range(min=0.6, max=0.95)),
        vol.Optional("mold_sustained_minutes"): vol.All(vol.Coerce(int), vol.Range(min=5, max=120)),
        vol.Optional("mold_notification_cooldown"): vol.All(vol.Coerce(int), vol.Range(min=10, max=1440)),
        vol.Optional("mold_notifications_enabled"): bool,
        vol.Optional("mold_notification_targets"): [
            {
                vol.Required("entity_id"): str,
                vol.Optional("person_entity", default=""): str,
                vol.Optional("notify_when", default="always"): vol.In(["always", "home_only"]),
            }
        ],
        vol.Optional("mold_prevention_enabled"): bool,
        vol.Optional("mold_prevention_intensity"): vol.In(["light", "medium", "strong"]),
        vol.Optional("mold_prevention_notify_enabled"): bool,
        vol.Optional("mold_prevention_notify_targets"): [
            {
                vol.Required("entity_id"): str,
                vol.Optional("person_entity", default=""): str,
                vol.Optional("notify_when", default="always"): vol.In(["always", "home_only"]),
            }
        ],
        vol.Optional("room_order"): [str],
        vol.Optional("group_by_floor"): bool,
        vol.Optional("compressor_groups"): [
            {
                vol.Required("id"): str,
                vol.Required("name"): str,
                vol.Required("members"): vol.All([str], vol.Length(min=1)),
                vol.Optional("min_run_minutes", default=DEFAULT_COMPRESSOR_MIN_RUN_MINUTES): vol.All(
                    vol.Coerce(int), vol.Range(min=1, max=60)
                ),
                vol.Optional("min_off_minutes", default=DEFAULT_COMPRESSOR_MIN_OFF_MINUTES): vol.All(
                    vol.Coerce(int), vol.Range(min=1, max=30)
                ),
                vol.Optional("master_entity", default=""): str,
                vol.Optional("conflict_resolution", default=DEFAULT_CONFLICT_RESOLUTION): vol.In(CONFLICT_RESOLUTIONS),
                vol.Optional("action_script", default=""): str,
                vol.Optional("enforce_uniform_mode", default=False): bool,
                # Shared exterior-unit nameplate (one outdoor unit/boiler for
                # all members; btu_head stays per device). Same ranges as the
                # per-device specs in rooms/save. Optional, no defaults:
                # absent keys seed from the members' stored device specs.
                vol.Optional("seer"): vol.All(vol.Coerce(float), vol.Range(min=1, max=40)),
                vol.Optional("seer2"): vol.All(vol.Coerce(float), vol.Range(min=1, max=40)),
                vol.Optional("btu_heating"): vol.All(vol.Coerce(float), vol.Range(min=1000, max=200000)),
                vol.Optional("btu_cooling"): vol.All(vol.Coerce(float), vol.Range(min=1000, max=200000)),
                vol.Optional("low_temp_btu"): vol.All(vol.Coerce(float), vol.Range(min=1000, max=200000)),
                vol.Optional("low_temp_point_c"): vol.All(vol.Coerce(float), vol.Range(min=-40, max=40)),
                vol.Optional("min_operating_temp_c"): vol.All(vol.Coerce(float), vol.Range(min=-40, max=40)),
                vol.Optional("inverter_type"): vol.In(["", "inverter", "fixed_speed", "dual_stage"]),
                vol.Optional("fuel_type"): vol.In(["", "electric", "gas", "oil", "propane", "dual_fuel"]),
                vol.Optional("electric_type"): vol.In(["", "heat_pump", "resistance"]),
                vol.Optional("heat_fuel"): vol.In(["", "heat_pump", "resistance", "gas", "oil", "propane"]),
                vol.Optional("heat_fuel_aux"): vol.In(["", "heat_pump", "resistance", "gas", "oil", "propane"]),
                vol.Optional("cool_fuel"): vol.In(["", "heat_pump", "gas", "oil", "propane"]),
                vol.Optional("cool_eta_pct"): vol.All(vol.Coerce(float), vol.Range(min=1, max=200)),
                vol.Optional("heat_active"): bool,
                vol.Optional("heat_aux_active"): bool,
                vol.Optional("cool_active"): bool,
                vol.Optional("afue_pct"): vol.All(vol.Coerce(float), vol.Range(min=40, max=100)),
                vol.Optional("burner_stages"): vol.In(["", "single_stage", "two_stage", "modulating"]),
            }
        ],
        # Time-of-Use tariff sources (the TOU manager reads them each cycle;
        # the settings panel is a follow-up PR, so these are API-only today).
        vol.Optional("tou_enabled"): bool,
        vol.Optional("tou_tier_source"): vol.In(TOU_TIER_SOURCES),
        vol.Optional("tou_lookahead"): vol.In(TOU_LOOKAHEADS),
        vol.Optional("tou_rate_entity"): str,
        vol.Optional("tou_period_entity"): str,
        vol.Optional("tou_next_change_entity"): str,
        vol.Optional("tou_next_rate_entity"): str,
        vol.Optional("tou_next_period_entity"): str,
        vol.Optional("tou_next_change_tier"): vol.Any("", vol.In(TOU_TIERS)),
        vol.Optional("tou_calendar_entities"): vol.All(
            [
                {
                    vol.Required("entity_id"): str,
                    vol.Required("tier"): vol.In(TOU_TIERS),
                }
            ],
            vol.Length(max=4),
        ),
        vol.Optional("tou_rate_windows"): [
            {
                vol.Required("id"): str,
                vol.Required("rate"): vol.Coerce(float),
                vol.Required("start"): str,
                vol.Required("end"): str,
                vol.Optional("days", default=[]): [str],
            }
        ],
        vol.Optional("tou_flag_entities"): {vol.In(TOU_TIERS): str},
        # User-assigned period vocabulary: raw state (lower-cased) -> tier.
        # Consulted by TouManager._normalize_period before word recognition.
        # Sensor-driven extra tiers (S6): on-site energy sources the grid
        # tariff cannot describe. List order = priority; an active tier
        # overrides the grid tier while its sensor holds. Registry shape is
        # checked here, coherence (reserved ids, state-kind) in the handler.
        vol.Optional("tou_extra_tiers"): [
            {
                vol.Required("id"): str,
                vol.Required("name"): str,
                vol.Required("entity_id"): str,
                vol.Optional("kind", default="binary_on"): vol.In(TOU_EXTRA_TIER_KINDS),
                vol.Optional("threshold", default=0.0): vol.Coerce(float),
                vol.Optional("states", default=[]): [str],
                vol.Optional("for_seconds", default=120): vol.All(vol.Coerce(float), vol.Range(min=0, max=3600)),
                vol.Optional("cost"): vol.Any(None, vol.Coerce(float)),
                vol.Optional("unit", default=""): str,
                vol.Optional("enabled", default=True): bool,
            }
        ],
        vol.Optional("tou_period_aliases"): {
            vol.All(str, vol.Length(min=1, max=64)): vol.In(TOU_TIERS),
        },
        vol.Optional("tou_price_weighting"): bool,
        vol.Optional("tou_arrive_solver"): bool,
        vol.Optional("tou_cop_weighting"): bool,
        vol.Optional("fuel_costs"): {str: vol.All(vol.Coerce(float), vol.Range(min=0, max=10))},
        vol.Optional("tou_peak_threshold"): vol.Any(None, vol.Coerce(float)),
        vol.Optional("tou_mid_threshold"): vol.Any(None, vol.Coerce(float)),
        vol.Optional("tou_ultra_threshold"): vol.Any(None, vol.Coerce(float)),
        vol.Optional("tou_heat_min"): vol.All(vol.Coerce(float), vol.Range(min=5, max=35)),
        vol.Optional("tou_heat_max"): vol.All(vol.Coerce(float), vol.Range(min=5, max=40)),
        vol.Optional("tou_cool_min"): vol.All(vol.Coerce(float), vol.Range(min=5, max=35)),
        vol.Optional("tou_cool_max"): vol.All(vol.Coerce(float), vol.Range(min=5, max=40)),
        vol.Optional("tou_swing"): vol.All(vol.Coerce(float), vol.Range(min=0, max=10)),
        vol.Optional("tou_min_savings_pct"): vol.All(vol.Coerce(float), vol.Range(min=0, max=99)),
        vol.Optional("tou_coast_max_minutes"): vol.All(vol.Coerce(int), vol.Range(min=30, max=1440)),
        vol.Optional("activity_log_enabled"): bool,
        # Tariff schedules (unified chain): edge-anchored adjustments in the
        # engine's native record format. guard is internal (legacy semantics).
        vol.Optional("tou_schedules"): [
            {
                vol.Required("id"): str,
                vol.Required("name"): str,
                vol.Optional("enabled", default=True): bool,
                vol.Required("rooms"): vol.All([str], vol.Length(min=1)),
                vol.Required("side"): vol.In(TOU_SIDES),
                vol.Optional("tier", default="any"): vol.In([*TOU_TIERS, "any"]),
                vol.Optional("from_tier", default=""): vol.Any("", vol.In(TOU_TIERS)),
                vol.Optional("edge", default="start"): vol.In(TOU_EDGES),
                vol.Optional("phase", default="after"): vol.In(TOU_PHASES),
                vol.Optional("minutes", default=0): vol.Coerce(int),
                vol.Optional("until", default="window"): vol.In(TOU_UNTILS),
                vol.Optional("until_tier", default=""): vol.Any("", vol.In(TOU_TIERS)),
                vol.Optional("clock", default=""): str,
                vol.Optional("between", default=None): vol.Any(
                    None,
                    {vol.Required("from"): str, vol.Required("to"): str},
                ),
                vol.Optional("days", default=[]): vol.All([vol.In(TOU_WEEKDAYS)], vol.Length(max=7)),
                vol.Optional("guard", default=False): bool,
                vol.Required("value"): {
                    vol.Required("mode"): vol.In(TOU_VALUE_MODES),
                    vol.Optional("temp"): vol.Coerce(float),
                    vol.Optional("direction"): vol.In(TOU_SHIFT_DIRECTIONS),
                    vol.Optional("delta"): vol.Coerce(float),
                },
            }
        ],
        # Shared tariff rule library (settings["tou_rules"]): the single source
        # of truth card rows reference by rule_id. Advanced direct edits are
        # validated here; the normal authoring path is the device card's
        # embedded `definition` upsert in websocket_save_room.
        vol.Optional("tou_rules"): [
            {
                vol.Required("id"): str,
                **_TOU_RULE_DEF_FIELDS,
            }
        ],
    }
)
@websocket_api.async_response
async def websocket_save_settings(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict,
) -> None:
    """Save global settings (partial merge)."""
    store = hass.data[DOMAIN]["store"]
    settings = store.get_settings()
    changes: dict = {}
    for key in _SETTINGS_SAVE_FIELDS:
        if key in msg:
            changes[key] = msg[key]
    sync = getattr(hass.data.get(DOMAIN, {}).get("coordinator"), "_config_sync", None)
    if sync is not None:
        touched = sync.conflicts_touching(changes)
        if touched:
            connection.send_error(
                msg["id"],
                "sync_conflict",
                f"Resolve synchronization conflicts before editing: {', '.join(touched)}",
            )
            return
    # Panel assets cached before the MPC-to-RHC rename write the old mode value.
    if changes.get("control_mode") == LEGACY_CONTROL_MODE_MPC:
        changes["control_mode"] = CONTROL_MODE_RHC
    if "currency_symbol" in changes:
        symbol = str(changes["currency_symbol"]).strip()
        changes["currency_symbol"] = symbol[:8] or DEFAULT_CURRENCY_SYMBOL

    # Validate compressor groups
    groups = changes.get("compressor_groups")
    if groups:
        group_ids = [g.get("id", "") for g in groups]
        if len(group_ids) != len(set(group_ids)):
            connection.send_error(
                msg["id"],
                "duplicate_group_id",
                "Compressor group IDs must be unique",
            )
            return
        all_members: list[str] = []
        for g in groups:
            for eid in g.get("members", []):
                if not eid.startswith("climate."):
                    connection.send_error(
                        msg["id"],
                        "invalid_member",
                        f"Compressor group member '{eid}' is not a climate entity",
                    )
                    return
            all_members.extend(g.get("members", []))
        if len(all_members) != len(set(all_members)):
            connection.send_error(
                msg["id"],
                "duplicate_member",
                "A climate entity cannot be in multiple compressor groups",
            )
            return

        # Validate master_entity and action_script fields
        all_masters: list[str] = []
        for g in groups:
            master = g.get("master_entity", "")
            if master:
                if not master.startswith("climate."):
                    connection.send_error(
                        msg["id"],
                        "invalid_master_entity",
                        f"Master entity '{master}' must be a climate entity",
                    )
                    return
                if master in g.get("members", []):
                    connection.send_error(
                        msg["id"],
                        "master_in_members",
                        f"Master entity '{master}' cannot also be a group member",
                    )
                    return
                if master in all_members:
                    connection.send_error(
                        msg["id"],
                        "master_is_other_member",
                        f"Master entity '{master}' is a member of another group",
                    )
                    return
                all_masters.append(master)
            script = g.get("action_script", "")
            if script and not script.startswith("script."):
                connection.send_error(
                    msg["id"],
                    "invalid_action_script",
                    f"Action script '{script}' must be a script entity",
                )
                return
        if len(all_masters) != len(set(all_masters)):
            connection.send_error(
                msg["id"],
                "duplicate_master",
                "A master entity cannot be assigned to multiple groups",
            )
            return

    # Tariff window rows: wall-clock format and weekday names. Rates map to
    # tiers through the cost thresholds inside the engine; rows that cannot
    # classify stay inert rather than guessing, so only shape is validated.
    windows = changes.get("tou_rate_windows")
    if windows:
        for w in windows:
            for key in ("start", "end"):
                raw = str(w.get(key) or "")
                if not raw:
                    continue
                parts = raw.split(":")
                ok = (
                    len(parts) >= 2
                    and parts[0].isdigit()
                    and parts[1].isdigit()
                    and 0 <= int(parts[0]) <= 23
                    and 0 <= int(parts[1]) <= 59
                )
                if not ok:
                    connection.send_error(
                        msg["id"],
                        "invalid_tou_window_time",
                        f"Tariff windows need '{key}' as 'HH:MM'",
                    )
                    return
            bad = [d for d in (w.get("days") or []) if d not in TOU_WEEKDAYS]
            if bad:
                connection.send_error(
                    msg["id"],
                    "invalid_tou_window_days",
                    f"Tariff window days must be weekday names, not {bad}",
                )
                return

    # The extra-tier registry first: whenever it is saved, rules anchoring
    # on its ids must validate against the incoming list, not the old one.
    extras = changes.get("tou_extra_tiers")
    if extras is not None:
        extras_err = _tou_extra_tiers_error(extras)
        if extras_err:
            connection.send_error(msg["id"], "invalid_tou_extra_tier", extras_err)
            return

    # Shared tariff rule library direct edit: unique ids and names, coherent
    # definitions. Pruning stays on the room channels, so rules pre-seeded
    # through this path survive until the first card save claims (or drops) them.
    rules = changes.get("tou_rules")
    if rules is not None:
        rule_ids = [str(r.get("id", "")) for r in rules]
        if len(rule_ids) != len(set(rule_ids)):
            connection.send_error(msg["id"], "duplicate_tou_rule_id", "Tariff rule IDs must be unique")
            return
        rule_names = [str(r.get("name", "")).strip() for r in rules]
        if len(rule_names) != len(set(rule_names)):
            connection.send_error(msg["id"], "duplicate_tou_rule_name", "Tariff rule names must be unique")
            return
        for r in rules:
            # Anchors may name an extra tier: validate against the registry
            # the very request is writing (a save that fixes both at once
            # must not be rejected by the old registry).
            err = _tou_rule_def_error(r, _extra_tier_ids({**settings, **changes}))
            if err:
                connection.send_error(msg["id"], "invalid_tou_rule", err)
                return

    # Tariff schedules: value/lead/clock/until/between checks.
    schedules = changes.get("tou_schedules")
    if schedules is not None:
        sched_ids = [s.get("id", "") for s in schedules]
        if len(sched_ids) != len(set(sched_ids)):
            connection.send_error(msg["id"], "duplicate_tou_schedule_id", "Schedule IDs must be unique")
            return
        for s in schedules:
            phase, until = s.get("phase", "after"), s.get("until", "window")
            minutes = int(s.get("minutes") or 0)
            if (phase == "before" or until == "minutes") and not (
                TOU_SCHEDULE_MINUTES_MIN <= minutes <= TOU_SCHEDULE_MINUTES_MAX
            ):
                connection.send_error(
                    msg["id"],
                    "invalid_tou_schedule",
                    f"Schedule lead/duration needs {TOU_SCHEDULE_MINUTES_MIN}-{TOU_SCHEDULE_MINUTES_MAX} minutes",
                )
                return
            if until == "clock" and not _hhmm_ok(str(s.get("clock") or "")):
                connection.send_error(msg["id"], "invalid_tou_schedule", "Clock schedules need 'HH:MM'")
                return
            if until == "next_tier_change" and s.get("until_tier") not in TOU_TIERS:
                connection.send_error(msg["id"], "invalid_tou_schedule", "next_tier_change needs a known tier")
                return
            between = s.get("between")
            if between and not (_hhmm_ok(str(between.get("from") or "")) and _hhmm_ok(str(between.get("to") or ""))):
                connection.send_error(msg["id"], "invalid_tou_schedule", "'between' needs 'HH:MM' values")
                return
            value = s.get("value") or {}
            mode = value.get("mode")
            if mode in ("set", "arrive"):
                temp = value.get("temp")
                if not isinstance(temp, (int, float)) or not (
                    TOU_SCHEDULE_TEMP_MIN <= float(temp) <= TOU_SCHEDULE_TEMP_MAX
                ):
                    connection.send_error(
                        msg["id"],
                        "invalid_tou_schedule",
                        f"'{mode}' needs a temp {TOU_SCHEDULE_TEMP_MIN:g}-{TOU_SCHEDULE_TEMP_MAX:g}",
                    )
                    return
            elif mode in ("comfort", "eco"):
                # Named targets (PR-06 / S7): no payload of their own — they
                # resolve against each room's configured values at apply
                # time, exactly like the card-authored rule sides do.
                pass
            elif mode == "to_mode":
                # A change-mode record parks its side in a climate mode for
                # the window (the same values a card row side carries).
                if value.get("to") not in CLIMATE_MODES:
                    connection.send_error(msg["id"], "invalid_tou_schedule", "'to_mode' needs a known climate mode")
                    return
            else:
                delta = value.get("delta")
                if (
                    not isinstance(delta, (int, float))
                    or not (TOU_SCHEDULE_SHIFT_MIN <= abs(float(delta)) <= TOU_SCHEDULE_SHIFT_MAX)
                    or value.get("direction") not in TOU_SHIFT_DIRECTIONS
                ):
                    connection.send_error(
                        msg["id"], "invalid_tou_schedule", "'shift' needs direction and a delta 0.5-8"
                    )
                    return

    if "heat_source_devices" in changes:
        devices = changes.get("heat_source_devices")
        if not isinstance(devices, list):
            connection.send_error(msg["id"], "invalid_heat_sources", "heat_source_devices must be a list")
            return
        ids: list[str] = []
        allowed_models = {
            "stored_water_heater",
            "instantaneous_water_heater",
            "gas_appliance",
            "refrigeration",
        }
        for item in devices:
            if not isinstance(item, dict):
                connection.send_error(msg["id"], "invalid_heat_sources", "Each heat source must be an object")
                return
            source_id = str(item.get("source_id") or item.get("id") or "")
            if not source_id or source_id in ids:
                connection.send_error(msg["id"], "invalid_heat_sources", "Heat source IDs must be present and unique")
                return
            if item.get("model") not in allowed_models:
                connection.send_error(
                    msg["id"], "invalid_heat_sources", f"Unknown heat source model: {item.get('model')}"
                )
                return
            ids.append(source_id)

    if "gas_sources" in changes:
        gas_sources = changes.get("gas_sources")
        if not isinstance(gas_sources, list):
            connection.send_error(msg["id"], "invalid_gas_sources", "gas_sources must be a list")
            return
        gas_ids = [str(item.get("id") or "") for item in gas_sources if isinstance(item, dict)]
        if any(not item for item in gas_ids) or len(gas_ids) != len(set(gas_ids)):
            connection.send_error(msg["id"], "invalid_gas_sources", "Gas source IDs must be present and unique")
            return

    if "compressor_groups" in changes:
        # The group carries the shared exterior-unit specs: seed it from the
        # members' stored values, strip the member devices, and materialize
        # departing members - all in the store, before the settings merge.
        changes["compressor_groups"] = await store.async_apply_compressor_groups(changes["compressor_groups"])

    settings = await store.async_save_settings(changes)
    coordinator = hass.data[DOMAIN].get("coordinator")
    sync = getattr(coordinator, "_config_sync", None)
    if sync is not None:
        sync.sync_local_changes(settings)
        if sync.enabled:
            await sync.async_exchange()
            await sync.async_apply_remote_to_settings()
        await sync.async_flush()
        settings = store.get_settings()
    if "sensor_frozen_check_enabled" in changes or "sensor_auto_calibrate_enabled" in changes:
        # A global switch is the default for every granular one: rewrite all rooms.
        await store.async_apply_sensor_group_defaults(
            bool(settings.get("sensor_frozen_check_enabled", False)),
            bool(settings.get("sensor_auto_calibrate_enabled", True)),
        )
    connection.send_result(msg["id"], {"settings": settings})
    coordinator = _get_coordinator(hass)
    if "climate_control_active" in changes and coordinator:
        # Stop or resume control now, which also updates switch.thermalaccountant_climate_control (#291).
        await coordinator.async_request_refresh()
    if changes.get("auto_add_interactive_cards") and coordinator:
        sync_cards = getattr(coordinator, "async_sync_manual_action_dashboard_cards", None)
        if callable(sync_cards):
            await sync_cards()


# ---------------------------------------------------------------------------
# Tariff schedule preview (rule editor: tier bands, windows, fire counts)
# ---------------------------------------------------------------------------


@websocket_api.websocket_command(
    {
        vol.Required("type"): "thermalaccountant/tou/preview",
        vol.Optional("area_id"): str,
    }
)
@websocket_api.async_response
async def websocket_tou_preview(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict,
) -> None:
    """Return compiled tariff windows + tier segments for the rule editor."""
    store = hass.data[DOMAIN]["store"]
    coordinator = _get_coordinator(hass)
    manager = getattr(coordinator, "_tou_manager", None) if coordinator else None
    preview = (
        manager.preview(store.get_settings(), msg.get("area_id"), store.get_rooms()) if manager is not None else None
    )
    connection.send_result(msg["id"], {"preview": preview or {"segments": [], "areas": {}, "records": {}}})


# ---------------------------------------------------------------------------
# Target temperature forecast (for analytics chart)
# ---------------------------------------------------------------------------

# ---------------------------------------------------------------------------
# Get analytics data
# ---------------------------------------------------------------------------


@websocket_api.websocket_command(
    {
        vol.Required("type"): "thermalaccountant/analytics/get",
        vol.Required("area_id"): str,
        vol.Optional("range"): vol.In(["12h", "24h", "2d", "7d", "14d", "30d", "90d"]),
        vol.Optional("start_ts"): vol.Coerce(float),
        vol.Optional("end_ts"): vol.Coerce(float),
    }
)
@websocket_api.async_response
async def websocket_get_analytics(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict,
) -> None:
    """Return analytics data for a room."""
    store = hass.data[DOMAIN]["store"]
    coordinator = _get_coordinator(hass)
    result = await build_analytics_data(
        hass,
        msg["area_id"],
        msg.get("range", "12h"),
        store,
        coordinator,
        custom_start=msg.get("start_ts"),
        custom_end=msg.get("end_ts"),
    )
    connection.send_result(msg["id"], result)


# ---------------------------------------------------------------------------
# Activity log (control decisions of the last 24 h)
# ---------------------------------------------------------------------------


@websocket_api.websocket_command(
    {
        vol.Required("type"): "thermalaccountant/activity/get",
        vol.Optional("area_id"): str,
        vol.Optional("since"): vol.Coerce(float),
        vol.Optional("kind"): vol.In(
            [
                "mode",
                "target",
                "setpoint",
                "reason",
                "window",
                "rhc",
                # Pre-rename value, mapped to rhc in ActivityLog.get (stale panels).
                "mpc",
                "compressor",
                "coil_dry",
                "price",
                "presence",
                "override",
                "mold",
            ]
        ),
        vol.Optional("limit", default=400): vol.All(vol.Coerce(int), vol.Range(min=1, max=4000)),
    }
)
@websocket_api.async_response
async def websocket_get_activity(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict,
) -> None:
    """Return the activity log for the panel's Activity tab.

    Empty while the opt-in switch (Settings → Control) is off.
    """
    coordinator = _get_coordinator(hass)
    if coordinator is None:
        connection.send_result(msg["id"], {"enabled": False, "events": []})
        return
    connection.send_result(
        msg["id"],
        coordinator.get_activity(
            area_id=msg.get("area_id"),
            since=msg.get("since"),
            kind=msg.get("kind"),
            limit=msg.get("limit", 400),
        ),
    )


# ---------------------------------------------------------------------------
# Model complexity ladder picture (settings table)
# ---------------------------------------------------------------------------


@websocket_api.websocket_command({vol.Required("type"): "thermalaccountant/model/ladder"})
@websocket_api.async_response
async def websocket_model_ladder(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict,
) -> None:
    """Per-room ladder diagnostics: spec, fit and serving state of every level."""
    coordinator = _get_coordinator(hass)
    store = hass.data[DOMAIN]["store"]
    default_ceiling = store.get_settings().get("model_complexity", 3)
    if coordinator is None:
        connection.send_result(msg["id"], {"rooms": {}, "default_ceiling": default_ceiling})
        return
    rooms_with_models = set(coordinator._model_manager.get_room_ids())
    result = {area_id: coordinator._model_manager.ladder_diagnostics(area_id) for area_id in rooms_with_models}
    connection.send_result(
        msg["id"], {"rooms": result, "default_ceiling": default_ceiling if isinstance(default_ceiling, int) else 3}
    )


# ---------------------------------------------------------------------------
# Reset thermal model (per room)
# ---------------------------------------------------------------------------


@websocket_api.websocket_command(
    {
        vol.Required("type"): "thermalaccountant/thermal/reset",
        vol.Required("area_id"): str,
    }
)
@websocket_api.async_response
async def websocket_thermal_reset(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict,
) -> None:
    """Reset thermal model and history for a single room."""
    store = hass.data[DOMAIN]["store"]
    area_id = msg["area_id"]
    coordinator = _get_coordinator(hass)

    # Clear learned model and residual heat tracking
    if coordinator:
        coordinator.reset_thermal_room(area_id)

    # Clear persisted thermal data
    await store.async_clear_thermal_data_room(area_id)
    await _async_drop_boost_anchors(store, [area_id])

    # Clear history CSV files
    if coordinator and coordinator.history_store:
        await hass.async_add_executor_job(coordinator.history_store.remove_room, area_id)

    connection.send_result(msg["id"], {"success": True})


# ---------------------------------------------------------------------------
# Reset thermal model (all rooms)
# ---------------------------------------------------------------------------


@websocket_api.websocket_command({vol.Required("type"): "thermalaccountant/thermal/reset_all"})
@websocket_api.async_response
async def websocket_thermal_reset_all(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict,
) -> None:
    """Reset thermal model and history for all rooms."""
    store = hass.data[DOMAIN]["store"]
    coordinator = _get_coordinator(hass)

    # Clear all learned models — replace entire manager for clean state
    room_ids: list[str] = []
    if coordinator:
        room_ids = coordinator.reset_thermal_all()

    # Clear persisted thermal data
    await store.async_clear_all_thermal_data()
    await _async_drop_boost_anchors(store)

    # Clear history CSV files for all rooms, also those without a model (outdoor areas)
    if coordinator and coordinator.history_store:
        for area_id in sorted(set(room_ids) | set(store.get_rooms())):
            await hass.async_add_executor_job(coordinator.history_store.remove_room, area_id)

    connection.send_result(msg["id"], {"success": True})


# ---------------------------------------------------------------------------
# Reset learned offsets (one instrument)
# ---------------------------------------------------------------------------


@websocket_api.websocket_command(
    {
        vol.Required("type"): "thermalaccountant/offsets/reset",
        vol.Required("entity_id"): str,
    }
)
@websocket_api.async_response
async def websocket_offsets_reset(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict,
) -> None:
    """Drop one instrument's learned calibration and head offsets, and persist the pruning.

    The panel wires it to the offset box: emptying the box discards the learned
    correction together with the manual one, so a dead or replaced instrument
    starts from zero instead of carrying a stale EMA.
    """
    coordinator = _get_coordinator(hass)
    if coordinator is None:
        connection.send_error(msg["id"], "no_coordinator", "Coordinator not ready")
        return

    store = hass.data[DOMAIN]["store"]
    changes = coordinator.reset_learned_offsets(msg["entity_id"])
    await store.async_save_settings(changes)
    connection.send_result(msg["id"], {"success": True})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "thermalaccountant/model/boost_learning",
        vol.Required("area_id"): str,
    }
)
@websocket_api.async_response
async def websocket_boost_learning(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict,
) -> None:
    """Boost EKF covariance for a room to accelerate re-learning."""
    store = hass.data[DOMAIN]["store"]
    coordinator = _get_coordinator(hass)
    area_id = msg["area_id"]

    if not coordinator:
        connection.send_error(msg["id"], "no_coordinator", "Coordinator not ready")
        return

    n_obs = coordinator.boost_learning(area_id)
    if n_obs is None:
        connection.send_error(msg["id"], "no_model", "Room has no learned model yet")
        return

    # The frontend counts the fade from this anchor
    settings = store.get_settings()
    boost_applied = dict(settings.get("boost_applied_at", {}))
    boost_applied[area_id] = n_obs
    await store.async_save_settings({"boost_applied_at": boost_applied})

    connection.send_result(msg["id"], {"success": True, "n_observations": n_obs})


# ---------------------------------------------------------------------------
# Physical house map
# ---------------------------------------------------------------------------


def _known_ha_areas(hass: HomeAssistant) -> set[str] | None:
    """Area ids in the HA area registry, or None when it is unavailable."""
    try:
        areas = ar.async_get(hass).async_list_areas()
    except (KeyError, AttributeError, TypeError):
        return None
    if not isinstance(areas, (list, tuple, set)):
        return None
    return {area.id for area in areas if isinstance(getattr(area, "id", None), str)}


def _known_ha_floors(hass: HomeAssistant) -> set[str] | None:
    """Floor ids in the HA floor registry, or None when it is unavailable."""
    try:
        floors = fr.async_get(hass).async_list_floors()
    except (KeyError, AttributeError, TypeError):
        return None
    if not isinstance(floors, (list, tuple, set)):
        return None
    return {floor.floor_id for floor in floors if isinstance(getattr(floor, "floor_id", None), str)}


def _known_entity_ids(hass: HomeAssistant) -> set[str] | None:
    """Entity ids known to HA, or None when no registry/state machine is available."""
    try:
        entities = er.async_get(hass).entities
    except (KeyError, AttributeError, TypeError):
        entities = None
    if isinstance(entities, Mapping):
        return {entity_id for entity_id in entities if isinstance(entity_id, str)}
    try:
        entity_ids = hass.states.async_entity_ids()
    except (KeyError, AttributeError, TypeError):
        return None
    if not isinstance(entity_ids, (list, tuple, set)):
        return None
    return {entity_id for entity_id in entity_ids if isinstance(entity_id, str)}


def _map_orphans(hass: HomeAssistant, store, data: dict) -> dict:
    """List map entries whose bound HA object disappeared.

    Missing entries stay in the map so a recreated area/entity picks them up
    again; the editor just marks them.  When a registry is unavailable the
    corresponding check is skipped rather than declaring every row orphaned.
    """
    known_areas = _known_ha_areas(hass)
    known_floors = _known_ha_floors(hass)
    known_entities = _known_entity_ids(hass)
    zones = store.get_zones()
    orphan_areas: list[dict] = []
    orphan_floors: list[dict] = []
    orphan_placements: list[dict] = []
    orphan_sensors: list[dict] = []

    for floor in data["floors"]:
        floor_id = floor["id"]
        ha_floor_id = floor.get("ha_floor_id")
        if ha_floor_id and known_floors is not None and ha_floor_id not in known_floors:
            orphan_floors.append({"floor_id": floor_id, "ha_floor_id": ha_floor_id})
        for area in floor["areas"]:
            area_id = area["area_id"]
            if area_id in zones:
                continue
            if known_areas is not None and area_id not in known_areas:
                orphan_areas.append({"floor_id": floor_id, "area_id": area_id, "name": area["name"]})
        for placement in floor["placements"]:
            if placement["kind"] != "entity":
                continue
            entity_id = placement["entity_id"]
            if known_entities is not None and entity_id not in known_entities:
                orphan_placements.append({"floor_id": floor_id, "id": placement["id"], "entity_id": entity_id})
        for edge in floor["edges"]:
            sensor = edge.get("sensor_entity")
            if sensor and known_entities is not None and sensor not in known_entities:
                orphan_sensors.append({"kind": "edge", "floor_id": floor_id, "id": edge["id"], "entity_id": sensor})
    for link in data["links"]:
        sensor = link.get("sensor_entity")
        if sensor and known_entities is not None and sensor not in known_entities:
            orphan_sensors.append({"kind": "link", "id": link["id"], "entity_id": sensor})

    return {
        "areas": orphan_areas,
        "floors": orphan_floors,
        "placements": orphan_placements,
        "sensors": orphan_sensors,
    }


def _map_response(hass: HomeAssistant, store, data: dict, height_changes: list[dict] | None = None) -> dict:
    coordinator = hass.data.get(DOMAIN, {}).get("coordinator")
    sources = coordinator.heat_sources_snapshot().get("devices", []) if coordinator is not None else []
    from .control.house_map import heat_source_overlay

    payload: dict = {
        "map": data,
        "derived": describe_map(data),
        "orphans": _map_orphans(hass, store, data),
        "heat_sources": heat_source_overlay(data, sources),
    }
    if height_changes is not None:
        payload["height_changes"] = height_changes
    return payload


@websocket_api.websocket_command({vol.Required("type"): "thermalaccountant/map/get"})
@websocket_api.async_response
async def websocket_map_get(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict,
) -> None:
    """Return the house map with derived geometry and orphan flags."""
    store = hass.data[DOMAIN]["store"]
    data = store.get_map()
    connection.send_result(msg["id"], _map_response(hass, store, data))


@websocket_api.websocket_command(
    {
        vol.Required("type"): "thermalaccountant/map/save",
        vol.Required("expected_revision"): vol.All(int, vol.Range(min=0)),
        vol.Required("map"): dict,
    }
)
@websocket_api.async_response
async def websocket_map_save(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict,
) -> None:
    """Save the whole house map against an expected revision."""
    store = hass.data[DOMAIN]["store"]
    try:
        synced, room_updates = sync_map_room_boundaries(msg["map"], store.get_rooms())
        saved, changed = await store.async_save_map(synced, msg["expected_revision"])
        for area_id, boundaries in room_updates.items():
            await store.async_update_room(area_id, {"interior_boundaries": boundaries})
    except RevisionConflict as err:
        connection.send_error(msg["id"], "revision_conflict", str(err))
        return
    except HouseMapError as err:
        connection.send_error(msg["id"], "invalid_map", str(err))
        return
    coordinator = _get_coordinator(hass)
    if coordinator is not None:
        coordinator.ensure_manual_action_fan_entities()
    connection.send_result(msg["id"], _map_response(hass, store, saved, changed))


@websocket_api.websocket_command(
    {
        vol.Required("type"): "thermalaccountant/map/mode_preview",
        vol.Required("tile"): vol.In(TILE_PRESETS),
        vol.Optional("map"): dict,
    }
)
@websocket_api.async_response
async def websocket_map_mode_preview(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict,
) -> None:
    """Preview a tile-preset switch, including height rounding, without saving."""
    store = hass.data[DOMAIN]["store"]
    candidate = msg.get("map")
    source = candidate if candidate is not None else store.get_map()
    try:
        from_tile = validate_map(source)["tile"]
        converted, changed = store.preview_map_tile(msg["tile"], source)
    except HouseMapError as err:
        connection.send_error(msg["id"], "invalid_map", str(err))
        return
    payload = _map_response(hass, store, converted, changed)
    payload["from_tile"] = from_tile
    payload["tile"] = msg["tile"]
    payload["unit_mode"] = unit_mode(msg["tile"])
    connection.send_result(msg["id"], payload)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "thermalaccountant/map/mode_switch",
        vol.Required("tile"): vol.In(TILE_PRESETS),
        vol.Required("expected_revision"): vol.All(int, vol.Range(min=0)),
    }
)
@websocket_api.async_response
async def websocket_map_mode_switch(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict,
) -> None:
    """Switch the stored map's tile preset and convert heights on the backend."""
    store = hass.data[DOMAIN]["store"]
    try:
        saved, changed = await store.async_switch_map_tile(msg["tile"], msg["expected_revision"])
    except RevisionConflict as err:
        connection.send_error(msg["id"], "revision_conflict", str(err))
        return
    except HouseMapError as err:
        connection.send_error(msg["id"], "invalid_map", str(err))
        return
    payload = _map_response(hass, store, saved, changed)
    payload["tile"] = msg["tile"]
    payload["unit_mode"] = unit_mode(msg["tile"])
    connection.send_result(msg["id"], payload)


# ---------------------------------------------------------------------------
# Diagnostics
# ---------------------------------------------------------------------------


@websocket_api.websocket_command({vol.Required("type"): "thermalaccountant/opportunities/list"})
@websocket_api.async_response
async def websocket_opportunities_list(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict,
) -> None:
    """Scan supported measures and return proposed, implemented and dismissed items."""
    coordinator = _get_coordinator(hass)
    manager = getattr(coordinator, "_opportunities", None) if coordinator else None
    if manager is None:
        connection.send_error(msg["id"], "not_ready", "Coordinator is not ready")
        return
    store = hass.data[DOMAIN]["store"]
    now = time.time()
    manager.scan(
        store.get_rooms(),
        store.get_map(),
        now,
        live_states=coordinator.rooms if coordinator else None,
        forecast=coordinator._weather_manager.forecast if coordinator else None,
        outdoor_temp=coordinator.outdoor_temp_effective if coordinator else None,
    )
    if manager.dirty:
        await store.async_save_settings({"opportunities": manager.to_dict()})
        manager.dirty = False
    connection.send_result(msg["id"], manager.snapshot(now))


@websocket_api.websocket_command(
    {
        vol.Required("type"): "thermalaccountant/opportunities/implement",
        vol.Required("item_id"): str,
        vol.Optional("details"): dict,
    }
)
@websocket_api.async_response
async def websocket_opportunities_implement(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict,
) -> None:
    """Mark a proposal implemented and start tracking its savings."""
    coordinator = _get_coordinator(hass)
    manager = getattr(coordinator, "_opportunities", None) if coordinator else None
    if manager is None:
        connection.send_error(msg["id"], "not_ready", "Coordinator is not ready")
        return
    item = manager.implement(msg["item_id"], time.time(), msg.get("details"))
    if item is None:
        connection.send_error(msg["id"], "not_found", "Proposal not found")
        return
    store = hass.data[DOMAIN]["store"]
    await store.async_save_settings({"opportunities": manager.to_dict()})
    manager.dirty = False
    connection.send_result(msg["id"], manager.snapshot(time.time()))


@websocket_api.websocket_command(
    {
        vol.Required("type"): "thermalaccountant/opportunities/dismiss",
        vol.Required("item_id"): str,
    }
)
@websocket_api.async_response
async def websocket_opportunities_dismiss(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict,
) -> None:
    """Hide a proposal without claiming savings."""
    coordinator = _get_coordinator(hass)
    manager = getattr(coordinator, "_opportunities", None) if coordinator else None
    if manager is None:
        connection.send_error(msg["id"], "not_ready", "Coordinator is not ready")
        return
    item = manager.dismiss(msg["item_id"], time.time())
    if item is None:
        connection.send_error(msg["id"], "not_allowed", "Proposal cannot be dismissed")
        return
    store = hass.data[DOMAIN]["store"]
    await store.async_save_settings({"opportunities": manager.to_dict()})
    manager.dirty = False
    connection.send_result(msg["id"], manager.snapshot(time.time()))


@websocket_api.websocket_command(
    {
        vol.Required("type"): "thermalaccountant/opportunities/restore",
        vol.Required("item_id"): str,
    }
)
@websocket_api.async_response
async def websocket_opportunities_restore(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict,
) -> None:
    """Return a dismissed proposal to the active list."""
    coordinator = _get_coordinator(hass)
    manager = getattr(coordinator, "_opportunities", None) if coordinator else None
    if manager is None:
        connection.send_error(msg["id"], "not_ready", "Coordinator is not ready")
        return
    item = manager.restore(msg["item_id"], time.time())
    if item is None:
        connection.send_error(msg["id"], "not_found", "Dismissed proposal not found")
        return
    store = hass.data[DOMAIN]["store"]
    await store.async_save_settings({"opportunities": manager.to_dict()})
    manager.dirty = False
    connection.send_result(msg["id"], manager.snapshot(time.time()))


@websocket_api.websocket_command({vol.Required("type"): "thermalaccountant/diagnostics/get"})
@websocket_api.async_response
async def websocket_get_diagnostics(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict,
) -> None:
    """Return full integration diagnostics via WebSocket."""
    from .diagnostics import async_get_config_entry_diagnostics

    entries = hass.config_entries.async_entries(DOMAIN)
    if not entries:
        connection.send_error(msg["id"], "not_found", "No config entry found")
        return
    result = await async_get_config_entry_diagnostics(hass, entries[0])
    connection.send_result(msg["id"], result)


# ---------------------------------------------------------------------------
# Clear cover user override
# ---------------------------------------------------------------------------


@websocket_api.websocket_command(
    {
        vol.Required("type"): "thermalaccountant/covers/clear_override",
        vol.Required("area_id"): str,
    }
)
@websocket_api.async_response
async def websocket_covers_clear_override(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict,
) -> None:
    """Clear a user cover override so automatic cover control resumes."""
    store = hass.data[DOMAIN]["store"]
    area_id = msg["area_id"]
    if store.get_room(area_id) is None:
        connection.send_error(msg["id"], "not_found", f"Room '{area_id}' not found")
        return

    coordinator = _get_coordinator(hass)
    if coordinator:
        coordinator.clear_cover_override(area_id)
        await coordinator.async_request_refresh()

    connection.send_result(msg["id"], {"success": True})


# ---------------------------------------------------------------------------
# Registration
# ---------------------------------------------------------------------------


@websocket_api.websocket_command({vol.Required("type"): "thermalaccountant/electrical_estimates"})
@websocket_api.async_response
async def websocket_electrical_estimates(hass: HomeAssistant, connection, msg) -> None:
    """List current heat-pump electrical estimates for an accounting consumer."""
    provider = hass.data.get(DOMAIN, {}).get("electrical_estimator")
    if provider is None:
        connection.send_error(msg["id"], "not_ready", "Electrical estimator is not ready")
        return
    connection.send_result(
        msg["id"],
        {
            "contract_version": provider.contract_version,
            "model_version": provider.calibration_schema["model_version"],
            "calibration_schema": provider.calibration_schema["parameters"],
            "sources": provider.estimate_sources(),
        },
    )


@websocket_api.websocket_command({vol.Required("type"): "thermalaccountant/heat_sources/get"})
@websocket_api.async_response
async def websocket_heat_sources_get(hass: HomeAssistant, connection, msg) -> None:
    coordinator = _get_coordinator(hass)
    if coordinator is None:
        connection.send_error(msg["id"], "not_ready", "Coordinator is not ready")
        return
    connection.send_result(msg["id"], coordinator.heat_sources_snapshot())


@websocket_api.websocket_command(
    {
        vol.Required("type"): "thermalaccountant/config_sync/set",
        vol.Required("enabled"): bool,
    }
)
@websocket_api.async_response
async def websocket_config_sync_set(hass: HomeAssistant, connection, msg) -> None:
    coordinator = _get_coordinator(hass)
    if coordinator is None:
        connection.send_error(msg["id"], "not_ready", "Coordinator is not ready")
        return
    result = await coordinator._config_sync.async_set_enabled(bool(msg["enabled"]))
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "thermalaccountant/config_sync/resolve",
        vol.Required("block_id"): str,
        vol.Required("value"): vol.Any(dict, None),
    }
)
@websocket_api.async_response
async def websocket_config_sync_resolve(hass: HomeAssistant, connection, msg) -> None:
    coordinator = _get_coordinator(hass)
    if coordinator is None:
        connection.send_error(msg["id"], "not_ready", "Coordinator is not ready")
        return
    sync = coordinator._config_sync
    try:
        sync.store.resolve(msg["block_id"], msg["value"])
    except ValueError as err:
        connection.send_error(msg["id"], "no_conflict", str(err))
        return
    await sync.async_flush()
    if sync.enabled:
        await sync.async_exchange()
        await sync.async_apply_remote_to_settings()
    connection.send_result(msg["id"], sync.snapshot())


# ---------------------------------------------------------------------------
# Envelope surveys and calibration prompts
# ---------------------------------------------------------------------------


def _survey_manager(hass: HomeAssistant):
    coordinator = _get_coordinator(hass)
    return getattr(coordinator, "_surveys", None) if coordinator is not None else None


def _survey_context(hass: HomeAssistant) -> dict:
    coordinator = _get_coordinator(hass)
    if coordinator is not None:
        return coordinator.survey_context()
    return {
        "now": time.time(),
        "room_temperatures": {},
        "outdoor_temperature": None,
        "wind_ms": None,
        "cloud_pct": None,
        "precipitating": False,
        "sun_elevation_deg": None,
        "sun_azimuth_deg": None,
    }


def _survey_room_ua(hass: HomeAssistant, store) -> dict[str, float]:
    coordinator = _get_coordinator(hass)
    if coordinator is None:
        return {}
    try:
        return coordinator.survey_room_ua(store)
    except Exception:  # noqa: BLE001
        return {}


def _survey_summary(survey: dict) -> dict:
    """Survey without the repeated pass payload, enough to list and review it."""
    passes = [p for p in survey.get("passes") or [] if isinstance(p, dict)]
    active = next((p for p in reversed(passes) if p.get("completed_at") is None), None)
    return {
        **{
            key: survey.get(key)
            for key in (
                "id",
                "element_id",
                "room_id",
                "room_name",
                "status",
                "origin",
                "taped",
                "element",
                "plan",
                "created_at",
                "updated_at",
                "completed_at",
                "result",
                "applied_at",
                "applied_r",
            )
        },
        "pass_kinds": [p.get("kind") for p in passes],
        "active_pass_kind": active.get("kind") if active else None,
        "measured_points": len((active or {}).get("entries") or {}) if active else 0,
    }


def _survey_overview(hass: HomeAssistant, now: float) -> dict:
    store = hass.data[DOMAIN]["store"]
    manager = _survey_manager(hass)
    elements = survey_elements(store.get_map())
    context = _survey_context(hass)
    if manager is None:
        return {
            "elements": elements,
            "surveys": [],
            "subscription": {},
            "pending": None,
            "snooze": None,
            "live_opportunities": [],
            "profiles": {},
            "context": context,
            "now": now,
        }
    surveys = manager.surveys()
    room_ua = _survey_room_ua(hass, store)
    profiles: dict[str, dict] = {}
    for room_id in sorted({str(e["room_id"]) for e in elements}):
        profiles[room_id] = room_shares(
            room_id,
            elements,
            surveys,
            room_ua_wk=room_ua.get(room_id),
        )
    return {
        "elements": elements,
        "surveys": [_survey_summary(s) for s in surveys],
        "subscription": manager.subscription,
        "pending": manager.pending,
        "snooze": manager.snooze,
        "live_opportunities": manager.live_opportunities(elements, context, now),
        "profiles": profiles,
        "context": context,
        "now": now,
    }


async def _save_surveys(store, manager) -> None:
    await store.async_save_settings({"surveys": manager.to_dict()})
    manager.dirty = False


@websocket_api.websocket_command({vol.Required("type"): "thermalaccountant/surveys/overview"})
@websocket_api.async_response
async def websocket_surveys_overview(hass: HomeAssistant, connection: ActiveConnection, msg: dict) -> None:
    connection.send_result(msg["id"], _survey_overview(hass, time.time()))


@websocket_api.websocket_command(
    {
        vol.Required("type"): "thermalaccountant/surveys/start",
        vol.Required("element_id"): str,
        vol.Optional("taped", default=False): bool,
    }
)
@websocket_api.async_response
async def websocket_surveys_start(hass: HomeAssistant, connection: ActiveConnection, msg: dict) -> None:
    store = hass.data[DOMAIN]["store"]
    manager = _survey_manager(hass)
    if manager is None:
        connection.send_error(msg["id"], "not_ready", "Coordinator is not ready")
        return
    elements = survey_elements(store.get_map())
    element = next((e for e in elements if e["id"] == msg["element_id"]), None)
    if element is None:
        connection.send_error(msg["id"], "not_found", "Exterior element not found on the map")
        return
    survey = manager.start_survey(element, time.time(), taped=msg.get("taped", False))
    await _save_surveys(store, manager)
    connection.send_result(msg["id"], {"survey": survey, "context": _survey_context(hass)})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "thermalaccountant/surveys/followup",
        vol.Required("survey_id"): str,
    }
)
@websocket_api.async_response
async def websocket_surveys_followup(hass: HomeAssistant, connection: ActiveConnection, msg: dict) -> None:
    store = hass.data[DOMAIN]["store"]
    manager = _survey_manager(hass)
    if manager is None:
        connection.send_error(msg["id"], "not_ready", "Coordinator is not ready")
        return
    try:
        survey = manager.start_followup(msg["survey_id"], time.time())
    except ValueError as err:
        connection.send_error(msg["id"], "not_allowed", str(err))
        return
    await _save_surveys(store, manager)
    connection.send_result(msg["id"], {"survey": survey, "context": _survey_context(hass)})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "thermalaccountant/surveys/measure",
        vol.Required("survey_id"): str,
        vol.Required("point_id"): str,
        vol.Required("side"): vol.In(["inside", "outside"]),
        vol.Required("surface_c"): vol.Coerce(float),
        vol.Required("air_c"): vol.Coerce(float),
        vol.Required("other_air_c"): vol.Coerce(float),
    }
)
@websocket_api.async_response
async def websocket_surveys_measure(hass: HomeAssistant, connection: ActiveConnection, msg: dict) -> None:
    store = hass.data[DOMAIN]["store"]
    manager = _survey_manager(hass)
    if manager is None:
        connection.send_error(msg["id"], "not_ready", "Coordinator is not ready")
        return
    survey = manager.survey(msg["survey_id"])
    if survey is None:
        connection.send_error(msg["id"], "not_found", "Survey not found")
        return
    elements = survey_elements(store.get_map())
    element = next((e for e in elements if e["id"] == survey.get("element_id")), survey.get("element"))
    try:
        survey = manager.measure(
            msg["survey_id"],
            msg["point_id"],
            msg["side"],
            surface_c=msg["surface_c"],
            air_c=msg["air_c"],
            other_air_c=msg["other_air_c"],
            element=element,
            context=_survey_context(hass),
            now=time.time(),
        )
    except ValueError as err:
        connection.send_error(msg["id"], "invalid_request", str(err))
        return
    await _save_surveys(store, manager)
    connection.send_result(msg["id"], {"survey": survey})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "thermalaccountant/surveys/taped",
        vol.Required("survey_id"): str,
        vol.Required("taped"): bool,
    }
)
@websocket_api.async_response
async def websocket_surveys_taped(hass: HomeAssistant, connection: ActiveConnection, msg: dict) -> None:
    store = hass.data[DOMAIN]["store"]
    manager = _survey_manager(hass)
    if manager is None:
        connection.send_error(msg["id"], "not_ready", "Coordinator is not ready")
        return
    try:
        survey = manager.set_taped(msg["survey_id"], msg["taped"], time.time())
    except ValueError as err:
        connection.send_error(msg["id"], "not_allowed", str(err))
        return
    await _save_surveys(store, manager)
    connection.send_result(msg["id"], {"survey": survey})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "thermalaccountant/surveys/complete",
        vol.Required("survey_id"): str,
    }
)
@websocket_api.async_response
async def websocket_surveys_complete(hass: HomeAssistant, connection: ActiveConnection, msg: dict) -> None:
    store = hass.data[DOMAIN]["store"]
    manager = _survey_manager(hass)
    if manager is None:
        connection.send_error(msg["id"], "not_ready", "Coordinator is not ready")
        return
    now = time.time()
    try:
        survey = manager.complete(msg["survey_id"], now)
    except ValueError as err:
        connection.send_error(msg["id"], "invalid_request", str(err))
        return
    elements = survey_elements(store.get_map())
    completion = manager.completion_info(survey, elements, now)
    await _save_surveys(store, manager)
    connection.send_result(
        msg["id"],
        {
            "survey": survey,
            "completion": completion,
            "subscription": manager.subscription,
            "context": _survey_context(hass),
        },
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "thermalaccountant/surveys/apply",
        vol.Required("survey_id"): str,
    }
)
@websocket_api.async_response
async def websocket_surveys_apply(hass: HomeAssistant, connection: ActiveConnection, msg: dict) -> None:
    store = hass.data[DOMAIN]["store"]
    manager = _survey_manager(hass)
    if manager is None:
        connection.send_error(msg["id"], "not_ready", "Coordinator is not ready")
        return
    survey = manager.survey(msg["survey_id"])
    if survey is None:
        connection.send_error(msg["id"], "not_found", "Survey not found")
        return
    result = survey.get("result") or {}
    headline = result.get("headline") if isinstance(result, dict) else None
    r_value = headline.get("r") if isinstance(headline, dict) else None
    if not isinstance(r_value, (int, float)):
        connection.send_error(msg["id"], "not_allowed", "No usable R estimate to apply")
        return
    map_data = store.get_map()
    element = survey.get("element") or {}
    changed = apply_survey_r(
        map_data,
        element_id=str(survey.get("element_id") or ""),
        edge_ids=list(element.get("edge_ids") or []),
        r_value=float(r_value),
    )
    if not changed:
        connection.send_error(msg["id"], "not_found", "The mapped element no longer exists")
        return
    try:
        await store.async_save_map(map_data, int(map_data.get("revision") or 0))
    except (HouseMapError, RevisionConflict) as err:
        connection.send_error(msg["id"], "map_save_failed", str(err))
        return
    survey = manager.mark_applied(msg["survey_id"], float(r_value), time.time())
    await _save_surveys(store, manager)
    connection.send_result(
        msg["id"],
        {
            "survey": _survey_summary(survey),
            "applied_r": round(float(r_value), 3),
            "overview": _survey_overview(hass, time.time()),
        },
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "thermalaccountant/surveys/subscription",
        vol.Required("action"): vol.In(["enable", "confirm", "disable", "decline", "hours"]),
        vol.Optional("start"): str,
        vol.Optional("end"): str,
    }
)
@websocket_api.async_response
async def websocket_surveys_subscription(hass: HomeAssistant, connection: ActiveConnection, msg: dict) -> None:
    store = hass.data[DOMAIN]["store"]
    manager = _survey_manager(hass)
    if manager is None:
        connection.send_error(msg["id"], "not_ready", "Coordinator is not ready")
        return
    action = msg["action"]
    pending = manager.pending
    try:
        if action in ("enable", "confirm"):
            manager.enable_subscription(msg.get("start"), msg.get("end"), time.time())
        elif action in ("disable", "decline"):
            manager.disable_subscription(declined=True)
        else:
            if msg.get("start") is None or msg.get("end") is None:
                raise ValueError("bad_hours")
            manager.set_hours(msg["start"], msg["end"])
    except ValueError as err:
        connection.send_error(msg["id"], "invalid_request", str(err))
        return
    if pending and pending.get("id"):
        dismiss_survey_prompt(hass, str(pending["id"]))
        coordinator = _get_coordinator(hass)
        if coordinator is not None and hasattr(coordinator, "_deliveries"):
            coordinator._deliveries.cancel(f"survey_prompt:{pending['id']}")
            await store.async_save_settings(
                {"surveys": manager.to_dict(), "deliveries": coordinator._deliveries.to_dict()}
            )
            manager.dirty = False
            coordinator._deliveries.dirty = False
        else:
            await _save_surveys(store, manager)
    else:
        await _save_surveys(store, manager)
    connection.send_result(msg["id"], {"overview": _survey_overview(hass, time.time())})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "thermalaccountant/surveys/prompt",
        vol.Required("action"): vol.In(["start", "later", "no"]),
        vol.Required("prompt_id"): str,
        vol.Optional("taped", default=False): bool,
    }
)
@websocket_api.async_response
async def websocket_surveys_prompt(hass: HomeAssistant, connection: ActiveConnection, msg: dict) -> None:
    store = hass.data[DOMAIN]["store"]
    manager = _survey_manager(hass)
    if manager is None:
        connection.send_error(msg["id"], "not_ready", "Coordinator is not ready")
        return
    elements = survey_elements(store.get_map())
    try:
        outcome = manager.respond_prompt(
            msg["prompt_id"],
            msg["action"],
            elements,
            time.time(),
            taped=msg.get("taped", False),
        )
    except ValueError as err:
        connection.send_error(msg["id"], "invalid_request", str(err))
        return
    dismiss_survey_prompt(hass, msg["prompt_id"])
    coordinator = _get_coordinator(hass)
    if coordinator is not None and hasattr(coordinator, "_deliveries"):
        coordinator._deliveries.cancel(f"survey_prompt:{msg['prompt_id']}")
        await store.async_save_settings({"surveys": manager.to_dict(), "deliveries": coordinator._deliveries.to_dict()})
        manager.dirty = False
        coordinator._deliveries.dirty = False
    else:
        await _save_surveys(store, manager)
    payload: dict = {"overview": _survey_overview(hass, time.time())}
    if outcome.get("survey") is not None:
        payload["survey"] = outcome["survey"]
        payload["context"] = _survey_context(hass)
    connection.send_result(msg["id"], payload)


# ---------------------------------------------------------------------------
# Manual action prompts (windows, doorway fans)
# ---------------------------------------------------------------------------


def _manual_action_manager(hass: HomeAssistant) -> ManualActionManager | None:
    coordinator = _get_coordinator(hass)
    manager = getattr(coordinator, "_manual_actions", None) if coordinator is not None else None
    return manager if isinstance(manager, ManualActionManager) else None


@websocket_api.websocket_command({vol.Required("type"): "thermalaccountant/manual_actions/overview"})
@websocket_api.async_response
async def websocket_manual_actions_overview(hass: HomeAssistant, connection: ActiveConnection, msg: dict) -> None:
    manager = _manual_action_manager(hass)
    if manager is None:
        connection.send_error(msg["id"], "not_ready", "Coordinator is not ready")
        return
    connection.send_result(msg["id"], manager.overview(time.time()))


@websocket_api.websocket_command(
    {
        vol.Required("type"): "thermalaccountant/manual_actions/respond",
        vol.Required("prompt_id"): str,
        vol.Required("action"): vol.In(["done", "dismiss"]),
    }
)
@websocket_api.async_response
async def websocket_manual_actions_respond(hass: HomeAssistant, connection: ActiveConnection, msg: dict) -> None:
    coordinator = _get_coordinator(hass)
    if coordinator is None or _manual_action_manager(hass) is None:
        connection.send_error(msg["id"], "not_ready", "Coordinator is not ready")
        return
    try:
        result = await coordinator.async_respond_manual_action(msg["prompt_id"], msg["action"])
    except ValueError as err:
        connection.send_error(msg["id"], "invalid_request", str(err))
        return
    dismiss_manual_action_prompt(hass, msg["prompt_id"])
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "thermalaccountant/manual_actions/finish",
        vol.Required("session_id"): str,
    }
)
@websocket_api.async_response
async def websocket_manual_actions_finish(hass: HomeAssistant, connection: ActiveConnection, msg: dict) -> None:
    coordinator = _get_coordinator(hass)
    if coordinator is None or _manual_action_manager(hass) is None:
        connection.send_error(msg["id"], "not_ready", "Coordinator is not ready")
        return
    try:
        result = await coordinator.async_finish_manual_action(msg["session_id"])
    except ValueError as err:
        connection.send_error(msg["id"], "invalid_request", str(err))
        return
    connection.send_result(msg["id"], result)


@callback
def async_register_websocket_commands(hass: HomeAssistant) -> None:
    """Register all ThermalAccountant WebSocket commands."""
    websocket_api.async_register_command(hass, websocket_list_rooms)
    websocket_api.async_register_command(hass, websocket_electrical_estimates)
    websocket_api.async_register_command(hass, websocket_heat_sources_get)
    websocket_api.async_register_command(hass, websocket_config_sync_set)
    websocket_api.async_register_command(hass, websocket_config_sync_resolve)
    websocket_api.async_register_command(hass, websocket_save_room)
    websocket_api.async_register_command(hass, websocket_delete_room)
    websocket_api.async_register_command(hass, websocket_list_zones)
    websocket_api.async_register_command(hass, websocket_save_zone)
    websocket_api.async_register_command(hass, websocket_delete_zone)
    websocket_api.async_register_command(hass, websocket_override_set)
    websocket_api.async_register_command(hass, websocket_override_clear)
    websocket_api.async_register_command(hass, websocket_get_settings)
    websocket_api.async_register_command(hass, websocket_save_settings)
    websocket_api.async_register_command(hass, websocket_check_forecast_sources)
    websocket_api.async_register_command(hass, websocket_tou_preview)
    websocket_api.async_register_command(hass, websocket_get_analytics)
    websocket_api.async_register_command(hass, websocket_get_activity)
    websocket_api.async_register_command(hass, websocket_thermal_reset)
    websocket_api.async_register_command(hass, websocket_model_ladder)
    websocket_api.async_register_command(hass, websocket_thermal_reset_all)
    websocket_api.async_register_command(hass, websocket_boost_learning)
    websocket_api.async_register_command(hass, websocket_offsets_reset)
    websocket_api.async_register_command(hass, websocket_get_diagnostics)
    websocket_api.async_register_command(hass, websocket_opportunities_list)
    websocket_api.async_register_command(hass, websocket_opportunities_implement)
    websocket_api.async_register_command(hass, websocket_opportunities_dismiss)
    websocket_api.async_register_command(hass, websocket_opportunities_restore)
    websocket_api.async_register_command(hass, websocket_surveys_overview)
    websocket_api.async_register_command(hass, websocket_surveys_start)
    websocket_api.async_register_command(hass, websocket_surveys_followup)
    websocket_api.async_register_command(hass, websocket_surveys_measure)
    websocket_api.async_register_command(hass, websocket_surveys_taped)
    websocket_api.async_register_command(hass, websocket_surveys_complete)
    websocket_api.async_register_command(hass, websocket_surveys_apply)
    websocket_api.async_register_command(hass, websocket_surveys_subscription)
    websocket_api.async_register_command(hass, websocket_surveys_prompt)
    websocket_api.async_register_command(hass, websocket_manual_actions_overview)
    websocket_api.async_register_command(hass, websocket_manual_actions_respond)
    websocket_api.async_register_command(hass, websocket_manual_actions_finish)
    websocket_api.async_register_command(hass, websocket_covers_clear_override)
    websocket_api.async_register_command(hass, websocket_map_get)
    websocket_api.async_register_command(hass, websocket_map_save)
    websocket_api.async_register_command(hass, websocket_map_mode_preview)
    websocket_api.async_register_command(hass, websocket_map_mode_switch)
