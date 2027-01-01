"""Lifetime savings against a plain day/night set-temperature thermostat.

The denominator is a simple baseline: the same room held at its comfort target
during the day and its eco target at night by an ordinary thermostat, with no
price-aware timing, no predictive pre-heating and no learned plan. The
numerator is what ThermalAccountant actually spent. Both sides use the same
thermal model and the same tariff, so the difference is what the optimization
changed, not a different weather or comfort level.

The lifetime totals and a rolling year of daily rows ride in the settings
document (same doctrine as the energy ledger). The projection averages the
trailing window over calendar days, including quiet days.
"""

from __future__ import annotations

import math
import time
from datetime import date, timedelta
from typing import Any

from ..const import (
    CLIMATE_CONTROL_MODES,
    CLIMATE_MODE_COOL_ONLY,
    CLIMATE_MODE_HEAT_ONLY,
    COMPRESSOR_GROUP_SPEC_KEYS,
    DEFAULT_COMFORT_COOL,
    DEFAULT_COMFORT_HEAT,
    DEFAULT_ECO_COOL,
    DEFAULT_ECO_HEAT,
    DEVICE_SPEC_KEYS,
    SAVINGS_DAY_START_HOUR,
    SAVINGS_HISTORY_DAYS,
    SAVINGS_MIN_PROJECTION_DAYS,
    SAVINGS_NIGHT_START_HOUR,
    SAVINGS_THERMOSTAT_DEADBAND_K,
)

_DAY_FIELDS = ("actual", "baseline", "saved")


def _local_date(ts: float) -> date:
    return date.fromtimestamp(ts)


def _safe_float(value: Any) -> float | None:
    if isinstance(value, bool):
        return None
    try:
        number = float(value)
    except (TypeError, ValueError):
        return None
    return number if math.isfinite(number) else None


def baseline_targets(room: dict[str, Any], hour: int) -> tuple[float | None, float | None]:
    """Comfort target by day, eco target by night, per side the room can run.

    The day/night split is fixed (07:00-22:00 comfort) rather than the user's
    own schedule: the baseline is a plain programmable thermostat, not a copy
    of the control plan being measured.
    """
    mode = str(room.get("climate_mode") or "auto")
    if mode not in CLIMATE_CONTROL_MODES:
        return None, None
    devices = [d for d in room.get("devices") or [] if isinstance(d, dict)]
    has_trv = any(d.get("type") == "trv" for d in devices)
    has_ac = any(d.get("type") == "ac" for d in devices)
    is_day = SAVINGS_DAY_START_HOUR <= hour < SAVINGS_NIGHT_START_HOUR
    comfort_heat = _safe_float(room.get("comfort_heat", room.get("comfort_temp")))
    comfort_cool = _safe_float(room.get("comfort_cool"))
    eco_heat = _safe_float(room.get("eco_heat", room.get("eco_temp")))
    eco_cool = _safe_float(room.get("eco_cool"))

    heat = comfort_heat if is_day else eco_heat
    cool = comfort_cool if is_day else eco_cool
    heat = heat if heat is not None else DEFAULT_COMFORT_HEAT if is_day else DEFAULT_ECO_HEAT
    cool = cool if cool is not None else DEFAULT_COMFORT_COOL if is_day else DEFAULT_ECO_COOL

    if mode == CLIMATE_MODE_HEAT_ONLY or not has_ac:
        cool = None
    if mode == CLIMATE_MODE_COOL_ONLY or not (has_trv or has_ac):
        heat = None
    return heat, cool


