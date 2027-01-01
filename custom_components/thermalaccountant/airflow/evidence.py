"""Indirect evidence, learning guards and backtest helpers.

An elevated heat transfer coefficient is a signature of air motion near
surfaces.  It is never treated as a measured flow.  It may narrow a prior,
raise or lower confidence, or point at a location to investigate.
"""

from __future__ import annotations

import math
from collections.abc import Callable
from dataclasses import dataclass, field
from typing import Any

from . import reasons
from .engine import simulate
from .models import AirflowNetwork, OpeningState, ScenarioConfig, SimulationResult, WeatherStep, ZoneState

# Indoor surface convection correlation h = h0 + c * v, valid 0..3 m/s and
# 2..25 W/m2K.  These are documented defaults; a measured relation can replace
# them without changing the evidence contract.
H_NATURAL_W_M2K = 3.0
H_SPEED_SLOPE = 3.8
H_VALID_RANGE = (2.0, 25.0)
AIR_SPEED_VALID_RANGE = (0.0, 3.0)


@dataclass
class AirSpeedEvidence:
    available: bool
    air_speed_m_s: float | None
    range_m_s: tuple[float, float] | None
    confidence: str
    reason: str | None
    is_flow_measurement: bool = False
    purpose: str = "prior_only"
    evidence: list[str] = field(default_factory=list)


def infer_air_speed_from_h(
    measured_h_w_m2k: float | None,
    baseline_h_w_m2k: float | None = None,
    *,
    h_natural: float = H_NATURAL_W_M2K,
    h_slope: float = H_SPEED_SLOPE,
) -> AirSpeedEvidence:
    """Infer an internal air-speed range from an elevated heat transfer coefficient.

    The result is always marked as indirect evidence, never a measured flow.
    """
    if measured_h_w_m2k is None or not math.isfinite(measured_h_w_m2k):
        return AirSpeedEvidence(False, None, None, "low", reasons.MISSING_HEAT_TRANSFER_COEFFICIENT, evidence=[])
    base = baseline_h_w_m2k if baseline_h_w_m2k is not None and math.isfinite(baseline_h_w_m2k) else h_natural
    excess = measured_h_w_m2k - base
    if excess <= 0.0:
        return AirSpeedEvidence(
            False,
            None,
            None,
            "low",
            reasons.INSUFFICIENT_EVIDENCE,
            evidence=["no elevation above the baseline convection coefficient"],
        )
    speed = max(0.0, min(AIR_SPEED_VALID_RANGE[1], excess / max(h_slope, 0.1)))
    confounders = abs(measured_h_w_m2k - base) * 0.5
    low = max(0.0, (excess - confounders) / max(h_slope, 0.1))
    high = min(AIR_SPEED_VALID_RANGE[1], (excess + confounders) / max(h_slope, 0.1))
    return AirSpeedEvidence(
        available=True,
        air_speed_m_s=speed,
        range_m_s=(low, high),
        confidence="low" if abs(excess) < 2.0 else "medium",
        reason=None,
        is_flow_measurement=False,
        purpose="prior_only",
        evidence=[
            "convective heat transfer coefficient above the natural baseline",
            "confounded by surface temperature, sensor bias, emissivity and furniture coverage",
        ],
    )


