"""Ancillary heat source capture for ThermalAccountant thermal models.

Rooms can lose and gain heat through devices that are neither the HVAC system,
the sun, nor people: an oven venting into the kitchen, a water heater shedding
its standby loss into the utility, a dryer upstairs. This tracker turns each
declared source into a live duty fraction (0-1 of its nominal load) and smears
short on/off cycles into their true duty, so the EKF's ``beta_a`` channel learns
from a signal that matches what the room actually received between cycles.

Source kinds (room config ``ancillary_sources``):
  - ``power``: a numeric power sensor; duty = reading / nominal_w
  - ``binary``: an on/off state (binary_sensor, switch, or a device whose mode
    state names an active phase); duty = 1 while active
  - ``energy``: a cumulative kWh/Wh counter; duty = mean watts over a rolling
    window / nominal_w

Kind may be left empty to auto-detect from the entity. A source that cannot be
read keeps its last duty for ``ANCILLARY_UNAVAILABLE_GRACE`` cycles, then decays to 0
(conservative, like the occupancy sensors' treatment of unknown).
"""

from __future__ import annotations

import logging
import math
import time
from collections.abc import Callable
from dataclasses import dataclass, field
from typing import Any

from ..const import (
    ANCILLARY_DEFAULT_NOMINAL_W,
    ANCILLARY_EMA_TAU_MIN,
    ANCILLARY_ENERGY_WINDOW_MIN,
    ANCILLARY_UNAVAILABLE_GRACE,
)

_LOGGER = logging.getLogger(__name__)

#: States of non-binary entities that count as "the device is running".
ACTIVE_STATES = frozenset({"on", "heating", "active", "running", "boosting", "drying", "cooking", "washing"})
#: Domains whose plain state is on/off.
BINARY_DOMAINS = frozenset({"binary_sensor", "switch", "input_boolean", "automation", "script"})

# Numeric unit → watts / watt-hours factor
_POWER_UNITS = {"W": 1.0, "KW": 1000.0, "MW": 1e6, "MWATT": 1e6, "KMW": 1000.0}
_ENERGY_UNITS = {"WH": 1.0, "KWH": 1000.0, "MWH": 1e6, "GJ": 277777.78, "MJ": 277.78}


def _unit_factor(raw_unit: Any, table: dict[str, float]) -> float | None:
    unit = str(raw_unit or "").strip().upper()
    return table.get(unit)


@dataclass
class _SourceState:
    """Rolling per-source signal state between coordinator cycles."""

    duty: float = 0.0
    primed: bool = False  # first readable sample sets the duty directly (a restart mid-bake is real)
    miss: int = 0  # consecutive unreadable cycles
    last_value: float | None = None  # energy: cumulative Wh of the last read
    last_ts: float | None = None
    last_step: float | None = None  # EMA timing: when the duty was last moved
    # Energy smoothing: (timestamp, watts) observations of the rolling window
    samples: list[tuple[float, float]] = field(default_factory=list)


