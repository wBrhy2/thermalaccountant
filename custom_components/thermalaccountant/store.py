"""Room persistence layer for ThermalAccountant."""

from __future__ import annotations

import copy
import logging

from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store

from .const import (
    CLIMATE_CONTROL_MODES,
    CLIMATE_MODE_OFF,
    CLIMATE_PARK_MODES,
    COMPRESSOR_GROUP_SPEC_KEYS,
    CONTROL_MODE_RHC,
    DEFAULT_CO2_THRESHOLD,
    DEFAULT_COMFORT_COOL,
    DEFAULT_COMFORT_HEAT,
    DEFAULT_COVERS_OUTDOOR_MIN_TEMP,
    DEFAULT_ECO_COOL,
    DEFAULT_ECO_HEAT,
    DEFAULT_HEAT_SOURCE_AC_MIN_OUTDOOR,
    DEFAULT_HEAT_SOURCE_OUTDOOR_THRESHOLD,
    DEFAULT_HEAT_SOURCE_PRIMARY_DELTA,
    DEFAULT_OCCUPANCY_ECO_DELAY_MINUTES,
    DOMAIN,
    LEGACY_CONTROL_MODE_MPC,
)
from .control.house_map import (
    HouseMapError,
    apply_map_save,
    convert_tile_preset,
    empty_map,
    validate_map,
)
from .utils.device_utils import (
    devices_to_legacy,
    ensure_room_has_devices,
    get_ac_eids,
    get_room_heating_system_type,
    legacy_to_devices,
    migrate_heat_pump_devices,
)
from .utils.sensor_group_utils import SENSOR_GROUP_KINDS

_LOGGER = logging.getLogger(__name__)

STORAGE_VERSION = 1
STORAGE_KEY = DOMAIN


def _park_mode_bookkeeping(existing: dict, changes: dict) -> None:
    """Track the control mode to return to when a parked climate_mode is picked.

    A parked mode (fan_only/dry/device_auto/off) remembers the control mode
    before it in ``climate_mode_return``, so coming back from Off or Fan only
    resumes what the room ran before. Turning the control switch on from an Off
    mode ends the parked mode the same way the entity's turn_on does.
    """
    new_mode = changes.get("climate_mode")
    old_mode = existing.get("climate_mode", "auto")
    if new_mode in CLIMATE_PARK_MODES and old_mode in CLIMATE_CONTROL_MODES:
        changes.setdefault("climate_mode_return", old_mode)
    elif new_mode in CLIMATE_CONTROL_MODES:
        changes["climate_mode_return"] = new_mode
    if (
        changes.get("climate_control_enabled") is True
        and old_mode == CLIMATE_MODE_OFF
        and "climate_mode" not in changes
    ):
        return_mode = existing.get("climate_mode_return")
        changes["climate_mode"] = return_mode if return_mode in CLIMATE_CONTROL_MODES else "auto"


def _migrate_room_temps(room: dict) -> dict:
    """Migrate legacy single comfort/eco temps to split heat/cool fields.

    In a cool_only room the single value is the cooling target.
    """
    cool_only = room.get("climate_mode") == "cool_only"
    if "comfort_heat" not in room:
        room["comfort_heat"] = room.get("comfort_temp", DEFAULT_COMFORT_HEAT)
    if "comfort_cool" not in room:
        room["comfort_cool"] = room.get("comfort_temp", DEFAULT_COMFORT_COOL) if cool_only else DEFAULT_COMFORT_COOL
    if "eco_heat" not in room:
        room["eco_heat"] = room.get("eco_temp", DEFAULT_ECO_HEAT)
    if "eco_cool" not in room:
        room["eco_cool"] = room.get("eco_temp", DEFAULT_ECO_COOL) if cool_only else DEFAULT_ECO_COOL
    return room


def _single_temps_to_cool_side(target: dict, config: dict, climate_mode: str) -> None:
    """A legacy/API caller that sends only comfort_temp/eco_temp to a cool_only room means the cooling target."""
    if climate_mode != "cool_only":
        return
    if "comfort_temp" in config and "comfort_cool" not in config:
        target["comfort_cool"] = config["comfort_temp"]
    if "eco_temp" in config and "eco_cool" not in config:
        target["eco_cool"] = config["eco_temp"]


