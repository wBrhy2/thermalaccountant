"""Cyclic airflow policy as a forecast state machine, not a timetable."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass, field
from typing import Any

from . import reasons
from .engine import simulate
from .models import (
    AirflowNetwork,
    OpeningState,
    ProductRange,
    ScenarioConfig,
    ScenarioSummary,
    WeatherStep,
    ZoneResult,
    ZoneState,
)
from .summary import scenario_summary, simulation_variants

DecisionProvider = Callable[[int, str, float], OpeningState | None]


@dataclass
class CyclicPolicy:
    path_ids: list[str] = field(default_factory=list)
    open_hours: tuple[float, float] | None = None
    open_fraction: float | None = None
    min_indoor_c: float = 18.0
    max_indoor_c: float = 26.0
    emergency_close_indoor_c: float = 30.0
    min_outdoor_c: float = 12.0
    max_outdoor_c: float = 28.0
    co2_open_ppm: float = 1000.0
    co2_close_ppm: float = 800.0
    min_open_minutes: float = 10.0
    max_open_minutes: float = 120.0
    min_closed_minutes: float = 10.0
    hysteresis_c: float = 1.0
    max_wind_ms: float = 8.0
    max_gust_ms: float = 12.0
    max_condensation_risk: float = 0.5
    max_humidity_ratio: float | None = None
    rain_stop: bool = True
    manual_override: str | None = None  # None, "open" or "closed"
    sensor_stale: bool = False


@dataclass
class PolicyOutcome:
    name: str
    baseline_summary: ScenarioSummary
    proposed_summary: ScenarioSummary
    energy_saved: ProductRange
    cost_saved: ProductRange
    air_quality_improvement: ProductRange
    comfort_change: ProductRange
    outcome: str
    qualifies_as_efficiency_measure: bool
    reasons: list[str]
    events: list[dict[str, Any]]
    control_mode: str
    desired_commands: list[dict[str, Any]]
    confirmed: bool
    follow_through: str
    realized_savings_available: bool
    forecast_miss: dict[str, Any]


def _safe_open_state(policy: CyclicPolicy) -> OpeningState:
    fraction = policy.open_fraction
    if fraction is not None:
        fraction = max(0.0, min(1.0, fraction))
    return OpeningState(state="open", fraction=fraction, source="commanded")


def _closed_state(source: str = "commanded") -> OpeningState:
    return OpeningState(state="closed", fraction=0.0, source=source)


def _base_provider(provider: Any) -> DecisionProvider:
    if provider is None:
        return lambda index, path_id, ts: None
    if callable(provider):
        return provider
    if isinstance(provider, dict):

        def lookup(index: int, path_id: str, ts: float) -> OpeningState | None:
            value = provider.get(path_id)
            if isinstance(value, (list, tuple)):
                if not value:
                    return None
                return value[min(index, len(value) - 1)]
            return value

        return lookup
    return lambda index, path_id, ts: None


def _in_hours(timestamp: float, hours: tuple[float, float] | None) -> bool:
    if hours is None:
        return True
    start, end = hours
    hour = (timestamp / 3600.0) % 24.0
    if start <= end:
        return start <= hour <= end
    return hour >= start or hour <= end


def _decide(
    policy: CyclicPolicy,
    *,
    is_open: bool,
    elapsed_open_s: float,
    elapsed_closed_s: float,
    zone: ZoneResult | None,
    weather: WeatherStep,
) -> tuple[bool, list[str], bool]:
    """Return (should_open, reasons, hard_interlock)."""
    if policy.sensor_stale:
        return False, [reasons.STALE_OPENING_STATE, reasons.POLICY_SAFE_STATE], True
    if policy.manual_override == "closed":
        return False, [reasons.POLICY_MANUAL_OVERRIDE], True
    hard: list[str] = []
    if policy.rain_stop and bool(weather.rain):
        hard.append(reasons.POLICY_RAIN_INTERLOCK)
    if weather.wind_speed_ms is not None and weather.wind_speed_ms > policy.max_wind_ms:
        hard.append(reasons.POLICY_WIND_INTERLOCK)
    if weather.gust_speed_ms is not None and weather.gust_speed_ms > policy.max_gust_ms:
        hard.append(reasons.POLICY_GUST_INTERLOCK)
    if zone is not None:
        if zone.temp_c < policy.min_indoor_c:
            hard.append(reasons.POLICY_COLD_INTERLOCK)
        if zone.temp_c > policy.emergency_close_indoor_c:
            hard.append(reasons.POLICY_HOT_INTERLOCK)
        if zone.condensation_risk is not None and zone.condensation_risk > policy.max_condensation_risk:
            hard.append(reasons.POLICY_CONDENSATION_INTERLOCK)
        if (
            policy.max_humidity_ratio is not None
            and zone.humidity_ratio is not None
            and zone.humidity_ratio > policy.max_humidity_ratio
        ):
            hard.append(reasons.POLICY_HUMIDITY_INTERLOCK)
    if weather.outdoor_temp_c < policy.min_outdoor_c:
        hard.append(reasons.POLICY_COLD_INTERLOCK)
    if weather.outdoor_temp_c > policy.max_outdoor_c:
        hard.append(reasons.POLICY_HOT_INTERLOCK)
    if hard:
        return False, sorted(set(hard)), True
    if not _in_hours(weather.timestamp, policy.open_hours):
        return False, [reasons.POLICY_END_PERIOD], False

    if policy.manual_override == "open":
        return True, [reasons.POLICY_MANUAL_OVERRIDE], True

    if is_open:
        max_open_s = policy.max_open_minutes * 60.0
        if max_open_s > 0.0 and elapsed_open_s >= max_open_s:
            return False, [reasons.POLICY_MAX_OPEN_TIME], False
        co2 = zone.co2_ppm if zone is not None else None
        temp = zone.temp_c if zone is not None else None
        want_cool = (
            temp is not None and temp > policy.max_indoor_c and temp - weather.outdoor_temp_c > policy.hysteresis_c
        )
        aq_recovered = co2 is not None and co2 <= policy.co2_close_ppm
        if aq_recovered and not want_cool:
            if elapsed_open_s < policy.min_open_minutes * 60.0:
                return True, [reasons.POLICY_MIN_OPEN_TIME], False
            return False, [reasons.POLICY_AIR_QUALITY_RECOVERED], False
        if temp is not None and temp <= policy.max_indoor_c and co2 is None:
            if elapsed_open_s < policy.min_open_minutes * 60.0:
                return True, [reasons.POLICY_MIN_OPEN_TIME], False
            return False, [reasons.POLICY_HYSTERESIS], False
        return True, [], False

    # Closed: check whether an opening trigger exists.
    if policy.min_closed_minutes > 0.0 and elapsed_closed_s < policy.min_closed_minutes * 60.0:
        return False, [reasons.POLICY_MIN_CLOSED_TIME], False
    co2 = zone.co2_ppm if zone is not None else None
    temp = zone.temp_c if zone is not None else None
    aq_trigger = co2 is not None and co2 > policy.co2_open_ppm
    cooling_trigger = (
        temp is not None and temp > policy.max_indoor_c and temp - weather.outdoor_temp_c > policy.hysteresis_c
    )
    if aq_trigger or cooling_trigger:
        return True, [], False
    if co2 is not None and policy.co2_close_ppm < co2 <= policy.co2_open_ppm:
        return False, [reasons.POLICY_HYSTERESIS], False
    return False, [], False


def generate_policy_timeline(
    network: AirflowNetwork,
    initial_zones: dict[str, ZoneState],
    weather: list[WeatherStep],
    scenario: ScenarioConfig,
    policy: CyclicPolicy,
    *,
    opening_states: Any = None,
    opening_state_fn: DecisionProvider | None = None,
) -> tuple[list[dict[str, OpeningState]], list[dict[str, Any]], list[ZoneState]]:
    """Run the policy in a closed loop against the same engine one step at a time."""
    controlled = set(policy.path_ids)
    base = opening_state_fn or _base_provider(opening_states)
    paths = {p.path_id: p for p in network.paths}
    timeline: list[dict[str, OpeningState]] = []
    events: list[dict[str, Any]] = []
    states = {
        zid: ZoneState(
            area_id=zid,
            temp_c=initial_zones[zid].temp_c,
            humidity_ratio=initial_zones[zid].humidity_ratio,
            co2_ppm=initial_zones[zid].co2_ppm,
            surface_temp_c=initial_zones[zid].surface_temp_c,
            c_j_per_k=initial_zones[zid].c_j_per_k,
            pressure_pa=initial_zones[zid].pressure_pa,
        )
        for zid in network.zones
        if zid in initial_zones
    }
    open_since: dict[str, float | None] = {pid: None for pid in controlled}
    closed_since: dict[str, float] = {pid: -1e9 for pid in controlled}
    currently_open: dict[str, bool] = {pid: False for pid in controlled}
    elapsed = 0.0

    for index, w in enumerate(weather[: scenario.max_steps]):
        step_states: dict[str, OpeningState] = {}
        for pid in controlled:
            path = paths.get(pid)
            if path is None:
                continue
            zone_state = states.get(path.zone_a)
            zone_result = None
            if zone_state is not None:
                zone_result = ZoneResult(
                    area_id=path.zone_a,
                    temp_c=zone_state.temp_c,
                    temp_change_k=0.0,
                    humidity_ratio=zone_state.humidity_ratio,
                    co2_ppm=zone_state.co2_ppm,
                    condensation_risk=None,
                )
            is_open = currently_open[pid]
            opened_elapsed = (elapsed - (open_since[pid] or 0.0)) if is_open else 0.0
            closed_elapsed = (elapsed - closed_since[pid]) if not is_open else 0.0
            should_open, reason_list, hard = _decide(
                policy,
                is_open=is_open,
                elapsed_open_s=opened_elapsed,
                elapsed_closed_s=closed_elapsed,
                zone=zone_result,
                weather=w,
            )
            if should_open != is_open:
                events.append(
                    {
                        "step": index,
                        "timestamp": w.timestamp,
                        "path_id": pid,
                        "action": "open" if should_open else "close",
                        "reasons": reason_list,
                        "hard_interlock": hard,
                    }
                )
                if should_open:
                    open_since[pid] = elapsed
                    currently_open[pid] = True
                else:
                    closed_since[pid] = elapsed
                    open_since[pid] = None
                    currently_open[pid] = False
            elif reason_list:
                events.append(
                    {
                        "step": index,
                        "timestamp": w.timestamp,
                        "path_id": pid,
                        "action": "hold_open" if should_open else "hold_closed",
                        "reasons": reason_list,
                        "hard_interlock": hard,
                    }
                )
            if should_open:
                step_states[pid] = _safe_open_state(policy)
            else:
                step_states[pid] = _closed_state("assumed" if policy.sensor_stale else "commanded")
        # Keep uncontrolled paths at their supplied states.
        for pid in paths:
            if pid not in step_states:
                state = base(index, pid, w.timestamp)
                if state is not None:
                    step_states[pid] = state
        timeline.append(step_states)

        def combined_provider(i: int, pid: str, ts: float, _step=step_states) -> OpeningState | None:
            if pid in _step:
                return _step[pid]
            return base(i, pid, ts)

        step_result = simulate(
            network,
            states,
            [w],
            scenario,
            opening_state_fn=combined_provider,
        )
        if step_result.steps:
            last = step_result.steps[-1]
            if not last.diagnostics.fallback:
                new_states: dict[str, ZoneState] = {}
                for zid, old in states.items():
                    zr = last.zones[zid]
                    new_states[zid] = ZoneState(
                        area_id=zid,
                        temp_c=zr.temp_c,
                        humidity_ratio=zr.humidity_ratio,
                        co2_ppm=zr.co2_ppm,
                        surface_temp_c=old.surface_temp_c,
                        c_j_per_k=old.c_j_per_k,
                        pressure_pa=zr.pressure_pa,
                    )
                states = new_states
        elapsed += scenario.dt_s
    return timeline, events, list(states.values())


def _timeline_provider(
    timeline: list[dict[str, OpeningState]],
    base: DecisionProvider,
) -> DecisionProvider:
    def provider(index: int, path_id: str, ts: float) -> OpeningState | None:
        if 0 <= index < len(timeline) and path_id in timeline[index]:
            return timeline[index][path_id]
        return base(index, path_id, ts)

    return provider


def _closed_timeline(controlled: set[str], weather_len: int) -> list[dict[str, OpeningState]]:
    return [{pid: _closed_state("assumed") for pid in controlled} for _ in range(weather_len)]


def _paired_saving(
    baseline: ScenarioSummary,
    proposed: ScenarioSummary,
    attr: str,
    unit: str,
    confidence: str,
    reasons_list: list[str],
) -> ProductRange:
    base_obj: ProductRange = getattr(baseline, attr)
    prop_obj: ProductRange = getattr(proposed, attr)
    if not base_obj.available or not prop_obj.available:
        return ProductRange(
            low=None,
            base=None,
            high=None,
            unit=unit,
            confidence="low",
            reasons=sorted(set(base_obj.reasons + prop_obj.reasons + reasons_list)),
            available=False,
        )
    base = (base_obj.base or 0.0) - (prop_obj.base or 0.0)
    low = (base_obj.low if base_obj.low is not None else base_obj.base or 0.0) - (
        prop_obj.high if prop_obj.high is not None else prop_obj.base or 0.0
    )
    high = (base_obj.high if base_obj.high is not None else base_obj.base or 0.0) - (
        prop_obj.low if prop_obj.low is not None else prop_obj.base or 0.0
    )
    return ProductRange(
        low=min(low, high),
        base=base,
        high=max(low, high),
        unit=unit,
        confidence=confidence,
        reasons=sorted(set(base_obj.reasons + prop_obj.reasons + reasons_list)),
        available=True,
    )


def evaluate_policy(
    network: AirflowNetwork,
    initial_zones: dict[str, ZoneState],
    weather: list[WeatherStep],
    scenario: ScenarioConfig,
    policy: CyclicPolicy,
    *,
    opening_states: Any = None,
    opening_state_fn: DecisionProvider | None = None,
    opening_sensor_present: bool = False,
    actuator_opt_in: bool = False,
    include_uncertainty: bool = True,
) -> PolicyOutcome:
    """Compare the current (closed) policy with the proposed cyclic policy."""
    controlled = set(policy.path_ids)
    base = opening_state_fn or _base_provider(opening_states)
    timeline, events, _ = generate_policy_timeline(
        network,
        initial_zones,
        weather,
        scenario,
        policy,
        opening_states=opening_states,
        opening_state_fn=opening_state_fn,
    )
    proposed_provider = _timeline_provider(timeline, base)
    baseline_timeline = _closed_timeline(controlled, len(weather))
    baseline_provider = _timeline_provider(baseline_timeline, base)

    if include_uncertainty and scenario.uncertainty_samples > 1:
        baseline_results = simulation_variants(
            network,
            initial_zones,
            weather,
            scenario,
            opening_state_fn=baseline_provider,
        )
        proposed_results = simulation_variants(
            network,
            initial_zones,
            weather,
            scenario,
            opening_state_fn=proposed_provider,
        )
    else:
        baseline_results = [
            simulate(
                network,
                initial_zones,
                weather,
                scenario,
                opening_state_fn=baseline_provider,
            )
        ]
        proposed_results = [
            simulate(
                network,
                initial_zones,
                weather,
                scenario,
                opening_state_fn=proposed_provider,
            )
        ]
    baseline_summary = scenario_summary(baseline_results, scenario)
    proposed_summary = scenario_summary(proposed_results, scenario)
    reasons_all: set[str] = set(baseline_summary.reasons) | set(proposed_summary.reasons)
    conf = proposed_summary.confidence
    energy_saved = _paired_saving(baseline_summary, proposed_summary, "energy_kwh", "kWh", conf, list(reasons_all))
    cost_saved = _paired_saving(baseline_summary, proposed_summary, "cost", "currency", conf, list(reasons_all))
    aq_improvement = _paired_saving(baseline_summary, proposed_summary, "air_quality", "ppm", conf, list(reasons_all))
    comfort_change = _paired_saving(proposed_summary, baseline_summary, "comfort", "K*h", conf, list(reasons_all))

    energy_base = energy_saved.base if energy_saved.available and energy_saved.base is not None else 0.0
    cost_base = cost_saved.base if cost_saved.available and cost_saved.base is not None else None
    aq_base = aq_improvement.base if aq_improvement.available and aq_improvement.base is not None else 0.0
    if energy_base > 0.0 and (cost_base is None or cost_base > 0.0):
        if aq_base < 0.0 and energy_base <= 0.0:
            outcome = "loses_energy_for_air_quality"
        elif energy_saved.low is not None and energy_saved.low <= 0.0:
            outcome = "unproven_savings"
            qualifies = False
        else:
            outcome = "efficiency_measure"
            qualifies = True
    elif energy_base < -1e-9:
        outcome = "loses_energy_for_air_quality" if aq_base > 0.0 else "loses_energy"
        qualifies = False
    elif energy_base > 0.0 and cost_base is not None and cost_base < 0.0:
        outcome = "saves_energy_costs_more"
        qualifies = False
    else:
        outcome = "no_savings"
        qualifies = False
    if outcome == "efficiency_measure" and (not proposed_summary.energy_kwh.available or conf == "low"):
        outcome = "unproven_savings"
        qualifies = False

    # Commands are explicit outputs.  They are never assumed to have succeeded.
    commands = []
    for pid in policy.path_ids:
        path_events = [e for e in events if e["path_id"] == pid]
        last_action = path_events[-1]["action"] if path_events else "hold_closed"
        desired = "open" if last_action in ("open", "hold_open") else "closed"
        commands.append(
            {
                "path_id": pid,
                "desired_state": desired,
                "confirmed": False,
                "reason": "actuator command output only" if actuator_opt_in else "dashboard signal only",
            }
        )
    control_mode = "actuator_opt_in" if actuator_opt_in else "dashboard_signal"

    follow_through = "measured" if opening_sensor_present else "unknown"
    realized_available = bool(opening_sensor_present)
    if not opening_sensor_present:
        reasons_all.add(reasons.UNKNOWN_OPENING_FOLLOW_THROUGH)

    # Forecast miss case: the commands are not followed, so the house stays closed.
    forecast_miss = {
        "follow_through_miss": {
            "energy_saved_kwh": 0.0,
            "air_quality_improvement_ppm": 0.0,
            "outcome": "no_savings",
        },
        "uncertainty_energy_saved": [
            energy_saved.low,
            energy_saved.base,
            energy_saved.high,
        ],
        "note": "If the command is not carried out or the forecast is wrong, the saving is not realized.",
    }
    return PolicyOutcome(
        name="cyclic_airflow_policy",
        baseline_summary=baseline_summary,
        proposed_summary=proposed_summary,
        energy_saved=energy_saved,
        cost_saved=cost_saved,
        air_quality_improvement=aq_improvement,
        comfort_change=comfort_change,
        outcome=outcome,
        qualifies_as_efficiency_measure=qualifies,
        reasons=sorted(reasons_all),
        events=events,
        control_mode=control_mode,
        desired_commands=commands,
        confirmed=False,
        follow_through=follow_through,
        realized_savings_available=realized_available,
        forecast_miss=forecast_miss,
    )


def realized_savings(
    network: AirflowNetwork,
    initial_zones: dict[str, ZoneState],
    weather: list[WeatherStep],
    scenario: ScenarioConfig,
    observed_opening_timeline: list[dict[str, OpeningState]],
    controlled_path_ids: list[str],
    *,
    opening_sensor_present: bool,
    opening_states: Any = None,
) -> dict[str, Any]:
    """Realized savings need opening evidence; without it they are unavailable."""
    if not opening_sensor_present:
        return {
            "available": False,
            "reason": reasons.UNKNOWN_OPENING_FOLLOW_THROUGH,
            "follow_through": "unknown",
            "savings_kwh": None,
        }
    base = _base_provider(opening_states)
    observed_provider = _timeline_provider(observed_opening_timeline, base)
    closed = _closed_timeline(set(controlled_path_ids), len(weather))
    baseline_provider = _timeline_provider(closed, base)
    actual = simulate(network, initial_zones, weather, scenario, opening_state_fn=observed_provider)
    baseline = simulate(network, initial_zones, weather, scenario, opening_state_fn=baseline_provider)
    actual_summary = scenario_summary(actual, scenario)
    baseline_summary = scenario_summary(baseline, scenario)
    if not actual_summary.energy_kwh.available or not baseline_summary.energy_kwh.available:
        return {
            "available": False,
            "reason": reasons.INSUFFICIENT_EVIDENCE,
            "follow_through": "measured",
            "savings_kwh": None,
        }
    saved = (baseline_summary.energy_kwh.base or 0.0) - (actual_summary.energy_kwh.base or 0.0)
    return {
        "available": True,
        "reason": None,
        "follow_through": "measured",
        "savings_kwh": saved,
        "baseline": baseline_summary,
        "actual": actual_summary,
    }