def simulate_thermostat(
    model: Any,
    *,
    temp: float,
    t_out: float,
    dt_minutes: float,
    target_heat: float | None,
    target_cool: float | None,
    on_mode: str = "",
    q_solar: float = 0.0,
    q_occupancy: float = 0.0,
    q_aux: float = 0.0,
    q_interior: float = 0.0,
    deadband: float = SAVINGS_THERMOSTAT_DEADBAND_K,
) -> tuple[float, str, float]:
    """One thermostat step.

    Returns ``(new_temp, mode, q_active)`` where *mode* is ``"heat"``,
    ``"cool"`` or ``""`` and *q_active* is the signed model-normalized drive
    (K/h with C=1, the unit the thermal model uses). The thermostat runs at the
    learned capacity until the target is reached, then idles.
    """
    mode = on_mode if on_mode in ("heat", "cool") else ""
    if mode == "heat" and (target_heat is None or temp >= target_heat):
        mode = ""
    elif mode == "cool" and (target_cool is None or temp <= target_cool):
        mode = ""
    if not mode:
        if target_heat is not None and temp <= target_heat - deadband:
            mode = "heat"
        elif target_cool is not None and temp >= target_cool + deadband:
            mode = "cool"

    q_active = 0.0
    if mode == "heat":
        capacity = max(0.0, model.delivered_heat_w(t_out))
        q = min(max(0.0, model.Q_heat), capacity)
        if q <= 0.0:
            mode, q_active = "", 0.0
        else:
            q_active = q
    elif mode == "cool":
        capacity = max(0.0, model.delivered_cool_w(t_out))
        q = min(max(0.0, model.Q_cool), capacity)
        if q <= 0.0:
            mode, q_active = "", 0.0
        else:
            q_active = -q

    new_temp = model.predict(
        temp,
        t_out,
        q_active,
        dt_minutes,
        q_solar=q_solar,
        q_occupancy=q_occupancy,
        q_aux=q_aux,
        q_interior=q_interior,
    )
    return new_temp, mode, q_active


def device_specs(room: dict[str, Any], settings: dict[str, Any], device_type: str) -> dict[str, Any]:
    """Nameplate specs for the room's first device of *device_type* with any."""
    for dev in room.get("devices") or []:
        if not isinstance(dev, dict) or dev.get("type") != device_type:
            continue
        specs = {key: dev[key] for key in DEVICE_SPEC_KEYS if dev.get(key) not in (None, "")}
        entity_id = str(dev.get("entity_id") or "")
        for group in settings.get("compressor_groups") or []:
            if not isinstance(group, dict) or entity_id not in (group.get("members") or []):
                continue
            specs.update(
                {
                    key: group[key]
                    for key in COMPRESSOR_GROUP_SPEC_KEYS
                    if group.get(key) not in (None, "")
                }
            )
            break
        if specs:
            return specs
    return {}


def baseline_specs(room: dict[str, Any], settings: dict[str, Any], mode: str) -> dict[str, Any]:
    """The device a plain thermostat would run: thermostats for heat, AC for cool."""
    if mode == "cool":
        return device_specs(room, settings, "ac")
    has_trv = any(
        isinstance(dev, dict) and dev.get("type") == "trv" for dev in room.get("devices") or []
    )
    if has_trv:
        return device_specs(room, settings, "trv")
    return device_specs(room, settings, "ac")


def actual_specs(
    room: dict[str, Any],
    settings: dict[str, Any],
    mode: str,
    active_heat_sources: str | None,
) -> dict[str, Any]:
    """The device that supplied the delivered heat in this cycle."""
    if mode == "cool":
        return device_specs(room, settings, "ac")
    if active_heat_sources in ("secondary", "both"):
        specs = device_specs(room, settings, "ac")
        if specs:
            return specs
    if active_heat_sources == "primary":
        specs = device_specs(room, settings, "trv")
        if specs:
            return specs
    return baseline_specs(room, settings, "heat")