def _migrate_override_fields(room: dict) -> dict:
    """Migrate legacy single override_temp to split override_heat/override_cool."""
    if "override_temp" not in room:
        return room
    legacy = room.pop("override_temp")
    if legacy is None or room.get("override_heat") is not None or room.get("override_cool") is not None:
        return room
    climate_mode = room.get("climate_mode", "auto")
    legacy = float(legacy)
    if climate_mode == "cool_only":
        room["override_heat"] = None
        room["override_cool"] = legacy
    elif climate_mode == "heat_only":
        room["override_heat"] = legacy
        room["override_cool"] = None
    else:
        room["override_heat"] = legacy
        room["override_cool"] = max(legacy, room.get("comfort_cool", DEFAULT_COMFORT_COOL))
    return room


def _migrate_device_backup_ranking(room: dict) -> None:
    """The "AC reading as last resort" switch is gone: rooms that trusted it rank the unit now.

    A room with the old opt-in flag gets its first AC appended to the ranked
    backups, so the reading it already relied on keeps steering - as a ranked
    source with a head offset, not as a hidden special case.
    """
    allowed = room.pop("device_backup_enabled", None)
    if allowed is not True:
        return
    backups = room.get("backup_temperature_sensors") or []
    acs = get_ac_eids(room.get("devices", [])) or [str(e) for e in room.get("acs", [])]
    first_ac = next((e for e in acs if e and e not in backups and e != room.get("temperature_sensor")), None)
    if first_ac:
        room["backup_temperature_sensors"] = [*backups, first_ac]


def _drop_zone_boundaries(room: dict) -> bool:
    """Remove interior boundaries toward virtual zones (dropped feature).

    Sections on the other side of a boundary are real rooms now; the
    backend assigns and learns the exchange parameters. Returns True when
    anything was removed.
    """
    boundaries = room.get("interior_boundaries")
    if not isinstance(boundaries, list):
        return False
    kept = [b for b in boundaries if not (isinstance(b, dict) and b.get("neighbor_zone_id"))]
    if len(kept) == len(boundaries):
        return False
    room["interior_boundaries"] = kept
    return True


def _migrate_room(room: dict) -> dict:
    """Apply all read-time migrations (safety net)."""
    _drop_zone_boundaries(room)
    _migrate_room_temps(room)
    _migrate_override_fields(room)
    _migrate_device_backup_ranking(room)
    migrate_heat_pump_devices(room.get("devices", []))
    ensure_room_has_devices(room)
    # The comfort-vs-efficiency slider and the pre-heat lead mode are gone:
    # per-room leftovers of both drop silently, preference lives in the price
    # participation switches and the price limits now.
    room.pop("comfort_weight", None)
    room.pop("preheat_lead_mode", None)
    # The store price gate is global-only now (a savings percent): per-room
    # leftovers of the old ratio drop silently.
    room.pop("tou_store_gap", None)
    # "mpc" became "rhc" (receding-horizon control): carry the stand-in priors
    # over to the renamed room keys.
    for legacy, new in (("prior_mpc_enabled", "prior_rhc_enabled"), ("prior_mpc_q_heat", "prior_rhc_q_heat")):
        if legacy in room:
            room.setdefault(new, room.pop(legacy))
    return room


_ORPHAN_SETTINGS_KEYS = (
    "heating_threshold",
    "cooling_threshold",
    "price_entity",
    "comfort_weight",
    "preheat_lead_mode",
)


