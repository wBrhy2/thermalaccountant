"""Scenario summaries and bounded uncertainty ranges."""

from __future__ import annotations

import copy
import math
from dataclasses import dataclass
from typing import Any

from . import reasons
from .engine import simulate
from .models import (
    AirflowNetwork,
    OpeningState,
    ProductRange,
    ScenarioConfig,
    ScenarioSummary,
    SimulationResult,
    WeatherStep,
    ZoneState,
)
from .openings import OPENING_CD_DEFAULTS
from .wind import DEFAULT_SHELTER


@dataclass
class _Metrics:
    energy_kwh: float | None
    cost: float | None
    comfort_degree_hours: float | None
    peak_kw: float | None
    condensation: float | None
    air_quality_ppm: float | None
    reasons: list[str]
    missing: list[str]
    confidence: str
    energy_reason: str | None = None
    cost_reason: str | None = None
    comfort_reason: str | None = None
    peak_reason: str | None = None
    cond_reason: str | None = None
    aq_reason: str | None = None


def _metrics(result: SimulationResult, scenario: ScenarioConfig) -> _Metrics:
    if not result.active or not result.steps:
        reason = reasons.MISSING_INDOOR_TEMP
        return _Metrics(
            None,
            None,
            None,
            None,
            None,
            None,
            [reason],
            [reason],
            "low",
            reason,
            reason,
            reason,
            reason,
            reason,
            reason,
        )
    steps = result.steps
    all_reasons: set[str] = set(result.model_reasons)
    all_missing: set[str] = set()
    fallback = False
    for step in steps:
        all_reasons.update(step.diagnostics.missing)
        all_missing.update(step.diagnostics.missing)
        if step.diagnostics.fallback:
            fallback = True
            all_reasons.add(step.diagnostics.reason or reasons.SOLVER_NOT_CONVERGED)

    # Energy: electrical when conditioning is modelled, otherwise the absolute
    # sensible airflow heat exchanged over the horizon.
    thermal_heating_j = 0.0
    thermal_cooling_j = 0.0
    airflow_j = 0.0
    for step in steps:
        for z in step.zones.values():
            thermal_heating_j += max(z.heating_energy_j, 0.0)
            thermal_cooling_j += max(z.cooling_energy_j, 0.0)
            airflow_j += abs(z.sensible_net_w) * step.dt_s
    if scenario.conditioning:
        electrical_j = thermal_heating_j / max(scenario.heating_cop, 0.1) + thermal_cooling_j / max(
            scenario.cooling_cop, 0.1
        )
        energy_kwh: float | None = electrical_j / 3.6e6
        energy_reason = None
    else:
        energy_kwh = airflow_j / 3.6e6
        energy_reason = None

    # Cost needs a tariff on every step.
    cost: float | None = None
    cost_reason: str | None = None
    if not scenario.conditioning:
        cost_reason = reasons.NO_CONDITIONING_MODEL
    else:
        total_cost = 0.0
        missing_tariff = False
        for step in steps:
            if step.weather.tariff_per_kwh is None or not math.isfinite(step.weather.tariff_per_kwh):
                missing_tariff = True
                break
            step_heat = sum(max(z.heating_energy_j, 0.0) for z in step.zones.values())
            step_cool = sum(max(z.cooling_energy_j, 0.0) for z in step.zones.values())
            electrical_j = step_heat / max(scenario.heating_cop, 0.1) + step_cool / max(scenario.cooling_cop, 0.1)
            total_cost += electrical_j / 3.6e6 * float(step.weather.tariff_per_kwh)
        if missing_tariff:
            cost_reason = reasons.MISSING_TARIFF
        else:
            cost = total_cost

    # Comfort, peak demand, condensation and air quality.
    comfort = 0.0
    comfort_zones = 0
    peak = 0.0
    peak_available = False
    cond_values: list[float] = []
    cond_missing_surface = False
    aq_values: list[float] = []
    for step in steps:
        hours = step.dt_s / 3600.0
        for z in step.zones.values():
            if not z.available:
                continue
            comfort_zones += 1
            low_band, high_band = scenario.comfort_band_c
            if z.temp_c < low_band:
                comfort += (low_band - z.temp_c) * hours
            elif z.temp_c > high_band:
                comfort += (z.temp_c - high_band) * hours
            if scenario.conditioning:
                electrical_w = max(z.heating_energy_j, 0.0) / step.dt_s / max(scenario.heating_cop, 0.1) + max(
                    z.cooling_energy_j, 0.0
                ) / step.dt_s / max(scenario.cooling_cop, 0.1)
            else:
                electrical_w = abs(z.sensible_net_w)
            peak = max(peak, electrical_w / 1000.0)
            peak_available = True
            if z.condensation_risk is not None:
                cond_values.append(float(z.condensation_risk))
                if reasons.MISSING_SURFACE_TEMP in z.condensation_reasons:
                    cond_missing_surface = True
            if z.co2_ppm is not None:
                aq_values.append(float(z.co2_ppm))
    comfort_value = comfort if comfort_zones else None
    comfort_reason = None if comfort_zones else reasons.MISSING_INDOOR_TEMP
    if peak_available:
        peak_value = peak
        peak_reason = None
    else:
        peak_value = None
        peak_reason = reasons.MISSING_INDOOR_TEMP
    if cond_values:
        cond_value = max(cond_values)
        cond_reason = None
        if cond_missing_surface:
            all_reasons.add(reasons.MISSING_SURFACE_TEMP)
    else:
        cond_value = None
        cond_reason = reasons.MISSING_HUMIDITY
    if aq_values:
        aq_value = max(aq_values)
        aq_reason = None
    else:
        aq_value = None
        aq_reason = reasons.MISSING_CO2

    if fallback:
        confidence = "low"
    elif all_missing:
        confidence = "medium"
    else:
        confidence = "high"
    if cond_missing_surface and confidence == "high":
        confidence = "medium"
    return _Metrics(
        energy_kwh=energy_kwh,
        cost=cost,
        comfort_degree_hours=comfort_value,
        peak_kw=peak_value,
        condensation=cond_value,
        air_quality_ppm=aq_value,
        reasons=sorted(all_reasons),
        missing=sorted(all_missing),
        confidence=confidence,
        energy_reason=energy_reason,
        cost_reason=cost_reason,
        comfort_reason=comfort_reason,
        peak_reason=peak_reason,
        cond_reason=cond_reason,
        aq_reason=aq_reason,
    )