def attribute_learned_loss(
    learned_loss_wk: float | None,
    predicted_infiltration_wk: float | None,
    *,
    h_evidence: AirSpeedEvidence | None = None,
    envelope_conductance_wk: float | None = None,
) -> dict[str, Any]:
    """Split a learned envelope loss without double counting moving air.

    A residual is classified as convection enhancement, envelope conductance,
    or unidentified.  It is never silently folded into infiltration.
    """
    result: dict[str, Any] = {
        "learned_loss_wk": learned_loss_wk,
        "predicted_infiltration_wk": predicted_infiltration_wk,
        "envelope_conductance_wk": envelope_conductance_wk,
        "convection_enhancement_wk": None,
        "unidentified_residual_wk": None,
        "usable": False,
        "reasons": [],
    }
    if learned_loss_wk is None or not math.isfinite(learned_loss_wk):
        result["reasons"].append(reasons.MISSING_INFILTRATION)
        return result
    if predicted_infiltration_wk is None or not math.isfinite(predicted_infiltration_wk):
        result["reasons"].append(reasons.MISSING_INFILTRATION)
        return result
    residual = learned_loss_wk - predicted_infiltration_wk
    if residual < 0.0:
        residual = 0.0
        result["reasons"].append(reasons.OUT_OF_RANGE)
    result["usable"] = True
    result["unidentified_residual_wk"] = residual
    conduction = envelope_conductance_wk
    if conduction is not None and math.isfinite(conduction):
        conduction = max(0.0, min(conduction, residual))
        result["envelope_conductance_wk"] = conduction
        result["unidentified_residual_wk"] = residual - conduction
    if h_evidence is not None and h_evidence.available:
        # The heat-transfer evidence can only inform a bounded enhancement
        # prior, not a flow value.
        result["convection_enhancement_wk"] = {
            "available": True,
            "range_m_s": h_evidence.range_m_s,
            "confidence": h_evidence.confidence,
            "purpose": "prior_only",
        }
    return result


@dataclass
class DraftSuspicion:
    suspected: bool
    evidence: list[str]
    location_candidates: list[str]
    confidence: str
    reasons: list[str] = field(default_factory=list)


def assess_draft(
    wind_dependent_residual_w: float | None = None,
    local_cold_readings: list[dict[str, Any]] | None = None,
    pressure_path_hypotheses: list[dict[str, Any]] | None = None,
    *,
    poor_energy_balance_only: bool = False,
    threshold_w: float = 50.0,
) -> DraftSuspicion:
    """Draft suspicion is an investigation lead, never a diagnosis."""
    evidence: list[str] = []
    locations: list[str] = []
    if wind_dependent_residual_w is not None and math.isfinite(wind_dependent_residual_w):
        if abs(wind_dependent_residual_w) >= threshold_w:
            evidence.append(f"wind-dependent residual loss {wind_dependent_residual_w:.1f} W")
    for reading in local_cold_readings or []:
        location = str(reading.get("location") or reading.get("zone") or "unknown")
        if location not in locations:
            locations.append(location)
        evidence.append(f"local cold reading at {location}")
    for hypothesis in pressure_path_hypotheses or []:
        location = str(hypothesis.get("location") or hypothesis.get("path_id") or "unknown")
        if location not in locations:
            locations.append(location)
        evidence.append(f"pressure path hypothesis at {location}")
    if not evidence or (poor_energy_balance_only and len(evidence) < 2):
        return DraftSuspicion(
            suspected=False,
            evidence=evidence,
            location_candidates=locations,
            confidence="low",
            reasons=[reasons.INSUFFICIENT_EVIDENCE],
        )
    confidence = "medium" if len(evidence) >= 2 and locations else "low"
    return DraftSuspicion(
        suspected=True,
        evidence=evidence,
        location_candidates=locations,
        confidence=confidence,
        reasons=[],
    )


@dataclass
class DoorwayFanAdvice:
    available: bool
    direction: str | None
    from_zone: str | None
    to_zone: str | None
    evidence: list[str]
    confidence: str
    reasons: list[str] = field(default_factory=list)