class AncillaryHeatTracker:
    """Per-room duty signals for declared ancillary heat sources.

    ``read_signals`` is called once per coordinator cycle; it owns only the
    smoothing state, never the config. The aggregate mix (nominal-watt
    weighted) and the per-source duty list are handed to the thermal model
    manager, which feeds its aggregate and per-source estimators.
    """

    def __init__(self) -> None:
        self._state: dict[str, dict[str, _SourceState]] = {}
        self.dirty: bool = False

    # -- config parsing ------------------------------------------------------

    @staticmethod
    def source_list(room: dict) -> list[tuple[str, float, str]]:
        """Normalized ``(entity_id, nominal_w, kind)`` for the room's declared sources.

        Malformed entries are skipped with a debug log (the websocket schema is
        the enforcing layer; the coordinator must not crash on legacy data).
        """
        out: list[tuple[str, float, str]] = []
        for entry in room.get("ancillary_sources", []) or []:
            if not isinstance(entry, dict):
                continue
            eid = str(entry.get("entity_id", "") or "")
            if not eid:
                continue
            try:
                nominal = float(entry.get("nominal_w", 0) or 0.0)
            except (TypeError, ValueError):
                nominal = 0.0
            kind = str(entry.get("kind", "") or "")
            if kind not in ("", "power", "binary", "energy"):
                kind = ""
            out.append((eid, nominal if nominal > 0 else ANCILLARY_DEFAULT_NOMINAL_W, kind))
        return out

    # -- signal reading ------------------------------------------------------

    def read_signals(
        self,
        area_id: str,
        room: dict,
        get_state: Callable[[str], Any],
        now: float | None = None,
    ) -> tuple[float, list[float]]:
        """Return ``(q_aux_mix, duties)`` aligned with ``source_list(room)`` order.

        ``q_aux_mix`` is the nominal-watt weighted mean duty (the aggregate
        estimator's signal); ``duties`` is each source's own duty (the
        per-source estimator's signals, matched by entity order).
        """
        sources = self.source_list(room)
        if not sources:
            self._state.pop(area_id, None)
            return 0.0, []
        now = now if now is not None else time.time()
        states = self._state.setdefault(area_id, {})
        duties: list[float] = []
        weights: list[float] = []
        for eid, nominal, kind in sources:
            st = states.get(eid)
            if st is None:
                st = states[eid] = _SourceState()
                self.dirty = True
            duty = self._read_one(st, eid, kind, nominal, get_state, now)
            duties.append(duty)
            weights.append(nominal)
        # Forget sources the room no longer declares
        declared = {eid for eid, _, _ in sources}
        for gone in [e for e in states if e not in declared]:
            states.pop(gone, None)
            self.dirty = True
        total_w = sum(weights)
        mix = (
            sum(d * w for d, w in zip(duties, weights, strict=True)) / total_w
            if total_w > 0
            else (sum(duties) / len(duties) if duties else 0.0)
        )
        return max(0.0, min(1.0, mix)), duties

    def _read_one(
        self,
        st: _SourceState,
        eid: str,
        kind: str,
        nominal_w: float,
        get_state: Callable[[str], Any],
        now: float,
    ) -> float:
        state_obj = get_state(eid)
        if state_obj is None or str(state_obj.state) in ("unavailable", "unknown"):
            st.miss += 1
            if st.miss > ANCILLARY_UNAVAILABLE_GRACE:
                # Gone for a while: assume no heat, and let the EMA bring it down
                self._step(st, 0.0, now)
            return st.duty
        resolved = kind or self._detect_kind(state_obj)
        target = self._target_for(resolved, state_obj, nominal_w, st, now)
        if target is None:
            st.miss += 1
            if st.miss > ANCILLARY_UNAVAILABLE_GRACE:
                self._step(st, 0.0, now)
            return st.duty
        st.miss = 0
        self._step(st, target, now)
        return st.duty

    @staticmethod
    def _detect_kind(state_obj: Any) -> str:
        domain = str(state_obj.entity_id).split(".", 1)[0]
        if domain in BINARY_DOMAINS:
            return "binary"
        attrs = state_obj.attributes or {}
        device_class = str(attrs.get("device_class", "") or "")
        if device_class == "power":
            return "power"
        if device_class == "energy":
            return "energy"
        unit = str(attrs.get("unit_of_measurement", "") or "").strip().upper()
        if unit in _ENERGY_UNITS:
            return "energy"
        if unit in _POWER_UNITS:
            return "power"
        try:
            float(state_obj.state)
        except (TypeError, ValueError):
            return "binary"  # a mode-state sensor: active when its state names running
        return "power"  # numeric with no unit: read it as watts (documented fallback)

    def _target_for(
        self,
        kind: str,
        state_obj: Any,
        nominal_w: float,
        st: _SourceState,
        now: float,
    ) -> float | None:
        """Instant duty target for one reading; None when the reading is unusable."""
        if kind == "binary":
            return 1.0 if str(state_obj.state).strip().lower() in ACTIVE_STATES else 0.0
        if kind == "power":
            watts = self._scaled_number(state_obj, _POWER_UNITS, default_factor=1.0)
            if watts is None or watts < 0.0:
                return None
            return min(1.0, watts / nominal_w) if nominal_w > 0 else min(1.0, watts / ANCILLARY_DEFAULT_NOMINAL_W)
        if kind == "energy":
            value_wh = self._scaled_number(state_obj, _ENERGY_UNITS, default_factor=None)
            if value_wh is None or value_wh < 0.0:
                return None
            prev_v, prev_t = st.last_value, st.last_ts
            st.last_value, st.last_ts = value_wh, now
            if prev_v is None or prev_t is None:
                # No baseline yet: keep the smoothed duty (0 primed / last known otherwise)
                return st.duty if st.primed else 0.0
            dt_min = (now - prev_t) / 60.0
            if dt_min <= 0:
                return st.duty
            delta_wh = value_wh - prev_v
            if delta_wh < 0:
                # Counter reset/replacement: re-baseline, keep the duty
                return st.duty
            watts = delta_wh / (dt_min / 60.0)
            # Rolling window: a counter that stops moving drops the window mean
            # to zero within the window on its own (a stat idling reads 0 W).
            horizon = now - ANCILLARY_ENERGY_WINDOW_MIN * 60.0
            st.samples = [(t, w) for t, w in st.samples if t >= horizon] + [(now, watts)]
            window_w = sum(w for _, w in st.samples) / len(st.samples)
            scale = nominal_w if nominal_w > 0 else ANCILLARY_DEFAULT_NOMINAL_W
            return min(1.0, max(0.0, window_w / scale))
        return None

    @staticmethod
    def _scaled_number(state_obj: Any, units: dict[str, float], default_factor: float | None) -> float | None:
        try:
            raw = float(state_obj.state)
        except (TypeError, ValueError):
            return None
        attrs = state_obj.attributes or {}
        factor = _unit_factor(attrs.get("unit_of_measurement", ""), units)
        if factor is None:
            if default_factor is None:
                return None
            factor = default_factor
        return raw * factor

    def _step(self, st: _SourceState, target: float, now: float) -> None:
        """EMA the target duty into the smoothed state."""
        target = max(0.0, min(1.0, target))
        if not st.primed:
            st.duty = target
            st.primed = True
            st.last_step = now
            self.dirty = True
            return
        dt_min = (now - st.last_step) / 60.0 if st.last_step is not None else ANCILLARY_EMA_TAU_MIN
        st.last_step = now
        if dt_min <= 0:
            return
        # The EMA time constant smears a stat cycling faster than the poll
        # interval into its real duty instead of aliasing to 0/1 samples.
        alpha = 1.0 - math.exp(-dt_min / ANCILLARY_EMA_TAU_MIN)
        prev = st.duty
        st.duty += alpha * (target - st.duty)
        # Only worth persisting when the duty visibly moved (an idle room's
        # decay-to-zero ticks by far less than a sensor step)
        if abs(st.duty - prev) >= 0.01:
            self.dirty = True

    # -- persistence ---------------------------------------------------------

    def to_dict(self) -> dict:
        """Serializable per-room, per-source duty state."""
        return {
            area_id: {
                eid: {
                    "duty": st.duty,
                    "primed": st.primed,
                    "miss": st.miss,
                    "last_value": st.last_value,
                    "last_ts": st.last_ts,
                    "last_step": st.last_step,
                }
                for eid, st in sources.items()
            }
            for area_id, sources in self._state.items()
        }

    def load_state(self, data: dict) -> None:
        """Restore duty state after a restart (unknown sources start fresh)."""
        if not isinstance(data, dict):
            return
        self._state = {}
        for area_id, sources in data.items():
            if not isinstance(sources, dict):
                continue
            restored: dict[str, _SourceState] = {}
            for eid, entry in sources.items():
                if not isinstance(entry, dict):
                    continue
                duty = entry.get("duty", 0.0)
                restored[str(eid)] = _SourceState(
                    duty=float(duty) if isinstance(duty, (int, float)) else 0.0,
                    primed=bool(entry.get("primed", False)),
                    miss=int(entry.get("miss", 0)) if isinstance(entry.get("miss", 0), (int, float)) else 0,
                    last_value=entry.get("last_value") if isinstance(entry.get("last_value"), (int, float)) else None,
                    last_ts=entry.get("last_ts") if isinstance(entry.get("last_ts"), (int, float)) else None,
                    last_step=entry.get("last_step") if isinstance(entry.get("last_step"), (int, float)) else None,
                )
            self._state[str(area_id)] = restored
        self.dirty = False

    def remove_room(self, area_id: str) -> None:
        """Drop state for a removed room."""
        if self._state.pop(area_id, None) is not None:
            self.dirty = True