def _range(
    base: float | None,
    values: list[float | None],
    unit: str,
    confidence: str,
    reasons_list: list[str],
    reason: str | None,
) -> ProductRange:
    if base is None or reason is not None:
        return ProductRange(
            low=None,
            base=None,
            high=None,
            unit=unit,
            confidence="low",
            reasons=sorted(set(reasons_list + ([reason] if reason else []))),
            available=False,
        )
    available = [v for v in values if v is not None]
    if not available:
        available = [base]
    return ProductRange(
        low=min(available),
        base=base,
        high=max(available),
        unit=unit,
        confidence=confidence,
        reasons=sorted(set(reasons_list)),
        available=True,
    )


def scenario_summary(
    result: SimulationResult | list[SimulationResult],
    scenario: ScenarioConfig | None = None,
) -> ScenarioSummary:
    """Summarize one run or a base-plus-ensemble list with ranges."""
    scenario = scenario or ScenarioConfig()
    results = result if isinstance(result, list) else [result]
    base = results[0]
    base_metrics = _metrics(base, scenario)
    horizon_s = sum(s.dt_s for s in base.steps) if base.steps else 0.0
    energies: list[float | None] = []
    costs: list[float | None] = []
    comforts: list[float | None] = []
    peaks: list[float | None] = []
    conds: list[float | None] = []
    aqs: list[float | None] = []
    reasons_all: set[str] = set(base_metrics.reasons)
    missing_all: set[str] = set(base_metrics.missing)
    for variant in results:
        m = _metrics(variant, scenario)
        energies.append(m.energy_kwh)
        costs.append(m.cost)
        comforts.append(m.comfort_degree_hours)
        peaks.append(m.peak_kw)
        conds.append(m.condensation)
        aqs.append(m.air_quality_ppm)
        reasons_all.update(m.reasons)
        missing_all.update(m.missing)
    conf = base_metrics.confidence
    if any(m.confidence == "low" for m in (_metrics(r, scenario) for r in results)):
        conf = "low"
    summary = ScenarioSummary(
        horizon_s=horizon_s,
        energy_kwh=_range(
            base_metrics.energy_kwh,
            energies,
            "kWh",
            conf,
            base_metrics.reasons,
            base_metrics.energy_reason,
        ),
        cost=_range(
            base_metrics.cost,
            costs,
            "currency",
            conf,
            base_metrics.reasons,
            base_metrics.cost_reason,
        ),
        comfort=_range(
            base_metrics.comfort_degree_hours,
            comforts,
            "K*h",
            conf,
            base_metrics.reasons,
            base_metrics.comfort_reason,
        ),
        peak_demand_kw=_range(
            base_metrics.peak_kw,
            peaks,
            "kW",
            conf,
            base_metrics.reasons,
            base_metrics.peak_reason,
        ),
        condensation_risk=_range(
            base_metrics.condensation,
            conds,
            "0..1",
            conf,
            base_metrics.reasons,
            base_metrics.cond_reason,
        ),
        air_quality=_range(
            base_metrics.air_quality_ppm,
            aqs,
            "ppm",
            conf,
            base_metrics.reasons,
            base_metrics.aq_reason,
        ),
        confidence=conf,
        reasons=sorted(reasons_all),
        missing=sorted(missing_all),
    )
    return summary