def doorway_fan_advice(
    zone_a: str,
    zone_b: str,
    *,
    zone_a_high_temp_c: float | None = None,
    zone_a_low_temp_c: float | None = None,
    room_a_temp_c: float | None = None,
    room_b_temp_c: float | None = None,
    measured_comfort_difference: bool = False,
    vertical_threshold_c: float = 1.0,
    room_threshold_c: float = 1.5,
) -> DoorwayFanAdvice:
    """A doorway fan needs vertical difference or measured comfort evidence."""
    evidence: list[str] = []
    if (
        zone_a_high_temp_c is not None
        and zone_a_low_temp_c is not None
        and abs(zone_a_high_temp_c - zone_a_low_temp_c) >= vertical_threshold_c
    ):
        evidence.append(f"vertical temperature difference {zone_a_high_temp_c - zone_a_low_temp_c:.1f} K in {zone_a}")
        if zone_a_high_temp_c > zone_a_low_temp_c:
            return DoorwayFanAdvice(True, "from_high_to_low", zone_a, zone_a, evidence, "medium")
        return DoorwayFanAdvice(True, "from_low_to_high", zone_a, zone_a, evidence, "medium")
    if measured_comfort_difference:
        evidence.append("measured comfort difference between the two spaces")
    if room_a_temp_c is not None and room_b_temp_c is not None:
        if abs(room_a_temp_c - room_b_temp_c) >= room_threshold_c:
            evidence.append(
                f"room sensor difference {room_a_temp_c - room_b_temp_c:.1f} K supports mixing between rooms"
            )
        if room_a_temp_c > room_b_temp_c:
            return DoorwayFanAdvice(
                bool(measured_comfort_difference),
                "room_mixing_only" if not measured_comfort_difference else "from_a_to_b",
                zone_a,
                zone_b,
                evidence,
                "low" if not measured_comfort_difference else "medium",
                [reasons.SINGLE_SENSOR_NO_LAYER] if not measured_comfort_difference else [],
            )
        if room_b_temp_c > room_a_temp_c:
            return DoorwayFanAdvice(
                bool(measured_comfort_difference),
                "room_mixing_only" if not measured_comfort_difference else "from_b_to_a",
                zone_b,
                zone_a,
                evidence,
                "low" if not measured_comfort_difference else "medium",
                [reasons.SINGLE_SENSOR_NO_LAYER] if not measured_comfort_difference else [],
            )
    if measured_comfort_difference:
        return DoorwayFanAdvice(True, "from_a_to_b", zone_a, zone_b, evidence, "medium")
    return DoorwayFanAdvice(
        False,
        None,
        None,
        None,
        evidence,
        "low",
        [reasons.SINGLE_SENSOR_NO_LAYER],
    )


def stratification_claim(
    sensor_count: int,
    *,
    high_sensor_temp_c: float | None = None,
    low_sensor_temp_c: float | None = None,
) -> dict[str, Any]:
    """A single room sensor cannot prove a hot or cold layer."""
    if sensor_count < 2 or high_sensor_temp_c is None or low_sensor_temp_c is None:
        return {
            "available": False,
            "stratum": None,
            "reason": reasons.SINGLE_SENSOR_NO_LAYER,
            "note": "opening height may be modelled without claiming an indoor high or low spot",
        }
    delta = high_sensor_temp_c - low_sensor_temp_c
    return {
        "available": True,
        "stratum": "warmer_high" if delta > 0.5 else ("cooler_high" if delta < -0.5 else "mixed"),
        "delta_k": delta,
        "reason": None,
    }


def ceiling_fan_mixing_state(
    zone_id: str,
    air_speed_m_s: float,
    *,
    h_natural: float = H_NATURAL_W_M2K,
    h_slope: float = H_SPEED_SLOPE,
) -> dict[str, Any]:
    """Zone-internal mixing state.  Never a zone-to-zone flow path."""
    speed = max(0.0, min(AIR_SPEED_VALID_RANGE[1], float(air_speed_m_s)))
    h = h_natural + h_slope * speed
    return {
        "zone_id": zone_id,
        "air_speed_m_s": speed,
        "h_convection_w_m2k": h,
        "h_factor": h / h_natural,
        "zone_internal_only": True,
        "flow_path": None,
        "comfort_model_included": False,
    }


PRIOR_RANGES: dict[str, tuple[float, float, float]] = {
    # parameter: (default, low, high)
    "shelter_factor": (0.8, 0.3, 1.0),
    "discharge_coefficient": (0.65, 0.4, 0.85),
    "infiltration_scale": (1.0, 0.5, 2.0),
}