class ThermalAccountantStore:
    """Manage room configuration storage for ThermalAccountant."""

    def __init__(self, hass: HomeAssistant) -> None:
        """Initialise the store."""
        self._store: Store[dict] = Store(hass, STORAGE_VERSION, STORAGE_KEY)
        self._data: dict[str, dict] = {}
        self._settings: dict = {}
        self._thermal_data: dict = {}
        # Virtual zones (hallways): storage-only nodes for the zone graph, kept
        # beside rooms and explicitly NOT rooms (no sensors, no devices, never
        # controlled).
        self._zones: dict[str, dict] = {}
        # Physical house map: grid layout of areas and connections.  None until
        # the map is first saved; geometry lives here, thermal parameters stay
        # in rooms/zone graph.
        self._map: dict | None = None
        # Raw map that failed validation on load. Kept in the payload so an
        # unrelated save never erases it; only an explicit map save replaces it.
        self._preserved_map: object | None = None
        # Previous valid map, retained as a fallback if the current map fails
        # validation after a future schema or validation change.
        self._map_backup: object | None = None
        # Set by async_load when a legacy price_entity was carried over to the
        # Time-of-Use settings; startup surfaces a one-time notice when set.
        self.migrated_price_source: str = ""

    async def async_load(self) -> None:
        """Load room data from the HA store."""
        stored = await self._store.async_load()
        if stored and "rooms" in stored:
            self._data = stored["rooms"]
        else:
            self._data = {}

        self._settings = stored.get("settings", {}) if stored else {}
        self._thermal_data = stored.get("thermal_data", {}) if stored else {}
        self._zones = stored.get("zones", {}) if stored else {}
        raw_map = copy.deepcopy(stored.get("map")) if stored else None
        raw_backup = copy.deepcopy(stored.get("map_backup")) if stored else None
        self._map = None
        self._preserved_map = None
        self._map_backup = raw_backup
        backup_valid: dict | None = None
        if raw_backup is not None:
            try:
                backup_valid = validate_map(raw_backup)
            except HouseMapError as err:
                _LOGGER.warning("Ignoring invalid stored house map backup: %s", err)
        if raw_map is not None:
            try:
                self._map = validate_map(raw_map)
            except HouseMapError as err:
                self._preserved_map = raw_map
                _LOGGER.warning("Preserving invalid stored house map: %s", err)
        if self._map is None and backup_valid is not None:
            self._map = copy.deepcopy(backup_valid)
            _LOGGER.warning("Using stored house map backup")

        # One-time migrations (combined into single pass + single save)
        device_migrated = 0
        hp_migrated = 0
        override_migrated = 0
        ancillary_migrated = 0
        rhc_key_migrated = 0
        zone_boundary_migrated = 0
        for room in self._data.values():
            if _drop_zone_boundaries(room):
                zone_boundary_migrated += 1
            if "devices" not in room:
                ensure_room_has_devices(room)
                device_migrated += 1
            if migrate_heat_pump_devices(room.get("devices", [])):
                t, a = devices_to_legacy(room["devices"])
                room["thermostats"] = t
                room["acs"] = a
                hp_migrated += 1
            if "override_temp" in room:
                _migrate_room_temps(room)
                _migrate_override_fields(room)
                override_migrated += 1
            # "aux" named the appliance feature before it was renamed ancillary
            # (aux is reserved for secondary heaters): rewrite the room key.
            if "aux_sources" in room:
                room.setdefault("ancillary_sources", room.pop("aux_sources"))
                ancillary_migrated += 1
            # "prior_mpc_*" room keys became "prior_rhc_*" with the rename.
            if any(k in room for k in ("prior_mpc_enabled", "prior_mpc_q_heat")):
                for legacy, new in (
                    ("prior_mpc_enabled", "prior_rhc_enabled"),
                    ("prior_mpc_q_heat", "prior_rhc_q_heat"),
                ):
                    if legacy in room:
                        room.setdefault(new, room.pop(legacy))
                rhc_key_migrated += 1
        legacy_aux_state = self._settings.pop("aux_heat_state", None)
        if legacy_aux_state is not None and "ancillary_heat_state" not in self._settings:
            self._settings["ancillary_heat_state"] = legacy_aux_state
            ancillary_migrated += 1
        # The "mpc" control strategy was renamed to RHC (receding-horizon
        # control): normalize the stored setting value once, so every reader
        # of settings["control_mode"] sees the new one.
        rhc_mode_migrated = False
        if self._settings.get("control_mode") == LEGACY_CONTROL_MODE_MPC:
            self._settings["control_mode"] = CONTROL_MODE_RHC
            rhc_mode_migrated = True
        # The store price gate is a global savings percent now: convert the
        # old price ratio once (2x -> 50%) and drop the ratio key.
        legacy_gap = self._settings.pop("tou_store_gap", None)
        savings_migrated = False
        if legacy_gap is not None:
            try:
                gap = max(float(legacy_gap), 1.0)
            except (TypeError, ValueError):
                gap = 1.0
            self._settings.setdefault("tou_min_savings_pct", int(round((1.0 - 1.0 / gap) * 100.0)))
            savings_migrated = True
        # D1 supersession: the electricity price feature is served by the TOU
        # engine now. Carry a bound legacy price source over to the tariff
        # settings — and switch the engine on, that is what the old feature
        # *was* — before the orphan pass prunes the key; keep the value so
        # startup can surface a one-time notice.
        legacy_price = self._settings.get("price_entity")
        if isinstance(legacy_price, str) and legacy_price:
            self.migrated_price_source = legacy_price
            if not self._settings.get("tou_rate_entity"):
                self._settings["tou_rate_entity"] = legacy_price
            if not self._settings.get("tou_enabled"):
                self._settings["tou_enabled"] = True
        orphan_settings_removed = [k for k in _ORPHAN_SETTINGS_KEYS if self._settings.pop(k, None) is not None]
        # Virtual zones are dropped: stored zones clear out with their
        # boundaries above (the zone machinery itself retires in a follow-up).
        zones_dropped = len(self._zones)
        if zones_dropped:
            self._zones = {}
        if (
            device_migrated
            or hp_migrated
            or override_migrated
            or ancillary_migrated
            or rhc_mode_migrated
            or rhc_key_migrated
            or savings_migrated
            or orphan_settings_removed
            or zone_boundary_migrated
            or zones_dropped
        ):
            await self._async_save()
        if device_migrated:
            _LOGGER.info("Migrated %d room(s) to unified device model", device_migrated)
        if hp_migrated:
            _LOGGER.info("Migrated %d room(s) from heat_pump to ac device type", hp_migrated)
        if override_migrated:
            _LOGGER.info("Migrated %d room(s) to split override heat/cool", override_migrated)
        if ancillary_migrated:
            _LOGGER.info("Renamed %d legacy aux heat item(s) to ancillary", ancillary_migrated)
        if rhc_mode_migrated or rhc_key_migrated:
            _LOGGER.info("Migrated legacy mpc control-mode setting/keys to rhc")
        if savings_migrated:
            _LOGGER.info("Migrated store price gap to tou_min_savings_pct")
        if orphan_settings_removed:
            _LOGGER.info("Removed orphan setting(s): %s", ", ".join(orphan_settings_removed))
        if zone_boundary_migrated or zones_dropped:
            _LOGGER.info(
                "Dropped zone interior boundaries in %d room(s) and %d stored virtual zone(s)",
                zone_boundary_migrated,
                zones_dropped,
            )

    async def _async_save(self) -> None:
        """Persist current room data to the HA store."""
        payload = {
            "rooms": self._data,
            "settings": self._settings,
            "thermal_data": self._thermal_data,
            "zones": self._zones,
        }
        if self._preserved_map is not None:
            payload["map"] = self._preserved_map
        elif self._map is not None:
            payload["map"] = self._map
        if self._map_backup is not None:
            payload["map_backup"] = self._map_backup
        await self._store.async_save(payload)

    def get_rooms(self) -> dict[str, dict]:
        """Return a deep copy of all rooms (with migration applied)."""
        rooms = copy.deepcopy(dict(self._data))
        for room in rooms.values():
            _migrate_room(room)
        return rooms

    def get_room(self, area_id: str) -> dict | None:
        """Return a deep copy of a single room by area ID, or None if not found."""
        room = self._data.get(area_id)
        if room is None:
            return None
        result = copy.deepcopy(room)
        _migrate_room(result)
        return result

    def get_settings(self) -> dict:
        """Return a deep copy of global settings."""
        return copy.deepcopy(dict(self._settings))

    async def async_save_settings(self, changes: dict) -> dict:
        """Merge changes into global settings and persist."""
        self._settings.update(changes)
        await self._async_save()
        return dict(self._settings)

    async def async_apply_sensor_group_defaults(self, frozen_check: bool, auto_calibrate: bool) -> None:
        """A global switch change rewrites every room's per-group switches.

        The global value is the default for all granular switches: when it
        changes, every room and every sensor group follows it. A room can still
        be changed afterwards until the next global change.
        """
        for room in self._data.values():
            groups = room.get("sensor_groups")
            if not isinstance(groups, dict):
                groups = {}
            for kind in SENSOR_GROUP_KINDS:
                cfg = groups.get(kind)
                if not isinstance(cfg, dict):
                    cfg = {}
                cfg["frozen_check"] = frozen_check
                cfg["auto_calibrate"] = auto_calibrate
                groups[kind] = cfg
            room["sensor_groups"] = groups
            room["sensor_frozen_check"] = frozen_check
            room["sensor_auto_calibrate"] = auto_calibrate
        await self._async_save()

    async def async_apply_compressor_groups(self, new_groups: list[dict]) -> list[dict]:
        """Store compressor groups with their shared exterior-unit specs.

        The group's spec keys (COMPRESSOR_GROUP_SPEC_KEYS) describe the one
        outdoor unit or boiler the members hang on, so they live on the
        group alone. This rewrites the stored rooms to match, in one
        persist, and returns the seeded groups to save into settings:

        - a member leaving a group (removed member or deleted group) keeps
          the group's specs as its own device specs, its stored values
          filling any key the group never carried;
        - a new group seeds each spec key from its payload value if set,
          else from the first member (in member order) whose device sets
          it - payload always wins over stored per-device values;
        - every member device then has its shared keys stripped (btu_head
          and all non-spec fields stay), so head units cannot diverge.
        """

        def shared_of(obj: dict) -> dict:
            return {key: obj[key] for key in COMPRESSOR_GROUP_SPEC_KEYS if obj.get(key) not in (None, "")}

        devices_by_id: dict[str, dict] = {}
        for room in self._data.values():
            for dev in room.get("devices") or []:
                if isinstance(dev, dict) and dev.get("entity_id"):
                    devices_by_id[dev["entity_id"]] = dev

        # Departures first: a head moving groups carries its old outdoor
        # unit's specs as stored values the new group can then seed from.
        new_members_by_id = {group.get("id"): set(group.get("members") or []) for group in new_groups}
        for old in self._settings.get("compressor_groups") or []:
            staying = new_members_by_id.get(old.get("id"))
            old_specs = shared_of(old)
            for eid in old.get("members") or []:
                if staying is not None and eid in staying:
                    continue
                dev = devices_by_id.get(eid)
                if dev is None:
                    continue
                effective = {**shared_of(dev), **old_specs}
                for key in COMPRESSOR_GROUP_SPEC_KEYS:
                    dev.pop(key, None)
                dev.update(effective)

        seeded: list[dict] = []
        for group in new_groups:
            seeded_group = dict(group)
            specs = shared_of(seeded_group)
            for eid in seeded_group.get("members") or []:
                dev = devices_by_id.get(eid)
                if dev is None:
                    continue
                for key, value in shared_of(dev).items():
                    specs.setdefault(key, value)
            for key in COMPRESSOR_GROUP_SPEC_KEYS:
                seeded_group.pop(key, None)
            seeded_group.update(specs)
            seeded.append(seeded_group)

        # The group is canonical now: member devices keep only their own
        # (per-head) fields, btu_head included.
        for group in seeded:
            for eid in group.get("members") or []:
                dev = devices_by_id.get(eid)
                if dev is None:
                    continue
                for key in COMPRESSOR_GROUP_SPEC_KEYS:
                    dev.pop(key, None)

        self._settings["compressor_groups"] = seeded
        await self._async_save()
        return seeded

    def get_thermal_data(self) -> dict:
        """Return a deep copy of thermal learning data."""
        return copy.deepcopy(dict(self._thermal_data))

    async def async_save_thermal_data(self, data: dict) -> None:
        """Replace thermal learning data and persist."""
        self._thermal_data = data
        await self._async_save()

    async def async_clear_thermal_data_room(self, area_id: str) -> None:
        """Clear thermal learning data for a single room."""
        self._thermal_data.pop(area_id, None)
        await self._async_save()

    async def async_clear_all_thermal_data(self) -> None:
        """Clear all thermal learning data."""
        self._thermal_data = {}
        await self._async_save()

    @staticmethod
    def _sync_devices(room: dict, config: dict) -> None:
        """Bidirectional sync between devices[] and legacy thermostats/acs fields.

        Used for the UPDATE path only. Presence check (not truthiness) on
        ``"devices" in config`` so that sending ``devices=[]`` still triggers
        the devices→legacy sync.
        """
        if "devices" in config:
            # New frontend: devices is source of truth -> regenerate legacy.
            # Also derive heating_system_type from devices (ignore any sent value).
            t, a = devices_to_legacy(room["devices"])
            room["thermostats"] = t
            room["acs"] = a
            room["heating_system_type"] = get_room_heating_system_type(room["devices"])
        elif "thermostats" in config or "acs" in config:
            # Old frontend: legacy is source of truth -> regenerate devices
            room["devices"] = legacy_to_devices(
                room.get("thermostats", []),
                room.get("acs", []),
                room.get("heating_system_type", ""),
            )

    def _merge_room(self, area_id: str, config: dict) -> dict:
        """Merge config changes into an existing room."""
        existing = self._data[area_id]
        _park_mode_bookkeeping(existing, config)
        for key, value in config.items():
            if key != "area_id":
                existing[key] = value
        # Sync legacy fields from split fields for backward compat
        if "comfort_heat" in config:
            existing["comfort_temp"] = config["comfort_heat"]
        if "eco_heat" in config:
            existing["eco_temp"] = config["eco_heat"]
        # Reverse-sync: legacy callers sending only comfort_temp/eco_temp
        if "comfort_temp" in config and "comfort_heat" not in config:
            existing["comfort_heat"] = config["comfort_temp"]
        if "eco_temp" in config and "eco_heat" not in config:
            existing["eco_heat"] = config["eco_temp"]
        _single_temps_to_cool_side(existing, config, existing.get("climate_mode", "auto"))
        # Directional device sync
        self._sync_devices(existing, config)
        return existing

    def _create_room(self, area_id: str, config: dict) -> dict:
        """Create a new room with defaults and device sync."""
        # Derive split fields from legacy if needed
        comfort_heat = config.get("comfort_heat", config.get("comfort_temp", DEFAULT_COMFORT_HEAT))
        eco_heat = config.get("eco_heat", config.get("eco_temp", DEFAULT_ECO_HEAT))
        room = {
            "area_id": area_id,
            "devices": config.get("devices", []),
            "temperature_sensor": config.get("temperature_sensor", ""),
            "humidity_sensor": config.get("humidity_sensor", ""),
            # Ranked temperature views: first fresh view is truth, climate units
            # included (head-offset corrected); calibration = manual + learned per entity.
            "backup_temperature_sensors": config.get("backup_temperature_sensors", []),
            "backup_humidity_sensors": config.get("backup_humidity_sensors", []),
            "backup_co2_sensors": config.get("backup_co2_sensors", []),
            "backup_voc_sensors": config.get("backup_voc_sensors", []),
            "backup_ventilation_sensors": config.get("backup_ventilation_sensors", []),
            "sensor_calibration": config.get("sensor_calibration", {}),
            "sensor_calibrate_from": config.get("sensor_calibrate_from", {}),
            "sensor_auto_calibrate": config.get("sensor_auto_calibrate", True),
            "sensor_frozen_check": config.get("sensor_frozen_check", None),
            "sensor_groups": config.get("sensor_groups", {}),
            "occupancy_sensors": config.get("occupancy_sensors", []),
            # Ancillary heat sources: [{entity_id, kind, nominal_w, label}] feeding the beta_a channel
            "ancillary_sources": config.get("ancillary_sources", []),
            # Interior boundaries toward rooms/virtual zones (control/zone_graph.py)
            "interior_boundaries": config.get("interior_boundaries", []),
            # Effective capacitance bridging W/K nominals to per-hour rates (Wh/K); None = default
            "c_ref_wh_per_k": config.get("c_ref_wh_per_k", None),
            # Exterior loss of an unmeasured pass-through room node (W/K); None = from map
            "alpha_out_wk": config.get("alpha_out_wk", None),
            "occupancy_eco_enabled": config.get("occupancy_eco_enabled", False),
            "occupancy_eco_delay": config.get("occupancy_eco_delay", DEFAULT_OCCUPANCY_ECO_DELAY_MINUTES),
            "preheat_enabled": config.get("preheat_enabled", True),
            # RHC on stand-in priors while the thermal model learns (None = auto:
            # on for compressor rooms) and the heater size (W) it assumes.
            "prior_rhc_enabled": config.get("prior_rhc_enabled", None),
            "prior_rhc_q_heat": config.get("prior_rhc_q_heat", None),
            # Model complexity ceiling for this room; None = follow the global setting.
            "model_complexity_max": config.get("model_complexity_max", None),
            "price_shift": config.get("price_shift", 0.0),
            # Time-of-Use participation and consent limits (blank = inherit global)
            "tou_store_enabled": config.get("tou_store_enabled", False),
            "tou_heat_min": config.get("tou_heat_min", None),
            "tou_heat_max": config.get("tou_heat_max", None),
            "tou_cool_min": config.get("tou_cool_min", None),
            "tou_cool_max": config.get("tou_cool_max", None),
            "tou_swing": config.get("tou_swing", None),
            # Tariff rule rows (thin references into settings["tou_rules"])
            # and the per-room schedule-section gate.
            "tou_overrides": config.get("tou_overrides", []),
            "tou_schedule_enabled": config.get("tou_schedule_enabled", False),
            # Change-mode rule windows the user cancelled by hand (rule key -> window end)
            # and the control mode a parked climate_mode returns to.
            "tou_mode_cancels": config.get("tou_mode_cancels", {}),
            "climate_mode_return": config.get("climate_mode_return"),
            "follow_device_setpoint": config.get("follow_device_setpoint", False),
            # How long overrides taken from a device stick: minutes in half-hour steps,
            # 0 = until changed back, None = until the next schedule change.
            "device_override_hold_minutes": config.get("device_override_hold_minutes", None),
            "climate_mode": config.get("climate_mode", "auto"),
            "schedules": config.get("schedules", []),
            "schedule_selector_entity": config.get("schedule_selector_entity", ""),
            "window_sensors": config.get("window_sensors", []),
            "window_open_delay": config.get("window_open_delay", 0),
            "window_close_delay": config.get("window_close_delay", 0),
            "comfort_temp": comfort_heat,
            "eco_temp": eco_heat,
            "comfort_heat": comfort_heat,
            "comfort_cool": config.get("comfort_cool", DEFAULT_COMFORT_COOL),
            "eco_heat": eco_heat,
            "eco_cool": config.get("eco_cool", DEFAULT_ECO_COOL),
            "presence_persons": config.get("presence_persons", []),
            "display_name": config.get("display_name", ""),
            "heating_system_type": config.get("heating_system_type", ""),
            "covers": config.get("covers", []),
            "covers_auto_enabled": config.get("covers_auto_enabled", False),
            "covers_deploy_threshold": config.get("covers_deploy_threshold", 1.5),
            "covers_min_position": config.get("covers_min_position", 0),
            "covers_outdoor_min_temp": config.get("covers_outdoor_min_temp", DEFAULT_COVERS_OUTDOOR_MIN_TEMP),
            "covers_override_minutes": config.get("covers_override_minutes", 60),
            "cover_schedules": config.get("cover_schedules", []),
            "cover_schedule_selector_entity": config.get("cover_schedule_selector_entity", ""),
            "cover_orientations": config.get("cover_orientations", {}),
            "covers_night_close": config.get("covers_night_close", False),
            "covers_night_close_elevation": config.get("covers_night_close_elevation", 0),
            "covers_night_close_offset_minutes": config.get("covers_night_close_offset_minutes", 0),
            "covers_night_position": config.get("covers_night_position", 0),
            "covers_snap_deploy": config.get("covers_snap_deploy", False),
            "covers_window_hold": config.get("covers_window_hold", False),
            "cover_min_positions": config.get("cover_min_positions", {}),
            "ignore_presence": config.get("ignore_presence", False),
            "is_outdoor": config.get("is_outdoor", False),
            "valve_protection_exclude": config.get("valve_protection_exclude", []),
            "heat_source_orchestration": config.get("heat_source_orchestration", False),
            "heat_source_primary_delta": config.get("heat_source_primary_delta", DEFAULT_HEAT_SOURCE_PRIMARY_DELTA),
            "heat_source_outdoor_threshold": config.get(
                "heat_source_outdoor_threshold", DEFAULT_HEAT_SOURCE_OUTDOOR_THRESHOLD
            ),
            "heat_source_ac_min_outdoor": config.get("heat_source_ac_min_outdoor", DEFAULT_HEAT_SOURCE_AC_MIN_OUTDOOR),
            "heat_source_price_aware": config.get("heat_source_price_aware", False),
            "climate_control_enabled": config.get("climate_control_enabled", True),
            "co2_sensor": config.get("co2_sensor", ""),
            "co2_threshold": config.get("co2_threshold", DEFAULT_CO2_THRESHOLD),
            "voc_sensor": config.get("voc_sensor", ""),
            "voc_threshold": config.get("voc_threshold"),
            "ventilation_entity": config.get("ventilation_entity", ""),
        }
        _single_temps_to_cool_side(room, config, room["climate_mode"])
        # Directional device sync for new rooms (truthiness check, not just presence)
        if "devices" in config and config["devices"]:
            t, a = devices_to_legacy(room["devices"])
            room["thermostats"] = t
            room["acs"] = a
            room["heating_system_type"] = get_room_heating_system_type(room["devices"])
        elif "thermostats" in config or "acs" in config:
            room["thermostats"] = config.get("thermostats", [])
            room["acs"] = config.get("acs", [])
            room["devices"] = legacy_to_devices(
                room["thermostats"],
                room["acs"],
                room.get("heating_system_type", ""),
            )
        # Ensure legacy keys always exist (for backward compat)
        room.setdefault("thermostats", [])
        room.setdefault("acs", [])
        return room

    async def async_save_room(self, area_id: str, config: dict) -> dict:
        """Create or update room configuration for an area."""
        if area_id in self._data:
            room = self._merge_room(area_id, config)
        else:
            room = self._create_room(area_id, config)
            self._data[area_id] = room
        await self._async_save()
        return room

    async def async_update_room(self, area_id: str, changes: dict) -> dict:
        """Merge changes into an existing room. Raises KeyError if not found.

        Note: Does NOT perform device sync (devices <-> thermostats/acs).
        Use async_save_room() for changes involving device fields.
        """
        if area_id not in self._data:
            raise KeyError(f"Room '{area_id}' not found")

        # Prevent overriding the area_id
        changes.pop("area_id", None)
        _park_mode_bookkeeping(self._data[area_id], changes)

        self._data[area_id].update(changes)
        await self._async_save()
        return self._data[area_id]

    async def async_delete_room(self, area_id: str) -> None:
        """Delete a room. Raises KeyError if not found."""
        if area_id not in self._data:
            raise KeyError(f"Room '{area_id}' not found")

        del self._data[area_id]
        self._purge_reference(area_id)
        await self._async_save()

    @staticmethod
    def _drop_room_reference(room: dict, area_id: str) -> None:
        """Remove boundaries pointing at a deleted room/zone from one room config."""
        boundaries = room.get("interior_boundaries")
        if not boundaries:
            return
        kept = [
            b
            for b in boundaries
            if isinstance(b, dict) and b.get("neighbor_area_id") != area_id and b.get("neighbor_zone_id") != area_id
        ]
        if len(kept) != len(boundaries):
            room["interior_boundaries"] = kept

    def _purge_reference(self, ref_id: str) -> None:
        for room in self._data.values():
            self._drop_room_reference(room, ref_id)

    # ----------------------------------------------------------- virtual zones

    def get_zones(self) -> dict[str, dict]:
        """Deep copy of the stored virtual zones (hallways)."""
        return copy.deepcopy(dict(self._zones))

    def get_zone(self, zone_id: str) -> dict | None:
        zone = self._zones.get(zone_id)
        return copy.deepcopy(zone) if zone is not None else None

    async def async_save_zone(self, zone_id: str, config: dict) -> dict:
        """Create or update a virtual zone."""
        zone = self._zones.get(zone_id, {})
        zone.update({k: v for k, v in config.items() if k != "zone_id"})
        zone["zone_id"] = zone_id
        self._zones[zone_id] = zone
        await self._async_save()
        return copy.deepcopy(zone)

    async def async_delete_zone(self, zone_id: str) -> None:
        """Delete a virtual zone and every boundary pointing at it."""
        self._zones.pop(zone_id, None)
        self._purge_reference(zone_id)
        await self._async_save()

    # -------------------------------------------------------------- house map

    def get_map(self) -> dict:
        """Return a deep copy of the house map (empty map before first save)."""
        if self._map is None:
            return empty_map()
        return validate_map(self._map)

    async def async_save_map(self, incoming: dict, expected_revision: int) -> tuple[dict, list[dict]]:
        """Validate and save a full map edit with optimistic concurrency.

        Returns the stored map and the list of area-height changes applied by
        an authoritative tile-mode conversion.
        """
        current = self._map
        saved, changed = apply_map_save(self._map, incoming, expected_revision)
        if current is not None:
            self._map_backup = copy.deepcopy(current)
        self._map = saved
        self._preserved_map = None
        await self._async_save()
        return copy.deepcopy(saved), changed

    async def async_switch_map_tile(self, tile: str, expected_revision: int) -> tuple[dict, list[dict]]:
        """Switch the stored map tile preset, converting area heights."""
        incoming = self.get_map()
        incoming["tile"] = tile
        return await self.async_save_map(incoming, expected_revision)

    def preview_map_tile(self, tile: str, candidate: dict | None = None) -> tuple[dict, list[dict]]:
        """Preview a tile-preset switch without saving; returns converted map and changes."""
        source = candidate if candidate is not None else self.get_map()
        normalized = validate_map(source)
        return convert_tile_preset(normalized, tile)