def _adjust_state(state: OpeningState, fraction_scale: float) -> OpeningState:
    fraction = state.fraction
    if fraction is not None:
        fraction = max(0.0, min(1.0, fraction * fraction_scale))
    return OpeningState(
        state=state.state,
        fraction=fraction,
        source=state.source,
        stale=state.stale,
        measured_at=state.measured_at,
    )


def _scale_openings(provider: Any, fraction_scale: float) -> Any:
    if isinstance(provider, dict):
        scaled: dict[str, Any] = {}
        for key, value in provider.items():
            if isinstance(value, (list, tuple)):
                scaled[key] = [_adjust_state(v, fraction_scale) if isinstance(v, OpeningState) else v for v in value]
            elif isinstance(value, OpeningState):
                scaled[key] = _adjust_state(value, fraction_scale)
            else:
                scaled[key] = value
        return scaled
    if callable(provider):

        def scaled_call(index: int, path_id: str, ts: float) -> OpeningState | None:
            state = provider(index, path_id, ts)
            if isinstance(state, OpeningState):
                return _adjust_state(state, fraction_scale)
            return state

        return scaled_call
    return provider


def simulation_variants(
    network: AirflowNetwork,
    initial_zones: dict[str, ZoneState],
    weather: list[WeatherStep],
    scenario: ScenarioConfig,
    *,
    opening_states: Any = None,
    opening_state_fn: Any = None,
    max_variants: int | None = None,
) -> list[SimulationResult]:
    """Base run plus deterministic bounded uncertainty variants.

    The first result is always the base run.  Variants vary opening fraction,
    discharge, shelter, initial sensor bias and weather temperature within the
    scenario's stated ranges.
    """
    base = simulate(
        network,
        initial_zones,
        weather,
        scenario,
        opening_states=opening_states,
        opening_state_fn=opening_state_fn,
    )
    samples = scenario.uncertainty_samples
    if max_variants is not None:
        samples = min(samples, max_variants)
    if samples <= 1:
        return [base]
    op_lo, op_hi = scenario.uncertainty_opening_fraction or (0.5, 1.5)
    cd_lo, cd_hi = scenario.uncertainty_discharge or (0.8, 1.2)
    sh_lo, sh_hi = scenario.uncertainty_shelter or (0.6, 1.0)
    sensor_bias = abs(scenario.uncertainty_sensor_bias_c)
    weather_bias = abs(scenario.uncertainty_weather_temp_c)
    # Deterministic low/high corner patterns, base included as first sample.
    patterns = [
        (1.0, 1.0, 1.0, 0.0, 0.0),
        (op_lo, cd_lo, sh_lo, -1.0, -1.0),
        (op_hi, cd_hi, sh_hi, 1.0, 1.0),
        (op_lo, cd_hi, 1.0, -1.0, 1.0),
        (op_hi, cd_lo, 1.0, 1.0, -1.0),
        (1.0, cd_lo, sh_lo, -1.0, 0.0),
        (1.0, cd_hi, sh_hi, 1.0, 0.0),
        (op_lo, 1.0, sh_hi, 0.0, -1.0),
        (op_hi, 1.0, sh_lo, 0.0, 1.0),
    ]
    variants: list[SimulationResult] = [base]
    for pattern in patterns[1:samples]:
        op_scale, cd_scale, sh_scale, sensor_sign, weather_sign = pattern
        net = copy.deepcopy(network)
        for path in net.paths:
            if path.kind in ("exterior_window", "exterior_door"):
                cd_default = path.discharge_coefficient
                if cd_default is None and path.opening_type in OPENING_CD_DEFAULTS:
                    cd_default = OPENING_CD_DEFAULTS[path.opening_type]
                if cd_default is not None:
                    path.discharge_coefficient = max(0.0, min(1.0, cd_default * cd_scale))
                base_shelter = path.shelter_factor if path.shelter_factor is not None else DEFAULT_SHELTER
                path.shelter_factor = max(0.0, min(1.0, base_shelter * sh_scale))
            if path.assumed_open_fraction is not None:
                path.assumed_open_fraction = max(0.0, min(1.0, path.assumed_open_fraction * op_scale))
        zones: dict[str, ZoneState] = {}
        for zid, state in initial_zones.items():
            zones[zid] = ZoneState(
                area_id=zid,
                temp_c=state.temp_c + sensor_sign * sensor_bias,
                humidity_ratio=state.humidity_ratio,
                co2_ppm=state.co2_ppm,
                surface_temp_c=state.surface_temp_c,
                c_j_per_k=state.c_j_per_k,
                pressure_pa=state.pressure_pa,
            )
        w_variant: list[WeatherStep] = []
        for w in weather:
            w_variant.append(
                WeatherStep(
                    timestamp=w.timestamp,
                    outdoor_temp_c=w.outdoor_temp_c + weather_sign * weather_bias,
                    wind_speed_ms=w.wind_speed_ms,
                    wind_direction_deg=w.wind_direction_deg,
                    reference_height_m=w.reference_height_m,
                    wind_profile_alpha=w.wind_profile_alpha,
                    gust_speed_ms=w.gust_speed_ms,
                    rain=w.rain,
                    outdoor_humidity_ratio=w.outdoor_humidity_ratio,
                    outdoor_co2_ppm=w.outdoor_co2_ppm,
                    tariff_per_kwh=w.tariff_per_kwh,
                    forecast_sigma_c=w.forecast_sigma_c,
                    forecast_sigma_wind_ms=w.forecast_sigma_wind_ms,
                )
            )
        states = opening_states
        if isinstance(opening_states, dict):
            states = _scale_openings(opening_states, op_scale)
        fn = opening_state_fn
        if fn is not None and isinstance(opening_states, dict) is False and opening_states is None:
            # A callable provider is scaled by wrapping it.
            fn = _scale_openings(fn, op_scale)
        elif states is None and opening_states is not None and not isinstance(opening_states, dict):
            fn = _scale_openings(opening_states, op_scale)
        variants.append(
            simulate(
                net,
                zones,
                w_variant,
                scenario,
                opening_states=states,
                opening_state_fn=fn,
            )
        )
    return variants