class SavingsTracker:
    """Persistent lifetime savings with a rolling daily window."""

    def __init__(self) -> None:
        self._started: str = ""
        self._days: dict[str, dict[str, float]] = {}
        self._total_actual: float = 0.0
        self._total_baseline: float = 0.0
        # Shadow thermostat state per room: {area: {"temp": float, "mode": "heat"|"cool"|""}}
        self._baseline: dict[str, dict[str, Any]] = {}
        self.dirty = False

    # ------------------------------------------------------------ persistence

    def load_state(self, state: Any) -> None:
        """Restore from the persisted settings entry, ignoring malformed rows."""
        self._started = ""
        self._days = {}
        self._total_actual = 0.0
        self._total_baseline = 0.0
        self._baseline = {}
        if not isinstance(state, dict):
            return
        started = state.get("started")
        if isinstance(started, str):
            try:
                date.fromisoformat(started)
            except ValueError:
                started = ""
            self._started = started
        days = state.get("days")
        if isinstance(days, dict):
            for day, row in days.items():
                if not isinstance(day, str) or not isinstance(row, dict):
                    continue
                try:
                    date.fromisoformat(day)
                except ValueError:
                    continue
                parsed = {field: _safe_float(row.get(field)) for field in _DAY_FIELDS}
                if any(parsed[field] is None for field in _DAY_FIELDS):
                    continue
                self._days[day] = {field: float(parsed[field]) for field in _DAY_FIELDS}
        self._total_actual = _safe_float(state.get("total_actual")) or 0.0
        self._total_baseline = _safe_float(state.get("total_baseline")) or 0.0
        baseline = state.get("baseline")
        if isinstance(baseline, dict):
            for area_id, row in baseline.items():
                if not isinstance(area_id, str) or not isinstance(row, dict):
                    continue
                temp = _safe_float(row.get("temp"))
                mode = row.get("mode") if row.get("mode") in ("heat", "cool", "") else ""
                if temp is not None:
                    self._baseline[area_id] = {"temp": temp, "mode": mode}

    def _prune_days(self, now: float | None = None) -> None:
        today = _local_date(now if now is not None else time.time())
        cutoff = today - timedelta(days=SAVINGS_HISTORY_DAYS)
        for day in list(self._days):
            if date.fromisoformat(day) < cutoff:
                del self._days[day]

    def to_dict(self, now: float | None = None) -> dict[str, Any]:
        self._prune_days(now)
        return {
            "started": self._started,
            "days": {day: dict(row) for day, row in sorted(self._days.items())},
            "total_actual": self._total_actual,
            "total_baseline": self._total_baseline,
            "baseline": {area: dict(row) for area, row in self._baseline.items()},
        }

    # ----------------------------------------------------------- accumulation

    def record(self, now: float, actual_cost: float, baseline_cost: float) -> None:
        """Add one cycle's two cost sides. Non-finite values are ignored."""
        if not (math.isfinite(actual_cost) and math.isfinite(baseline_cost)):
            return
        day = _local_date(now).isoformat()
        if not self._started:
            self._started = day
        row = self._days.setdefault(day, dict.fromkeys(_DAY_FIELDS, 0.0))
        row["actual"] += actual_cost
        row["baseline"] += baseline_cost
        row["saved"] = row["baseline"] - row["actual"]
        self._total_actual += actual_cost
        self._total_baseline += baseline_cost
        self.dirty = True

    def get_baseline(self, area_id: str) -> dict[str, Any] | None:
        row = self._baseline.get(area_id)
        return dict(row) if row is not None else None

    def set_baseline(self, area_id: str, temp: float, mode: str) -> None:
        if not math.isfinite(temp):
            return
        self._baseline[area_id] = {"temp": temp, "mode": mode if mode in ("heat", "cool") else ""}

    def clear_baseline(self) -> None:
        if self._baseline:
            self._baseline = {}
            self.dirty = True

    def prune_baseline(self, areas: set[str]) -> None:
        for area_id in list(self._baseline):
            if area_id not in areas:
                del self._baseline[area_id]

    # --------------------------------------------------------------- report

    def snapshot(self, now: float | None = None) -> dict[str, Any]:
        """Lifetime totals, trailing-year projection and tracking age."""
        ts = now if now is not None else time.time()
        today = _local_date(ts)
        tracked_days = 0
        if self._started:
            try:
                tracked_days = max(0, (today - date.fromisoformat(self._started)).days + 1)
            except ValueError:
                tracked_days = 0

        projected: float | None = None
        if self._started:
            try:
                first = date.fromisoformat(self._started)
            except ValueError:
                first = today
            cutoff = today - timedelta(days=SAVINGS_HISTORY_DAYS)
            start = max(first, cutoff)
            yesterday = today - timedelta(days=1)
            span_days = (yesterday - start).days + 1
            if span_days >= SAVINGS_MIN_PROJECTION_DAYS:
                saved = sum(
                    row["saved"]
                    for day_str, row in self._days.items()
                    if start <= date.fromisoformat(day_str) <= yesterday
                )
                projected = saved / span_days * 365.0

        lifetime_saved = self._total_baseline - self._total_actual
        return {
            "available": tracked_days > 0,
            "lifetime_saved": round(lifetime_saved, 2),
            "lifetime_actual": round(self._total_actual, 2),
            "lifetime_baseline": round(self._total_baseline, 2),
            "projected_year": round(projected, 2) if projected is not None else None,
            "tracked_days": tracked_days,
        }