def fit_bounded_parameter(
    name: str,
    candidates: list[float],
    train_error: Callable[[float], float],
    holdout_error: Callable[[float], float],
    *,
    baseline_holdout_error: float | None = None,
    min_improvement: float = 0.05,
    prior_range: tuple[float, float] | None = None,
) -> dict[str, Any]:
    """Tune one documented coefficient only when held-out data improve.

    A fit that merely reproduces one room total is not enough: the caller must
    pass a held-out period and its error.  With weak data the prior is retained.
    """
    default, low, high = PRIOR_RANGES.get(name, (0.0, -math.inf, math.inf))
    if prior_range is not None:
        low, high = prior_range
    allowed = [float(c) for c in candidates if low <= float(c) <= high and math.isfinite(float(c))]
    if not allowed:
        return {
            "parameter": name,
            "value": default,
            "prior_range": [low, high],
            "accepted": False,
            "held_out_improvement": 0.0,
            "reasons": [reasons.OUT_OF_RANGE],
        }
    best = min(allowed, key=train_error)
    try:
        baseline = baseline_holdout_error if baseline_holdout_error is not None else holdout_error(default)
        held = holdout_error(best)
        improvement = (baseline - held) / baseline if baseline > 0.0 else 0.0
    except Exception:
        return {
            "parameter": name,
            "value": default,
            "prior_range": [low, high],
            "accepted": False,
            "held_out_improvement": 0.0,
            "reasons": [reasons.INSUFFICIENT_EVIDENCE],
        }
    if not math.isfinite(improvement) or improvement < min_improvement:
        return {
            "parameter": name,
            "value": default,
            "prior_range": [low, high],
            "accepted": False,
            "held_out_improvement": max(0.0, improvement) if math.isfinite(improvement) else 0.0,
            "reasons": [reasons.NO_HELD_OUT_IMPROVEMENT],
        }
    return {
        "parameter": name,
        "value": best,
        "prior_range": [low, high],
        "accepted": True,
        "held_out_improvement": improvement,
        "reasons": [],
    }


@dataclass
class BacktestResult:
    baseline_rmse_c: float | None
    airflow_rmse_c: float | None
    improved: bool
    validated: bool
    experimental: bool
    point_savings_validated: bool
    points: int
    reasons: list[str] = field(default_factory=list)


def backtest_opening_events(
    network: AirflowNetwork,
    initial_zones: dict[str, ZoneState],
    weather: list[WeatherStep],
    scenario: ScenarioConfig,
    observed_opening_timeline: list[dict[str, OpeningState]],
    observed_temp_c: list[dict[str, float]],
    *,
    min_points: int = 8,
    min_improvement: float = 0.02,
) -> BacktestResult:
    """Compare the airflow model with the current closed baseline on past events."""
    points = sum(len(row) for row in observed_temp_c)
    if points < min_points:
        return BacktestResult(
            None,
            None,
            False,
            False,
            True,
            False,
            points,
            [reasons.NOT_ENOUGH_BACKTEST_DATA],
        )
    closed = [
        {pid: OpeningState(state="closed", fraction=0.0, source="assumed") for pid in timeline}
        for timeline in observed_opening_timeline
    ]
    observed = simulate(
        network,
        initial_zones,
        weather,
        scenario,
        opening_state_fn=lambda i, p, ts: (
            observed_opening_timeline[i].get(p) if i < len(observed_opening_timeline) else None
        ),
    )
    baseline = simulate(
        network,
        initial_zones,
        weather,
        scenario,
        opening_state_fn=lambda i, p, ts: closed[i].get(p) if i < len(closed) else None,
    )
    if not observed.steps or not baseline.steps:
        return BacktestResult(None, None, False, False, True, False, points, [reasons.INSUFFICIENT_EVIDENCE])

    def rmse(result: SimulationResult) -> float:
        total = 0.0
        n = 0
        for step_index, row in enumerate(observed_temp_c[: len(result.steps)]):
            for zid, value in row.items():
                if zid not in result.steps[step_index].zones:
                    continue
                diff = result.steps[step_index].zones[zid].temp_c - value
                total += diff * diff
                n += 1
        return math.sqrt(total / n) if n else math.inf

    base_err = rmse(baseline)
    air_err = rmse(observed)
    if not (math.isfinite(base_err) and math.isfinite(air_err)):
        return BacktestResult(base_err, air_err, False, False, True, False, points, [reasons.INSUFFICIENT_EVIDENCE])
    improved = air_err < base_err * (1.0 - min_improvement)
    validated = improved
    return BacktestResult(
        baseline_rmse_c=base_err,
        airflow_rmse_c=air_err,
        improved=improved,
        validated=validated,
        experimental=not validated,
        point_savings_validated=validated,
        points=points,
        reasons=[] if validated else [reasons.NO_HELD_OUT_IMPROVEMENT],
    )
