"""Heat-pump electrical estimates from delivered thermal output.

The model converts thermal power at one physical exterior unit into electrical
input power. It never accumulates energy, reconciles a household meter or owns
a calibration fit: those belong to the electrical accounting integration.
Calibration parameters are supplied by that consumer and stay bounded by the
schema below.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any

from .device_efficiency import (
    _active_cool_fuel,
    _active_heat_fuels,
    _aux_cutoff_c,
    _capacity_ratio,
    _cop_at,
    _partload_penalty,
)

ELECTRICAL_MODEL_VERSION = "heat-pump-electric-1"
_BTU_PER_WH = 3.412142
_FUEL_BURNING = ("gas", "oil", "propane")

CALIBRATION_SCHEMA: dict[str, dict[str, Any]] = {
    "cop_scale": {
        "default": 1.0,
        "min": 0.8,
        "max": 1.2,
        "description": "Multiplier on the nameplate COP curve.",
    },
    "part_load_scale": {
        "default": 1.0,
        "min": 0.0,
        "max": 2.0,
        "description": "Exponent applied to the existing part-load efficiency penalty.",
    },
}


@dataclass(frozen=True)
class Calibration:
    """Accepted model correction. Absent values mean the nameplate model."""

    cop_scale: float = 1.0
    part_load_scale: float = 1.0

    @classmethod
    def from_any(cls, raw: Any) -> Calibration:
        if isinstance(raw, Calibration):
            return raw
        if not isinstance(raw, dict):
            return cls()
        values: dict[str, float] = {}
        for key, spec in CALIBRATION_SCHEMA.items():
            value = raw.get(key, spec["default"])
            if isinstance(value, bool) or not isinstance(value, (int, float)):
                value = spec["default"]
            values[key] = min(max(float(value), spec["min"]), spec["max"])
        return cls(**values)

    def to_dict(self) -> dict[str, float]:
        return {"cop_scale": self.cop_scale, "part_load_scale": self.part_load_scale}


@dataclass(frozen=True)
class HeadDelivery:
    """Delivered thermal output for one active indoor head in a physical source."""

    member_id: str
    area_id: str
    delivered_w: float
    mode: str
    indoor_temp_c: float | None


@dataclass(frozen=True)
class SourceEstimate:
    """Electrical input estimate for one compressor unit or standalone unit."""

    power_w: float | None
    delivered_w: float | None
    mode: str | None
    cop: float | None
    part_load: float | None
    capacity_w: float | None
    confidence: str
    missing_inputs: list[str] = field(default_factory=list)
    calibration_applied: bool = False
    model_version: str = ELECTRICAL_MODEL_VERSION

    @property
    def available(self) -> bool:
        return self.power_w is not None

    def as_dict(self) -> dict[str, Any]:
        return {
            "power_w": round(self.power_w, 2) if self.power_w is not None else None,
            "delivered_w": round(self.delivered_w, 2) if self.delivered_w is not None else None,
            "mode": self.mode,
            "cop": round(self.cop, 3) if self.cop is not None else None,
            "part_load": round(self.part_load, 3) if self.part_load is not None else None,
            "capacity_w": round(self.capacity_w, 1) if self.capacity_w is not None else None,
            "confidence": self.confidence,
            "missing_inputs": list(self.missing_inputs),
            "calibration_applied": self.calibration_applied,
            "model_version": self.model_version,
        }


def _unavailable(mode: str | None, delivered_w: float | None, *missing: str) -> SourceEstimate:
    return SourceEstimate(
        power_w=None,
        delivered_w=delivered_w,
        mode=mode,
        cop=None,
        part_load=None,
        capacity_w=None,
        confidence="none",
        missing_inputs=list(missing),
    )


def _capacity_w(mode: str, specs: dict[str, Any], outdoor_temp_c: float) -> float | None:
    if mode == "heat":
        btu = specs.get("btu_heating") or specs.get("btu_head")
        ratio = _capacity_ratio(outdoor_temp_c, specs)
    else:
        btu = specs.get("btu_cooling")
        ratio = 1.0
    if isinstance(btu, bool) or not isinstance(btu, (int, float)) or btu <= 0:
        return None
    return float(btu) / _BTU_PER_WH * ratio


def _electric_kind(
    specs: dict[str, Any], mode: str, outdoor_temp_c: float
) -> tuple[str | None, list[str], bool]:
    """Classify the active conversion without assuming which auxiliary stage ran."""
    notes: list[str] = []
    if mode == "heat":
        heat_fuel, aux_fuel = _active_heat_fuels(specs)
        cutoff = _aux_cutoff_c(specs)
        aux_forced = bool(aux_fuel) and outdoor_temp_c <= cutoff
        if heat_fuel in _FUEL_BURNING:
            return None, ["fuel_burning_heat"], False
        if heat_fuel == "resistance":
            return "resistance", notes, False
        if heat_fuel == "heat_pump":
            if aux_forced:
                if aux_fuel == "resistance":
                    return "resistance", notes, False
                if aux_fuel in _FUEL_BURNING:
                    return None, ["fuel_burning_auxiliary"], False
            if aux_fuel:
                notes.append("auxiliary_stage_not_observed")
            return "heat_pump", notes, bool(aux_fuel)
        if heat_fuel == "":
            if aux_forced:
                if aux_fuel == "resistance":
                    return "resistance", notes, False
                return None, ["fuel_burning_auxiliary"], False
            notes.append("heat_pump_assumed")
            if aux_fuel:
                notes.append("auxiliary_stage_not_observed")
            return "heat_pump", notes, bool(aux_fuel)
        return None, ["heat_fuel_unknown"], False

    cool_fuel = _active_cool_fuel(specs)
    if cool_fuel in _FUEL_BURNING:
        return None, ["fuel_burning_cooling"], False
    if cool_fuel == "heat_pump":
        return "heat_pump", notes, False
    heat_fuel, _ = _active_heat_fuels(specs)
    if heat_fuel == "resistance" and not (specs.get("seer") or specs.get("seer2")):
        return "resistance", notes, False
    notes.append("heat_pump_assumed")
    return "heat_pump", notes, False


def estimate_electrical_power(
    *,
    mode: str | None,
    delivered_w: float | None,
    outdoor_temp_c: float | None,
    indoor_temp_c: float | None,
    specs: dict[str, Any],
    calibration: Any = None,
) -> SourceEstimate:
    """Estimate input power for one physical source at the current instant.

    ``delivered_w`` is the sum of thermal output from every active head served
    by the source. Missing inputs return no estimate. A known off state returns
    exactly zero watts.
    """
    cal = Calibration.from_any(calibration)
    cal_applied = cal != Calibration()

    if mode == "off" and (delivered_w is None or delivered_w <= 0):
        return SourceEstimate(
            power_w=0.0,
            delivered_w=0.0,
            mode="off",
            cop=None,
            part_load=None,
            capacity_w=None,
            confidence="high",
            calibration_applied=False,
        )

    if mode not in ("heat", "cool"):
        return _unavailable(mode, delivered_w, "mode")
    if delivered_w is None or delivered_w <= 0:
        return _unavailable(mode, delivered_w, "delivered_thermal_w")
    if outdoor_temp_c is None:
        return _unavailable(mode, delivered_w, "outdoor_temp_c")
    if indoor_temp_c is None:
        return _unavailable(mode, delivered_w, "indoor_temp_c")

    kind, notes, aux_ambiguous = _electric_kind(specs, mode, outdoor_temp_c)
    if kind is None:
        return _unavailable(mode, delivered_w, *notes)

    missing = list(notes)
    capacity = _capacity_w(mode, specs, outdoor_temp_c)
    part_load: float | None = None
    confidence = "low" if "heat_pump_assumed" in notes else "high"

    if kind == "resistance":
        cop = 1.0
        confidence = "high" if mode == "heat" or delivered_w > 0 else "medium"
        part_load = None
    else:
        cop = _cop_at(outdoor_temp_c, specs, indoor_temp_c, mode) * cal.cop_scale
        penalty_fn = _partload_penalty(specs)
        if capacity is None:
            missing.append("capacity_w")
            confidence = "medium" if confidence == "high" else confidence
        elif penalty_fn is not None and capacity > 0:
            part_load = min(max(delivered_w / capacity, 0.0), 1.0)
            penalty = max(penalty_fn(part_load), 0.1)
            cop = cop / (penalty**cal.part_load_scale)
            if delivered_w > capacity:
                missing.append("delivered_above_capacity")
                confidence = "medium"
        elif penalty_fn is None:
            missing.append("part_load_shape")
            confidence = "medium" if confidence == "high" else confidence
        cop = min(max(cop, 0.5), 12.0)

    if aux_ambiguous:
        confidence = "low"

    power = delivered_w / cop
    return SourceEstimate(
        power_w=power,
        delivered_w=delivered_w,
        mode=mode,
        cop=cop,
        part_load=part_load,
        capacity_w=capacity,
        confidence=confidence,
        missing_inputs=missing,
        calibration_applied=cal_applied and kind == "heat_pump",
    )


def aggregate_head_delivery(
    heads: list[HeadDelivery],
) -> tuple[str | None, float | None, float | None, list[str]]:
    """Combine room-head delivery into one physical-source demand.

    Returns mode, delivered watts, delivery-weighted indoor temperature and
    explanatory notes. Opposing modes on one compressor are not a resolvable
    physical state and return no demand.
    """
    notes: list[str] = []
    active = [head for head in heads if head.delivered_w > 0 and head.mode in ("heat", "cool")]
    if not active:
        if heads and all(head.mode == "off" for head in heads):
            return "off", 0.0, None, notes
        return None, None, None, ["mode"]

    modes = {head.mode for head in active}
    if len(modes) > 1:
        return None, None, None, ["opposing_modes"]
    mode = next(iter(modes))
    total = sum(head.delivered_w for head in active)
    weighted = sum(head.delivered_w * head.indoor_temp_c for head in active if head.indoor_temp_c is not None)
    temp_weight = sum(head.delivered_w for head in active if head.indoor_temp_c is not None)
    indoor = weighted / temp_weight if temp_weight > 0 else None
    if indoor is None:
        notes.append("indoor_temp_c")
    return mode, total, indoor, notes
