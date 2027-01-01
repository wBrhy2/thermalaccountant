"""Sensor-group configuration shared by the coordinator, store and websocket API.

Every room sensor belongs to exactly one group. Temperature keeps its own
ranked views (see ``coordinator._read_room_sensors``); the other groups share
the same ideas - a ranked list of sources, a manual offset, a learned
correction, per-group switches and suspension of a source that stopped
measuring. A source never crosses into another group: a humidity sensor cannot
be a backup or a calibration reference for CO2, and no group's learned offset
is measured against a different kind of instrument.
"""

from __future__ import annotations

SENSOR_GROUP_KINDS = (
    "temp",
    "humidity",
    "occupancy",
    "window",
    "co2",
    "voc",
    "ventilation",
    "ancillary",
)
NUMERIC_GROUP_KINDS = frozenset({"temp", "humidity", "co2", "voc", "ancillary"})
BINARY_GROUP_KINDS = frozenset({"occupancy", "window", "ventilation"})

_PRIMARY_KEYS = {
    "temp": "temperature_sensor",
    "humidity": "humidity_sensor",
    "co2": "co2_sensor",
    "voc": "voc_sensor",
    "ventilation": "ventilation_entity",
}
_BACKUP_KEYS = {
    "temp": "backup_temperature_sensors",
    "humidity": "backup_humidity_sensors",
    "co2": "backup_co2_sensors",
    "voc": "backup_voc_sensors",
    "ventilation": "backup_ventilation_sensors",
}
_LIST_KEYS = {
    "occupancy": "occupancy_sensors",
    "window": "window_sensors",
    "ancillary": "ancillary_sources",
}

# Fields the websocket schema accepts in addition to the legacy temperature one.
GROUP_BACKUP_FIELDS = tuple(value for key, value in _BACKUP_KEYS.items() if key != "temp")


def group_sensors(room: dict, kind: str) -> list[str]:
    """The group's sensors in trust order: primary, then its backups."""
    if kind in _LIST_KEYS:
        raw = room.get(_LIST_KEYS[kind]) or []
        if kind == "ancillary":
            return [str(entry.get("entity_id")) for entry in raw if isinstance(entry, dict) and entry.get("entity_id")]
        return [str(eid) for eid in raw if eid]
    primary = room.get(_PRIMARY_KEYS.get(kind, ""), "") or ""
    backups = room.get(_BACKUP_KEYS.get(kind, ""), []) or []
    return [eid for eid in [str(primary), *(str(b) for b in backups)] if eid]


def group_config(room: dict, kind: str) -> dict:
    """Per-group settings dict; missing or malformed entries behave as empty."""
    groups = room.get("sensor_groups")
    cfg = groups.get(kind) if isinstance(groups, dict) else None
    return cfg if isinstance(cfg, dict) else {}


def _numeric_dict(value: object) -> dict[str, float]:
    if not isinstance(value, dict):
        return {}
    return {str(k): float(v) for k, v in value.items() if isinstance(v, (int, float)) and not isinstance(v, bool)}


def group_calibration(room: dict, kind: str) -> dict[str, float]:
    """Manual offset per entity, in that group's own unit."""
    cfg = group_config(room, kind)
    if "calibration" in cfg:
        return _numeric_dict(cfg.get("calibration"))
    if kind == "temp":
        return _numeric_dict(room.get("sensor_calibration"))
    return {}


def group_calibrate_from(room: dict, kind: str) -> dict[str, str]:
    """Entity -> same-group reference used to seed and keep learning its offset."""
    cfg = group_config(room, kind)
    if "calibrate_from" in cfg:
        raw = cfg.get("calibrate_from")
        return {str(k): str(v) for k, v in raw.items() if v} if isinstance(raw, dict) else {}
    if kind == "temp":
        raw = room.get("sensor_calibrate_from") or {}
        return {str(k): str(v) for k, v in raw.items() if v} if isinstance(raw, dict) else {}
    return {}


def group_switch(room: dict, kind: str, which: str, settings: dict) -> bool:
    """Resolve a group switch: group value, then legacy room-wide, then global.

    ``which`` is "frozen_check" or "auto_calibrate". A global change rewrites
    the per-group values in every room (see store.async_apply_sensor_group_defaults).
    """
    value = group_config(room, kind).get(which)
    if isinstance(value, bool):
        return value
    legacy_key = "sensor_frozen_check" if which == "frozen_check" else "sensor_auto_calibrate"
    legacy = room.get(legacy_key)
    if isinstance(legacy, bool):
        return legacy
    global_key = "sensor_frozen_check_enabled" if which == "frozen_check" else "sensor_auto_calibrate_enabled"
    default = False if which == "frozen_check" else True
    return bool(settings.get(global_key, default))


def known_group_sensors(rooms: dict) -> set[str]:
    """Every entity any room names in any group, so learned offsets can be pruned."""
    known: set[str] = set()
    for room in rooms.values():
        for kind in SENSOR_GROUP_KINDS:
            known.update(group_sensors(room, kind))
            known.update(group_calibration(room, kind))
            known.update(group_calibrate_from(room, kind))
    return known
