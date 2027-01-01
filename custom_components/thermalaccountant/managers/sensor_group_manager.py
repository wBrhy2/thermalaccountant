"""Group-scoped calibration and stuck-source suspension for non-temperature sensors.

Temperature keeps its physics-based verdict in ``FrozenSourceManager.update``.
Every other group uses a group-relative verdict: a source that shows no change
for the configured window while another source in the same group moves is a
replayed or dead reading. A group with a single source also counts active
heating or cooling as the "something else moved" signal, so one humidity or
CO2 sensor can still be judged. Offsets and references stay inside the group.
"""

from __future__ import annotations

import time
from typing import TYPE_CHECKING, Any

from ..const import (
    MODE_COOLING,
    MODE_HEATING,
    SENSOR_FROZEN_MINUTES_DEFAULT,
    SENSOR_GROUP_CAL_MAX,
    SENSOR_GROUP_DRIFT,
    SENSOR_GROUP_RESUME,
    SENSOR_GROUP_UNITS,
)
from ..utils.sensor_group_utils import (
    NUMERIC_GROUP_KINDS,
    SENSOR_GROUP_KINDS,
    group_calibrate_from,
    group_calibration,
    group_config,
    group_sensors,
    group_switch,
)
from ..utils.sensor_utils import read_sensor_value

if TYPE_CHECKING:
    from homeassistant.core import HomeAssistant

    from .frozen_source_manager import FrozenSourceManager
    from .sensor_offset_tracker import SensorOffsetTracker


def _raw_value(hass: HomeAssistant, entity_id: str, kind: str) -> float | None:
    """One source's uncalibrated reading: 1/0 for on/off, a float otherwise."""
    state = hass.states.get(entity_id)
    if state is None or state.state in ("unavailable", "unknown"):
        return None
    if state.state == "on":
        return 1.0
    if state.state == "off":
        return 0.0
    return read_sensor_value(hass, entity_id, "room", kind)


def _empty_snapshot(kind: str) -> dict[str, Any]:
    return {
        "kind": kind,
        "numeric": kind in NUMERIC_GROUP_KINDS,
        "unit": SENSOR_GROUP_UNITS.get(kind, ""),
        "sensors": [],
        "details": [],
        "value": None,
        "active": None,
        "suspended": {},
        "auto_calibrate": True,
        "frozen_check": False,
    }


class SensorGroupResolver:
    """Resolve every non-temperature group for one room and one cycle."""

    def __init__(
        self,
        hass: HomeAssistant,
        sensor_offsets: SensorOffsetTracker,
        frozen: FrozenSourceManager,
    ) -> None:
        self.hass = hass
        self._offsets = sensor_offsets
        self._frozen = frozen

    def resolve(
        self,
        area_id: str,
        room: dict,
        settings: dict,
        mode: str,
        now: float | None = None,
    ) -> tuple[dict[str, dict], list[tuple[str, str, str, str]]]:
        """Return (snapshots, events); events are (kind, action, entity, reason)."""
        now = time.time() if now is None else now
        minutes = float(settings.get("sensor_frozen_minutes", SENSOR_FROZEN_MINUTES_DEFAULT))
        snapshots: dict[str, dict] = {}
        events: list[tuple[str, str, str, str]] = []

        for kind in SENSOR_GROUP_KINDS:
            if kind == "temp":
                continue  # the temperature resolver owns its own views
            sensors = group_sensors(room, kind)
            if not sensors:
                snapshots[kind] = _empty_snapshot(kind)
                continue
            numeric = kind in NUMERIC_GROUP_KINDS
            auto_cal = group_switch(room, kind, "auto_calibrate", settings)
            frozen_on = group_switch(room, kind, "frozen_check", settings)
            calibration = group_calibration(room, kind) if numeric else {}
            cal_from = group_calibrate_from(room, kind) if numeric else {}

            raw = {eid: _raw_value(self.hass, eid, kind) for eid in sensors}
            values: dict[str, float] = {}
            for eid, base in raw.items():
                if base is None:
                    continue
                manual = calibration.get(eid, 0.0) if numeric else 0.0
                learned = self._offsets.get(eid) if numeric and auto_cal else 0.0
                values[eid] = base + manual + learned

            for action, eid, reason in self._frozen.update_group(
                area_id,
                kind,
                raw,
                frozen_on,
                minutes,
                now,
                drift=SENSOR_GROUP_DRIFT.get(kind, 1.0),
                resume_delta=SENSOR_GROUP_RESUME.get(kind, 1.0),
                drive_active=mode in (MODE_HEATING, MODE_COOLING),
            ):
                events.append((kind, action, eid, reason))
            read_base = {eid: value for eid, value in raw.items() if value is not None}
            for _action, eid in self._frozen.resume_check(read_base):
                events.append((kind, "resume", eid, ""))

            usable = [eid for eid in sensors if not self._frozen.is_suspended(eid)]
            active = next((eid for eid in usable if eid in values), None)
            truth = values.get(active) if active else None

            if numeric and auto_cal and truth is not None:
                for eid, base in raw.items():
                    if eid == active or base is None or eid not in values:
                        continue
                    reference = cal_from.get(eid)
                    reference_value = (
                        values.get(reference)
                        if reference and reference != eid and not self._frozen.is_suspended(reference)
                        else None
                    )
                    self._offsets.observe(
                        eid,
                        (reference_value if reference_value is not None else truth)
                        - (base + calibration.get(eid, 0.0)),
                        max_diff=SENSOR_GROUP_CAL_MAX.get(kind, 1000.0),
                    )

            details: list[dict[str, Any]] = []
            for eid in sensors:
                base = raw.get(eid)
                details.append(
                    {
                        "entity": eid,
                        "value": round(values[eid], 3) if eid in values else None,
                        "raw": round(base, 3) if base is not None else None,
                        "manual": round(calibration.get(eid, 0.0), 3) if numeric else 0.0,
                        "learned": round(self._offsets.get(eid), 3) if numeric else 0.0,
                        "learned_raw": round(self._offsets.peek(eid), 3) if numeric else 0.0,
                        "learned_n": self._offsets.count(eid) if numeric else 0,
                        "suspended": self._frozen.is_suspended(eid),
                        "active": eid == active,
                    }
                )
            cfg = group_config(room, kind)
            snapshots[kind] = {
                "kind": kind,
                "numeric": numeric,
                "unit": SENSOR_GROUP_UNITS.get(kind, ""),
                "sensors": sensors,
                "details": details,
                "value": round(truth, 3) if truth is not None else None,
                "active": active,
                "suspended": {eid: self._frozen.reason(eid) or "" for eid in sensors if self._frozen.is_suspended(eid)},
                "auto_calibrate": cfg.get("auto_calibrate", auto_cal),
                "frozen_check": cfg.get("frozen_check", frozen_on),
            }
        return snapshots, events
