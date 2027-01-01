"""Airflow simulation engine shared by forecasts and realized backtests."""

from __future__ import annotations

import math
from collections.abc import Callable
from dataclasses import dataclass, field
from typing import Any

from . import reasons
from .models import (
    CP_AIR_J_KG_K,
    AirflowNetwork,
    MechanicalVentilation,
    OpeningPath,
    OpeningState,
    PathFlow,
    PortFlow,
    ScenarioConfig,
    SimulationResult,
    StepDiagnostics,
    StepResult,
    WeatherStep,
    ZoneResult,
    ZoneState,
)
from .openings import ResolvedOpening, resolve_opening
from .psychro import air_density, condensation_risk
from .solver import (
    PortSolution,
    PressureSolution,
    SolverFanCurve,
    SolverFixedFlow,
    SolverPort,
    SolverZone,
    solve_pressure,
)
from .transport import Flux, TransportResult, transport_step
from .wind import (
    DEFAULT_SHELTER,
    single_sided_exchange_m3_s,
    wind_pressure_pa,
    wind_speed_at_height,
)

OpeningProvider = Callable[[int, str, float], OpeningState | None]


@dataclass
class _Natural:
    path: OpeningPath
    resolved: ResolvedOpening
    flow: PathFlow
    wind_available: bool = False
    wind_reason: str | None = None
    wind_limited: bool = False
    stack_drive: bool = False
    single_sided: bool = False
    solver_ports: list[SolverPort] = field(default_factory=list)
    port_heights: dict[str, float] = field(default_factory=dict)


@dataclass
class _Infiltration:
    path_id: str
    flow: PathFlow
    port: SolverPort | None = None
    height: float = 0.0


@dataclass
class _FluxTemplate:
    flux_id: str
    path_id: str
    path_sign: float
    from_zone: str | None
    to_zone: str | None
    mass_flow_kg_s: float
    volume_flow_m3_s: float
    source_temp_c: float | None = None
    source_humidity_ratio: float | None = None
    source_co2_ppm: float | None = None


@dataclass
class _FixedJob:
    flow: PathFlow
    fixed_flows: list[SolverFixedFlow] = field(default_factory=list)
    templates: list[_FluxTemplate] = field(default_factory=list)


@dataclass
class _CurveJob:
    flow: PathFlow
    curve: SolverFanCurve


@dataclass
class _FluxMeta:
    flux_id: str
    path_id: str
    path_sign: float
    port_id: str | None = None
    port_height: float = 0.0
    port_from: str | None = None
    port_to: str | None = None
    port_mass_abs: float | None = None
    port_volume_abs: float | None = None


def _opening_provider(provider: Any) -> OpeningProvider:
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


def _base_zone_result(zone_id: str, state: ZoneState) -> ZoneResult:
    return ZoneResult(
        area_id=zone_id,
        temp_c=state.temp_c,
        temp_change_k=0.0,
        humidity_ratio=state.humidity_ratio,
        humidity_change=None,
        co2_ppm=state.co2_ppm,
        co2_change=None,
        pressure_pa=state.pressure_pa,
        condensation_risk=None,
    )


def _finite(value: Any) -> bool:
    return isinstance(value, (int, float)) and not isinstance(value, bool) and math.isfinite(float(value))


def _wind_status(
    path: OpeningPath,
    weather: WeatherStep,
    network: AirflowNetwork,
    zone_elevation_known: bool,
) -> tuple[bool, str | None]:
    speed = weather.wind_speed_ms
    if speed is None:
        return False, reasons.MISSING_WIND_SPEED
    if not _finite(speed):
        return False, reasons.NON_FINITE_INPUT
    if speed < 0.0:
        return False, reasons.OUT_OF_RANGE
    if speed == 0.0:
        return True, None
    if not network.north_calibrated or path.facade_bearing_deg is None:
        return False, reasons.UNCALIBRATED_NORTH
    if weather.wind_direction_deg is None:
        return False, reasons.MISSING_WIND_DIRECTION
    if not _finite(weather.wind_direction_deg):
        return False, reasons.NON_FINITE_INPUT
    if not zone_elevation_known:
        return False, reasons.MISSING_FLOOR_ELEVATION
    return True, None


def _mark_forced_unavailable(flow: PathFlow, reason: str) -> PathFlow:
    flow.status = reasons.STATUS_UNAVAILABLE
    flow.reason = reason
    flow.reasons = sorted(set(flow.reasons + [reason]))
    flow.mass_flow_kg_s = None
    flow.volume_flow_m3_s = None
    flow.sensible_heat_w = None
    flow.moisture_kg_s = None
    flow.latent_heat_w = None
    flow.co2_kg_s = None
    flow.ports = []
    return flow


def _mechanical_running(system: MechanicalVentilation) -> bool | None:
    if system.running is not None:
        return bool(system.running)
    if system.reported_state is not None:
        state = str(system.reported_state).lower()
        if state in ("off", "closed", "0", "false", "unavailable", "unknown"):
            return False if state in ("off", "closed", "0", "false") else None
        if state in ("on", "open", "1", "true"):
            return True
    if system.flow_m3_s is not None:
        return True
    return None


def _build_mechanical_jobs(
    network: AirflowNetwork,
    zone_states: dict[str, ZoneState],
    weather: WeatherStep,
    densities: dict[str, float],
    diagnostics: StepDiagnostics,
) -> tuple[list[_FixedJob], list[PathFlow]]:
    jobs: list[_FixedJob] = []
    flows: list[PathFlow] = []
    for system in network.mechanicals:
        kind = system.kind
        supply_zones = list(system.supply_zones)
        exhaust_zones = list(system.exhaust_zones)
        if kind == "balanced":
            if not supply_zones and exhaust_zones:
                supply_zones = list(exhaust_zones)
            if not exhaust_zones and supply_zones:
                exhaust_zones = list(supply_zones)
        elif kind == "supply":
            exhaust_zones = []
        elif kind == "exhaust":
            supply_zones = []
        if kind not in ("supply", "exhaust", "balanced") or not (supply_zones or exhaust_zones):
            flow = PathFlow(
                path_id=f"mech:{system.system_id}",
                kind="mechanical",
                status=reasons.STATUS_UNAVAILABLE,
                reason=reasons.MISSING_VENT_ZONE,
                from_zone=None,
                to_zone=None,
                mass_flow_kg_s=None,
                volume_flow_m3_s=None,
                sensible_heat_w=None,
            )
            flows.append(flow)
            diagnostics.missing.append(reasons.MISSING_VENT_ZONE)
            diagnostics.complete = False
            continue
        running = _mechanical_running(system)
        flow_rate = system.flow_m3_s
        flow_known = flow_rate is not None and _finite(flow_rate) and flow_rate >= 0.0
        if flow_rate is not None and not flow_known:
            flow_known = False
        if running is False:
            # Off is a known zero, regardless of the configured rate.
            for zone in supply_zones:
                pf = PathFlow(
                    path_id=f"mech:{system.system_id}:supply:{zone}",
                    kind="mechanical_supply",
                    status=reasons.STATUS_CLOSED,
                    reason=reasons.CLOSED,
                    from_zone=None,
                    to_zone=zone,
                    mass_flow_kg_s=0.0,
                    volume_flow_m3_s=0.0,
                    sensible_heat_w=0.0,
                    moisture_kg_s=0.0,
                    latent_heat_w=0.0,
                    co2_kg_s=0.0,
                    state_source=system.flow_source,
                )
                flows.append(pf)
            for zone in exhaust_zones:
                pf = PathFlow(
                    path_id=f"mech:{system.system_id}:exhaust:{zone}",
                    kind="mechanical_exhaust",
                    status=reasons.STATUS_CLOSED,
                    reason=reasons.CLOSED,
                    from_zone=zone,
                    to_zone=None,
                    mass_flow_kg_s=0.0,
                    volume_flow_m3_s=0.0,
                    sensible_heat_w=0.0,
                    moisture_kg_s=0.0,
                    latent_heat_w=0.0,
                    co2_kg_s=0.0,
                    state_source=system.flow_source,
                )
                flows.append(pf)
            continue
        if not flow_known:
            reason = reasons.UNKNOWN_VENT_FLOW
            for side, zones in (("supply", supply_zones), ("exhaust", exhaust_zones)):
                for zone in zones:
                    pf = PathFlow(
                        path_id=f"mech:{system.system_id}:{side}:{zone}",
                        kind=f"mechanical_{side}",
                        status=reasons.STATUS_UNAVAILABLE,
                        reason=reason,
                        from_zone=None if side == "supply" else zone,
                        to_zone=zone if side == "supply" else None,
                        mass_flow_kg_s=None,
                        volume_flow_m3_s=None,
                        sensible_heat_w=None,
                    )
                    flows.append(pf)
            diagnostics.missing.append(reason)
            diagnostics.complete = False
            continue
        if flow_rate == 0.0:
            for side, zones in (("supply", supply_zones), ("exhaust", exhaust_zones)):
                for zone in zones:
                    pf = PathFlow(
                        path_id=f"mech:{system.system_id}:{side}:{zone}",
                        kind=f"mechanical_{side}",
                        status=reasons.STATUS_CLOSED,
                        reason=reasons.CLOSED,
                        from_zone=None if side == "supply" else zone,
                        to_zone=zone if side == "supply" else None,
                        mass_flow_kg_s=0.0,
                        volume_flow_m3_s=0.0,
                        sensible_heat_w=0.0,
                        state_source=system.flow_source,
                    )
                    flows.append(pf)
            continue

        # Recovery effectiveness and exhaust reference states.
        recovery_reasons: list[str] = []
        eta_sensible = 0.0
        eta_latent = 0.0
        exhaust_temp: float | None = None
        exhaust_w: float | None = None
        if exhaust_zones:
            temps = [zone_states[z].temp_c for z in exhaust_zones if z in zone_states]
            if temps:
                exhaust_temp = sum(temps) / len(temps)
            ws = [zone_states[z].humidity_ratio for z in exhaust_zones if z in zone_states]
            if ws and all(w is not None for w in ws):
                exhaust_w = sum(float(w) for w in ws) / len(ws)
        if system.has_heat_recovery:
            if system.recovery_sensible is not None and _finite(system.recovery_sensible):
                eta_sensible = max(0.0, min(0.95, float(system.recovery_sensible)))
            else:
                recovery_reasons.append(reasons.MISSING_RECOVERY_EFFECTIVENESS)
            if exhaust_temp is None:
                recovery_reasons.append(reasons.MISSING_RECOVERY_EFFECTIVENESS)
        elif system.recovery_sensible is not None and _finite(system.recovery_sensible):
            eta_sensible = max(0.0, min(0.95, float(system.recovery_sensible)))
        if system.has_moisture_recovery:
            if system.recovery_latent is not None and _finite(system.recovery_latent):
                eta_latent = max(0.0, min(0.95, float(system.recovery_latent)))
            elif system.recovery_latent is None:
                recovery_reasons.append(reasons.MISSING_RECOVERY_EFFECTIVENESS)
            if exhaust_w is None or weather.outdoor_humidity_ratio is None:
                recovery_reasons.append(reasons.MISSING_RECOVERY_EFFECTIVENESS)
        if recovery_reasons:
            diagnostics.missing.extend(sorted(set(recovery_reasons)))
            diagnostics.complete = False
        supply_temp = weather.outdoor_temp_c
        if exhaust_temp is not None and eta_sensible > 0.0:
            supply_temp = weather.outdoor_temp_c + eta_sensible * (exhaust_temp - weather.outdoor_temp_c)
        supply_w = weather.outdoor_humidity_ratio
        if exhaust_w is not None and weather.outdoor_humidity_ratio is not None and eta_latent > 0.0:
            supply_w = weather.outdoor_humidity_ratio + eta_latent * (exhaust_w - weather.outdoor_humidity_ratio)

        # Split equally across the served zones.
        if supply_zones and kind in ("supply", "balanced"):
            share = flow_rate / len(supply_zones)
            for zone in supply_zones:
                if zone not in zone_states:
                    pf = PathFlow(
                        path_id=f"mech:{system.system_id}:supply:{zone}",
                        kind="mechanical_supply",
                        status=reasons.STATUS_UNAVAILABLE,
                        reason=reasons.MISSING_VENT_ZONE,
                        from_zone=None,
                        to_zone=zone,
                        mass_flow_kg_s=None,
                        volume_flow_m3_s=None,
                        sensible_heat_w=None,
                    )
                    flows.append(pf)
                    diagnostics.missing.append(reasons.MISSING_VENT_ZONE)
                    diagnostics.complete = False
                    continue
                mass = max(air_density(weather.outdoor_temp_c, weather.outdoor_humidity_ratio), 0.1) * share
                path_id = f"mech:{system.system_id}:supply:{zone}"
                pf = PathFlow(
                    path_id=path_id,
                    kind="mechanical_supply",
                    status=reasons.STATUS_OPEN,
                    from_zone=None,
                    to_zone=zone,
                    mass_flow_kg_s=0.0,
                    volume_flow_m3_s=0.0,
                    sensible_heat_w=0.0,
                    moisture_kg_s=0.0 if supply_w is not None else None,
                    latent_heat_w=0.0 if supply_w is not None else None,
                    co2_kg_s=0.0 if weather.outdoor_co2_ppm is not None else None,
                    effective_area_m2=None,
                    open_fraction=None,
                    state_source=system.flow_source,
                    reasons=list(recovery_reasons),
                )
                flows.append(pf)
                job = _FixedJob(flow=pf)
                job.fixed_flows.append(SolverFixedFlow(path_id, None, zone, mass))
                job.templates.append(
                    _FluxTemplate(
                        flux_id=f"{path_id}:flux",
                        path_id=path_id,
                        path_sign=1.0,
                        from_zone=None,
                        to_zone=zone,
                        mass_flow_kg_s=mass,
                        volume_flow_m3_s=share,
                        source_temp_c=supply_temp,
                        source_humidity_ratio=supply_w,
                        source_co2_ppm=weather.outdoor_co2_ppm,
                    )
                )
                jobs.append(job)
        if exhaust_zones and kind in ("exhaust", "balanced"):
            share = flow_rate / len(exhaust_zones)
            for zone in exhaust_zones:
                if zone not in zone_states:
                    pf = PathFlow(
                        path_id=f"mech:{system.system_id}:exhaust:{zone}",
                        kind="mechanical_exhaust",
                        status=reasons.STATUS_UNAVAILABLE,
                        reason=reasons.MISSING_VENT_ZONE,
                        from_zone=zone,
                        to_zone=None,
                        mass_flow_kg_s=None,
                        volume_flow_m3_s=None,
                        sensible_heat_w=None,
                    )
                    flows.append(pf)
                    diagnostics.missing.append(reasons.MISSING_VENT_ZONE)
                    diagnostics.complete = False
                    continue
                # Balanced and unbalanced fan streams use the same reference
                # density for their rated volumetric flow so a balanced system
                # does not manufacture a net house mass imbalance.
                mass = max(air_density(weather.outdoor_temp_c, weather.outdoor_humidity_ratio), 0.1) * share
                path_id = f"mech:{system.system_id}:exhaust:{zone}"
                pf = PathFlow(
                    path_id=path_id,
                    kind="mechanical_exhaust",
                    status=reasons.STATUS_OPEN,
                    from_zone=zone,
                    to_zone=None,
                    mass_flow_kg_s=0.0,
                    volume_flow_m3_s=0.0,
                    sensible_heat_w=0.0,
                    moisture_kg_s=0.0 if zone_states[zone].humidity_ratio is not None else None,
                    latent_heat_w=0.0 if zone_states[zone].humidity_ratio is not None else None,
                    co2_kg_s=0.0 if zone_states[zone].co2_ppm is not None else None,
                    state_source=system.flow_source,
                )
                flows.append(pf)
                job = _FixedJob(flow=pf)
                job.fixed_flows.append(SolverFixedFlow(path_id, zone, None, mass))
                job.templates.append(
                    _FluxTemplate(
                        flux_id=f"{path_id}:flux",
                        path_id=path_id,
                        path_sign=1.0,
                        from_zone=zone,
                        to_zone=None,
                        mass_flow_kg_s=mass,
                        volume_flow_m3_s=share,
                    )
                )
                jobs.append(job)
    return jobs, flows


def _build_fan_jobs(
    network: AirflowNetwork,
    zone_states: dict[str, ZoneState],
    densities: dict[str, float],
    diagnostics: StepDiagnostics,
) -> tuple[list[_FixedJob], list[_CurveJob], list[PathFlow]]:
    jobs: list[_FixedJob] = []
    curve_jobs: list[_CurveJob] = []
    flows: list[PathFlow] = []
    for fan in network.fans:
        if fan.kind == "ceiling":
            # A ceiling fan is a zone-internal mixing device, never a flow path.
            continue
        path_id = f"fan:{fan.fan_id}"
        running = fan.running
        if running is None and fan.reported_state is not None:
            state = str(fan.reported_state).lower()
            if state in ("off", "closed", "0", "false"):
                running = False
            elif state in ("on", "open", "1", "true"):
                running = True
        if running is False:
            pf = PathFlow(
                path_id=path_id,
                kind=f"{fan.kind}_fan",
                status=reasons.STATUS_CLOSED,
                reason=reasons.CLOSED,
                from_zone=fan.from_zone,
                to_zone=fan.to_zone,
                mass_flow_kg_s=0.0,
                volume_flow_m3_s=0.0,
                sensible_heat_w=0.0,
                moisture_kg_s=0.0,
                latent_heat_w=0.0,
                co2_kg_s=0.0,
                state_source="sensor",
            )
            flows.append(pf)
            continue
        if fan.from_zone is None or fan.to_zone is None or fan.from_zone == fan.to_zone:
            pf = PathFlow(
                path_id=path_id,
                kind=f"{fan.kind}_fan",
                status=reasons.STATUS_UNAVAILABLE,
                reason=reasons.UNKNOWN_FAN_DIRECTION,
                from_zone=fan.from_zone,
                to_zone=fan.to_zone,
                mass_flow_kg_s=None,
                volume_flow_m3_s=None,
                sensible_heat_w=None,
            )
            flows.append(pf)
            diagnostics.missing.append(reasons.UNKNOWN_FAN_DIRECTION)
            diagnostics.complete = False
            continue
        if not fan.direction_known:
            pf = PathFlow(
                path_id=path_id,
                kind=f"{fan.kind}_fan",
                status=reasons.STATUS_UNAVAILABLE,
                reason=reasons.UNKNOWN_FAN_DIRECTION,
                from_zone=fan.from_zone,
                to_zone=fan.to_zone,
                mass_flow_kg_s=None,
                volume_flow_m3_s=None,
                sensible_heat_w=None,
            )
            flows.append(pf)
            diagnostics.missing.append(reasons.UNKNOWN_FAN_DIRECTION)
            diagnostics.complete = False
            continue
        if fan.from_zone not in zone_states or fan.to_zone not in zone_states:
            pf = PathFlow(
                path_id=path_id,
                kind=f"{fan.kind}_fan",
                status=reasons.STATUS_UNAVAILABLE,
                reason=reasons.MISSING_VENT_ZONE,
                from_zone=fan.from_zone,
                to_zone=fan.to_zone,
                mass_flow_kg_s=None,
                volume_flow_m3_s=None,
                sensible_heat_w=None,
            )
            flows.append(pf)
            diagnostics.missing.append(reasons.MISSING_VENT_ZONE)
            diagnostics.complete = False
            continue
        if fan.flow_m3_s is not None and _finite(fan.flow_m3_s) and fan.flow_m3_s >= 0.0:
            q = float(fan.flow_m3_s)
            if q == 0.0:
                pf = PathFlow(
                    path_id=path_id,
                    kind=f"{fan.kind}_fan",
                    status=reasons.STATUS_CLOSED,
                    reason=reasons.CLOSED,
                    from_zone=fan.from_zone,
                    to_zone=fan.to_zone,
                    mass_flow_kg_s=0.0,
                    volume_flow_m3_s=0.0,
                    sensible_heat_w=0.0,
                )
                flows.append(pf)
                continue
            mass = max(densities.get(fan.from_zone, 1.2), 0.1) * q
            pf = PathFlow(
                path_id=path_id,
                kind=f"{fan.kind}_fan",
                status=reasons.STATUS_OPEN,
                from_zone=fan.from_zone,
                to_zone=fan.to_zone,
                mass_flow_kg_s=0.0,
                volume_flow_m3_s=0.0,
                sensible_heat_w=0.0,
                state_source="configured",
            )
            flows.append(pf)
            job = _FixedJob(flow=pf)
            job.fixed_flows.append(SolverFixedFlow(path_id, fan.from_zone, fan.to_zone, mass))
            job.templates.append(
                _FluxTemplate(
                    flux_id=f"{path_id}:flux",
                    path_id=path_id,
                    path_sign=1.0,
                    from_zone=fan.from_zone,
                    to_zone=fan.to_zone,
                    mass_flow_kg_s=mass,
                    volume_flow_m3_s=q,
                )
            )
            jobs.append(job)
            continue
        if (
            fan.fan_curve is not None
            and _finite(fan.fan_curve.free_flow_m3_s)
            and _finite(fan.fan_curve.shutoff_pressure_pa)
            and fan.fan_curve.free_flow_m3_s > 0.0
            and fan.fan_curve.shutoff_pressure_pa > 0.0
        ):
            pf = PathFlow(
                path_id=path_id,
                kind=f"{fan.kind}_fan",
                status=reasons.STATUS_OPEN,
                from_zone=fan.from_zone,
                to_zone=fan.to_zone,
                mass_flow_kg_s=0.0,
                volume_flow_m3_s=0.0,
                sensible_heat_w=0.0,
                state_source="fan_curve",
            )
            flows.append(pf)
            curve_jobs.append(
                _CurveJob(
                    flow=pf,
                    curve=SolverFanCurve(
                        path_id=path_id,
                        from_zone=fan.from_zone,
                        to_zone=fan.to_zone,
                        q_free_m3_s=float(fan.fan_curve.free_flow_m3_s),
                        shutoff_pressure_pa=float(fan.fan_curve.shutoff_pressure_pa),
                        z_m=network.zones[fan.from_zone].z_ref_m if fan.from_zone in network.zones else 0.0,
                    ),
                )
            )
            continue
        reason = reasons.UNKNOWN_FAN_FLOW
        pf = PathFlow(
            path_id=path_id,
            kind=f"{fan.kind}_fan",
            status=reasons.STATUS_UNAVAILABLE,
            reason=reason,
            from_zone=fan.from_zone,
            to_zone=fan.to_zone,
            mass_flow_kg_s=None,
            volume_flow_m3_s=None,
            sensible_heat_w=None,
        )
        flows.append(pf)
        diagnostics.missing.append(reason)
        diagnostics.complete = False
    return jobs, curve_jobs, flows


def _apply_conditioning(
    zone_id: str,
    temp_c: float,
    capacity_j_k: float,
    dt_s: float,
    scenario: ScenarioConfig,
) -> tuple[float, float, float]:
    """Return (new temp, heating J, cooling J) for ideal conditioning."""
    if not scenario.conditioning:
        return temp_c, 0.0, 0.0
    heating = 0.0
    cooling = 0.0
    if temp_c < scenario.heat_setpoint_c:
        heating = capacity_j_k * (scenario.heat_setpoint_c - temp_c)
        temp_c = scenario.heat_setpoint_c
    elif temp_c > scenario.cool_setpoint_c:
        cooling = capacity_j_k * (temp_c - scenario.cool_setpoint_c)
        temp_c = scenario.cool_setpoint_c
    return temp_c, heating, cooling


def simulate(
    network: AirflowNetwork,
    initial_zones: dict[str, ZoneState],
    weather: list[WeatherStep],
    scenario: ScenarioConfig | None = None,
    *,
    opening_states: Any = None,
    opening_state_fn: OpeningProvider | None = None,
    active: bool = True,
) -> SimulationResult:
    """Run the airflow model over weather steps.

    The same call is used for forecasts and realized history.  When ``active``
    is false the result carries no steps so a baseline forecast is unchanged.
    """
    scenario = scenario or ScenarioConfig()
    initial_results = {zid: _base_zone_result(zid, initial_zones[zid]) for zid in initial_zones if zid in network.zones}
    if not active:
        return SimulationResult(steps=[], initial_zones=initial_results, active=False)
    missing_zones = [zid for zid in network.zones if zid not in initial_zones]
    if missing_zones or not weather:
        return SimulationResult(
            steps=[],
            initial_zones=initial_results,
            model_reasons=[reasons.MISSING_INDOOR_TEMP] if missing_zones else [],
            active=True,
        )
    provider = opening_state_fn or _opening_provider(opening_states)

    zone_states = {
        zid: ZoneState(
            area_id=zid,
            temp_c=float(initial_zones[zid].temp_c),
            humidity_ratio=initial_zones[zid].humidity_ratio,
            co2_ppm=initial_zones[zid].co2_ppm,
            surface_temp_c=initial_zones[zid].surface_temp_c,
            c_j_per_k=initial_zones[zid].c_j_per_k,
            pressure_pa=float(initial_zones[zid].pressure_pa),
        )
        for zid in network.zones
    }
    steps: list[StepResult] = []
    model_reasons: list[str] = list(network.map_reasons)
    if not network.north_calibrated:
        model_reasons.append(reasons.UNCALIBRATED_NORTH)
    if not network.infiltration:
        model_reasons.append(reasons.MISSING_INFILTRATION)
    model_reasons = sorted(set(model_reasons))

    for index, weather_step in enumerate(weather[: scenario.max_steps]):
        dt_s = max(float(scenario.dt_s), 1e-6)
        densities = {
            zid: air_density(zone_states[zid].temp_c, zone_states[zid].humidity_ratio) for zid in network.zones
        }
        rho_out = air_density(weather_step.outdoor_temp_c, weather_step.outdoor_humidity_ratio)
        diagnostics = StepDiagnostics(converged=True, complete=True, missing=[])
        if not network.infiltration:
            diagnostics.missing.append(reasons.MISSING_INFILTRATION)

        # 1. Natural openings.
        naturals: list[_Natural] = []
        natural_flows: list[PathFlow] = []
        wind_unavailable_any = False
        for path in network.paths:
            state = provider(index, path.path_id, weather_step.timestamp)
            resolved = resolve_opening(
                path,
                state,
                default_assumed_open_fraction=scenario.default_assumed_open_fraction,
            )
            flow = PathFlow(
                path_id=path.path_id,
                kind=path.kind,
                status=resolved.status,
                reason=resolved.reason,
                from_zone=path.zone_a,
                to_zone=path.zone_b if path.kind != "exterior_window" and path.kind != "exterior_door" else None,
                mass_flow_kg_s=0.0
                if resolved.closed
                else (None if resolved.status == reasons.STATUS_UNAVAILABLE else 0.0),
                volume_flow_m3_s=0.0
                if resolved.closed
                else (None if resolved.status == reasons.STATUS_UNAVAILABLE else 0.0),
                sensible_heat_w=0.0
                if resolved.closed
                else (None if resolved.status == reasons.STATUS_UNAVAILABLE else 0.0),
                moisture_kg_s=0.0 if resolved.closed else None,
                latent_heat_w=0.0 if resolved.closed else None,
                co2_kg_s=0.0 if resolved.closed else None,
                effective_area_m2=resolved.effective_area_m2,
                open_fraction=resolved.open_fraction,
                state_source=resolved.state_source,
                reasons=list(resolved.reasons),
            )
            if path.kind == "interior_door" and resolved.closed and resolved.reason == reasons.CLOSED:
                flow.status = reasons.STATUS_BLOCKED
                flow.reason = reasons.BLOCKED_BY_INTERIOR_DOOR
                flow.reasons = sorted(set(flow.reasons + [flow.reason]))
            if resolved.status == reasons.STATUS_UNAVAILABLE:
                flow.mass_flow_kg_s = None
                flow.volume_flow_m3_s = None
                flow.sensible_heat_w = None
                if resolved.reason:
                    diagnostics.missing.append(resolved.reason)
                    diagnostics.complete = False
            elif resolved.reasons:
                for r in resolved.reasons:
                    if r == reasons.COMMANDED_NOT_MEASURED:
                        diagnostics.complete = False
                    diagnostics.missing.append(r)
            natural_flows.append(flow)
            if not resolved.open:
                continue
            natural = _Natural(path=path, resolved=resolved, flow=flow)
            if path.kind in ("exterior_window", "exterior_door"):
                zone = network.zones[path.zone_a]
                wind_ok, wind_reason = _wind_status(path, weather_step, network, zone.elevation_known)
                natural.wind_available = wind_ok
                natural.wind_reason = wind_reason
                natural.stack_drive = abs(zone_states[path.zone_a].temp_c - weather_step.outdoor_temp_c) > 1e-6
                if not wind_ok and wind_reason is not None:
                    wind_unavailable_any = True
                if not wind_ok and wind_reason is not None and not natural.stack_drive:
                    # Wind could move air but is unknown, and there is no stack
                    # driver that could support a stack-only forecast.
                    _mark_unavailable_flow(flow, wind_reason)
                    natural_flows[-1] = flow
                    diagnostics.missing.append(wind_reason)
                    diagnostics.complete = False
                    continue
                if not wind_ok and wind_reason is not None:
                    natural.wind_limited = True
                    flow.reasons = sorted(set(flow.reasons + [wind_reason]))
                    diagnostics.missing.append(wind_reason)
                    diagnostics.complete = False
                if wind_ok and path.shelter_factor is None:
                    flow.reasons = sorted(set(flow.reasons + [reasons.ASSUMED_SHELTER_FACTOR]))
                    diagnostics.missing.append(reasons.ASSUMED_SHELTER_FACTOR)
                if not zone.elevation_known:
                    diagnostics.missing.append(reasons.MISSING_FLOOR_ELEVATION)
            naturals.append(natural)

        wind_available = (not wind_unavailable_any) and all(
            n.wind_available for n in naturals if n.path.kind in ("exterior_window", "exterior_door")
        )
        diagnostics.wind_available = wind_available and network.north_calibrated

        # 2. Infiltration paths (model-owned, separate from learned envelope loss).
        infiltrations: list[_Infiltration] = []
        infiltration_flows: list[PathFlow] = []
        for spec in network.infiltration:
            if spec.zone_id not in network.zones:
                continue
            path_id = f"infiltration:{spec.zone_id}"
            if spec.sealed or spec.effective_area_m2 <= 0.0:
                pf = PathFlow(
                    path_id=path_id,
                    kind="infiltration",
                    status=reasons.STATUS_CLOSED,
                    reason=reasons.CLOSED,
                    from_zone=spec.zone_id,
                    to_zone=None,
                    mass_flow_kg_s=0.0,
                    volume_flow_m3_s=0.0,
                    sensible_heat_w=0.0,
                )
                infiltration_flows.append(pf)
                continue
            zone = network.zones[spec.zone_id]
            z = spec.z_m if spec.z_m is not None else zone.z_ref_m
            area_eff = max(spec.effective_area_m2, 0.0) * max(spec.discharge_coefficient, 0.0)
            pf = PathFlow(
                path_id=path_id,
                kind="infiltration",
                status=reasons.STATUS_OPEN,
                from_zone=spec.zone_id,
                to_zone=None,
                mass_flow_kg_s=0.0,
                volume_flow_m3_s=0.0,
                sensible_heat_w=0.0,
                effective_area_m2=area_eff,
                state_source="configured",
            )
            infiltration_flows.append(pf)
            port = SolverPort(
                port_id=f"{path_id}:leak",
                path_id=path_id,
                zone_a=spec.zone_id,
                zone_b=None,
                z_a=z,
                z_b=0.0,
                area_eff_m2=area_eff,
                wind_pressure_pa=0.0,
            )
            infiltrations.append(_Infiltration(path_id=path_id, flow=pf, port=port, height=z))

        # 3. Mechanical and fan jobs.
        mech_jobs, mech_flows = _build_mechanical_jobs(network, zone_states, weather_step, densities, diagnostics)
        fan_jobs, curve_jobs, fan_flows = _build_fan_jobs(network, zone_states, densities, diagnostics)
        fixed_jobs = mech_jobs + fan_jobs

        # 4. Connectivity and single-sided determination.
        parent = {zid: zid for zid in network.zones}

        def find(x: str, _parent: dict[str, str] = parent) -> str:
            while _parent[x] != x:
                _parent[x] = _parent[_parent[x]]
                x = _parent[x]
            return x

        def union(a: str, b: str | None, _parent: dict[str, str] = parent, _find=find) -> None:
            if b is None or b not in _parent:
                return
            ra, rb = _find(a), _find(b)
            if ra != rb:
                _parent[rb] = ra

        for n in naturals:
            if n.path.kind in ("interior_door", "interior_opening", "vertical_link"):
                union(n.path.zone_a, n.path.zone_b)
            # Fixed fans connect zones for pressure redistribution.
        for job in fan_jobs:
            groups = list({f.from_zone for f in job.templates} | {f.to_zone for f in job.templates})
            if len(groups) == 2:
                union(groups[0], groups[1])
        for cj in curve_jobs:
            union(cj.curve.from_zone, cj.curve.to_zone)

        components: dict[str, set[str]] = {}
        for zid in network.zones:
            components.setdefault(find(zid), set()).add(zid)

        fixed_by_comp: dict[str, float] = {}
        for root, comp in components.items():
            net = 0.0
            for job in mech_jobs + fan_jobs:
                for fixed in job.fixed_flows:
                    # Fixed flow between two zones inside one component cancels.
                    if fixed.from_zone in comp and fixed.to_zone is not None and fixed.to_zone in comp:
                        continue
                    if fixed.to_zone in comp and fixed.from_zone is not None and fixed.from_zone in comp:
                        continue
                    if fixed.from_zone in comp:
                        net += fixed.mass_flow_kg_s
                    if fixed.to_zone in comp:
                        net -= fixed.mass_flow_kg_s
            fixed_by_comp[root] = net
        for root, comp in components.items():
            exteriors = [
                n for n in naturals if n.path.kind in ("exterior_window", "exterior_door") and n.path.zone_a in comp
            ]
            if len(exteriors) == 1 and abs(fixed_by_comp.get(root, 0.0)) <= 1e-9:
                exteriors[0].single_sided = True
                diagnostics.single_sided_paths.append(exteriors[0].path.path_id)

        # 5. Build pressure ports.
        solver_ports: list[SolverPort] = []
        fixed_flows: list[SolverFixedFlow] = []
        for job in fixed_jobs:
            fixed_flows.extend(job.fixed_flows)
        fan_curves = [cj.curve for cj in curve_jobs]
        for inf in infiltrations:
            if inf.port is not None:
                solver_ports.append(inf.port)
        for n in naturals:
            path = n.path
            if path.kind in ("interior_door", "interior_opening", "vertical_link"):
                if not n.resolved.open or not n.resolved.effective_area_m2:
                    continue
                area = n.resolved.effective_area_m2
                if path.kind == "vertical_link":
                    z = path.z_link_m if path.z_link_m is not None else 0.0
                    port = SolverPort(
                        port_id=f"{path.path_id}:link",
                        path_id=path.path_id,
                        zone_a=path.zone_a,
                        zone_b=path.zone_b,
                        z_a=z,
                        z_b=z,
                        area_eff_m2=area,
                    )
                    n.solver_ports.append(port)
                    n.port_heights[port.port_id] = z
                    solver_ports.append(port)
                else:
                    z_floor = network.zones[path.zone_a].z_floor_m
                    z0 = z_floor if z_floor is not None else 0.0
                    height = path.height_m or 0.0
                    half = area / 2.0
                    for label, z in (("low", z0), ("high", z0 + height)):
                        port = SolverPort(
                            port_id=f"{path.path_id}:{label}",
                            path_id=path.path_id,
                            zone_a=path.zone_a,
                            zone_b=path.zone_b,
                            z_a=z,
                            z_b=z,
                            area_eff_m2=half,
                        )
                        n.solver_ports.append(port)
                        n.port_heights[port.port_id] = z
                        solver_ports.append(port)
                continue
            if path.kind in ("exterior_window", "exterior_door"):
                if n.single_sided:
                    continue
                if not n.resolved.effective_area_m2:
                    continue
                if path.z_port_low_a is None or path.z_port_high_a is None:
                    _mark_unavailable_flow(n.flow, reasons.MISSING_OPENING_DIMENSIONS)
                    diagnostics.missing.append(reasons.MISSING_OPENING_DIMENSIONS)
                    diagnostics.complete = False
                    continue
                half = n.resolved.effective_area_m2 / 2.0
                zone = network.zones[path.zone_a]
                for label, z in (("low", path.z_port_low_a), ("high", path.z_port_high_a)):
                    wp = 0.0
                    if n.wind_available:
                        shelter = path.shelter_factor if path.shelter_factor is not None else DEFAULT_SHELTER
                        wp = wind_pressure_pa(
                            float(weather_step.wind_speed_ms or 0.0),
                            float(weather_step.wind_direction_deg or 0.0),
                            path.facade_bearing_deg or 0.0,
                            z,
                            weather_step.reference_height_m,
                            weather_step.wind_profile_alpha,
                            rho_out,
                            shelter,
                        )
                    port = SolverPort(
                        port_id=f"{path.path_id}:{label}",
                        path_id=path.path_id,
                        zone_a=path.zone_a,
                        zone_b=None,
                        z_a=z,
                        z_b=0.0,
                        area_eff_m2=half,
                        wind_pressure_pa=wp,
                    )
                    n.solver_ports.append(port)
                    n.port_heights[port.port_id] = z
                    solver_ports.append(port)

        solver_zones = {
            zid: SolverZone(
                area_id=zid,
                rho=densities[zid],
                z_ref=network.zones[zid].z_ref_m,
            )
            for zid in network.zones
        }
        solution: PressureSolution = solve_pressure(
            solver_zones,
            solver_ports,
            fixed_flows,
            fan_curves,
            rho_out=rho_out,
            max_iterations=scenario.solver_max_iterations,
            tolerance=scenario.solver_tolerance,
        )

        if not solution.success:
            # Safe fallback: no zone state changes, no partial flows.
            fallback_diag = StepDiagnostics(
                converged=False,
                iterations=solution.iterations,
                residual=solution.residual,
                fallback=True,
                reason=solution.reason or reasons.SOLVER_NOT_CONVERGED,
                wind_available=diagnostics.wind_available,
                complete=False,
                missing=sorted(set(diagnostics.missing + [solution.reason or reasons.SOLVER_NOT_CONVERGED])),
                single_sided_paths=list(diagnostics.single_sided_paths),
                excluded_thermal_channels=[],
            )
            fallback_paths: list[PathFlow] = []
            open_runtime = {n.path.path_id: n for n in naturals}
            for pf in natural_flows:
                if pf.path_id in open_runtime and pf.status == reasons.STATUS_OPEN:
                    _mark_unavailable_flow(pf, fallback_diag.reason or reasons.SOLVER_NOT_CONVERGED)
                elif pf.status not in (reasons.STATUS_CLOSED, reasons.STATUS_BLOCKED):
                    pf.status = reasons.STATUS_UNAVAILABLE
                    pf.mass_flow_kg_s = None
                    pf.volume_flow_m3_s = None
                    pf.sensible_heat_w = None
                fallback_paths.append(pf)
            fallback_paths.extend(infiltration_flows)
            for job in fixed_jobs:
                pf = job.flow
                if pf.status == reasons.STATUS_OPEN:
                    _mark_unavailable_flow(pf, fallback_diag.reason or reasons.SOLVER_NOT_CONVERGED)
                fallback_paths.append(pf)
            for cj in curve_jobs:
                pf = cj.flow
                _mark_unavailable_flow(pf, fallback_diag.reason or reasons.SOLVER_NOT_CONVERGED)
                fallback_paths.append(pf)
            fallback_existing = {p.path_id for p in fallback_paths}
            for pf in mech_flows + fan_flows:
                if pf.path_id not in fallback_existing:
                    fallback_paths.append(pf)
                    fallback_existing.add(pf.path_id)
            fallback_zones = {
                zid: ZoneResult(
                    area_id=zid,
                    temp_c=zone_states[zid].temp_c,
                    temp_change_k=0.0,
                    humidity_ratio=zone_states[zid].humidity_ratio,
                    humidity_change=None,
                    co2_ppm=zone_states[zid].co2_ppm,
                    co2_change=None,
                    pressure_pa=zone_states[zid].pressure_pa,
                    sensible_net_w=0.0,
                    available=False,
                    reasons=[fallback_diag.reason or reasons.SOLVER_NOT_CONVERGED],
                )
                for zid in network.zones
            }
            steps.append(
                StepResult(
                    index=index,
                    timestamp=weather_step.timestamp,
                    dt_s=dt_s,
                    weather=weather_step,
                    paths=fallback_paths,
                    zones=fallback_zones,
                    diagnostics=fallback_diag,
                )
            )
            model_reasons = sorted(set(model_reasons + [fallback_diag.reason or reasons.SOLVER_NOT_CONVERGED]))
            continue

        diagnostics.iterations = solution.iterations
        diagnostics.residual = solution.residual
        diagnostics.converged = solution.converged

        # 6. Build fluxes for all moving air.
        fluxes: list[Flux] = []
        flux_meta: dict[str, _FluxMeta] = {}
        port_solutions_by_path: dict[str, list[PortSolution]] = {}
        for psol in solution.ports.values():
            port_solutions_by_path.setdefault(psol.path_id, []).append(psol)

        for n in naturals:
            path = n.path
            if n.flow.status != reasons.STATUS_OPEN:
                continue
            if n.single_sided:
                # Single-opening exchange correlation.
                zone = network.zones[path.zone_a]
                zone_temp = zone_states[path.zone_a].temp_c
                height = path.height_m or 0.0
                z_floor = zone.z_floor_m if zone.z_floor_m is not None else 0.0
                z_low = z_floor + (path.sill_m or 0.0)
                z_high = z_low + height
                wind_for_corr: float | None = None
                bearing_for_corr: float | None = None
                wind_speed_for_corr = 0.0
                if n.wind_available and weather_step.wind_direction_deg is not None:
                    wind_for_corr = float(weather_step.wind_direction_deg)
                    bearing_for_corr = path.facade_bearing_deg
                    wind_speed_for_corr = wind_speed_at_height(
                        float(weather_step.wind_speed_ms or 0.0),
                        z_high,
                        weather_step.reference_height_m,
                        weather_step.wind_profile_alpha,
                    )
                elif weather_step.wind_speed_ms is not None:
                    wind_speed_for_corr = float(weather_step.wind_speed_ms or 0.0)
                q_ex = single_sided_exchange_m3_s(
                    n.resolved.effective_area_m2 or 0.0,
                    height,
                    zone_temp,
                    weather_step.outdoor_temp_c,
                    wind_speed_for_corr,
                    wind_for_corr,
                    bearing_for_corr,
                )
                m_ex = max(rho_out, 0.1) * q_ex
                n.flow.exchange_volume_flow_m3_s = q_ex
                warmer = zone_temp >= weather_step.outdoor_temp_c
                low_flux_id = f"{path.path_id}:low:flux"
                high_flux_id = f"{path.path_id}:high:flux"
                if warmer:
                    low_from, low_to = None, path.zone_a
                    high_from, high_to = path.zone_a, None
                else:
                    low_from, low_to = path.zone_a, None
                    high_from, high_to = None, path.zone_a
                fluxes.append(
                    Flux(
                        flux_id=low_flux_id,
                        path_id=path.path_id,
                        from_zone=low_from,
                        to_zone=low_to,
                        mass_flow_kg_s=m_ex,
                        volume_flow_m3_s=q_ex,
                        port_id=f"{path.path_id}:low",
                    )
                )
                fluxes.append(
                    Flux(
                        flux_id=high_flux_id,
                        path_id=path.path_id,
                        from_zone=high_from,
                        to_zone=high_to,
                        mass_flow_kg_s=m_ex,
                        volume_flow_m3_s=q_ex,
                        port_id=f"{path.path_id}:high",
                    )
                )
                low_sign = 1.0 if low_from == path.zone_a else -1.0
                high_sign = 1.0 if high_from == path.zone_a else -1.0
                flux_meta[low_flux_id] = _FluxMeta(
                    flux_id=low_flux_id,
                    path_id=path.path_id,
                    path_sign=low_sign,
                    port_id=f"{path.path_id}:low",
                    port_height=z_low,
                    port_from=low_from,
                    port_to=low_to,
                    port_mass_abs=m_ex,
                    port_volume_abs=q_ex,
                )
                flux_meta[high_flux_id] = _FluxMeta(
                    flux_id=high_flux_id,
                    path_id=path.path_id,
                    path_sign=high_sign,
                    port_id=f"{path.path_id}:high",
                    port_height=z_high,
                    port_from=high_from,
                    port_to=high_to,
                    port_mass_abs=m_ex,
                    port_volume_abs=q_ex,
                )
            else:
                for psol in port_solutions_by_path.get(path.path_id, []):
                    from_zone = psol.from_zone
                    to_zone = psol.to_zone
                    if from_zone is None and to_zone is None:
                        # A port to outside always has one zone side.
                        continue
                    mass = abs(psol.mass_flow_kg_s)
                    volume = abs(psol.volume_flow_m3_s)
                    if mass <= 0.0:
                        continue
                    flux_id = f"{psol.port_id}:flux"
                    fluxes.append(
                        Flux(
                            flux_id=flux_id,
                            path_id=path.path_id,
                            from_zone=from_zone,
                            to_zone=to_zone,
                            mass_flow_kg_s=mass,
                            volume_flow_m3_s=volume,
                            port_id=psol.port_id,
                        )
                    )
                    # PortSolution.from_zone is the actual source. If it equals
                    # the declared zone_a, flow is positive along zone_a -> other.
                    sign = 1.0 if from_zone == path.zone_a else -1.0
                    flux_meta[flux_id] = _FluxMeta(
                        flux_id=flux_id,
                        path_id=path.path_id,
                        path_sign=sign,
                        port_id=psol.port_id,
                        port_height=psol.height_m,
                        port_from=psol.from_zone,
                        port_to=psol.to_zone,
                        port_mass_abs=mass,
                        port_volume_abs=volume,
                    )
        for inf in infiltrations:
            if inf.port is None or inf.flow.status != reasons.STATUS_OPEN:
                continue
            psol = solution.ports.get(inf.port.port_id)
            if psol is None:
                continue
            mass = abs(psol.mass_flow_kg_s)
            if mass <= 0.0:
                continue
            flux_id = f"{psol.port_id}:flux"
            fluxes.append(
                Flux(
                    flux_id=flux_id,
                    path_id=inf.path_id,
                    from_zone=psol.from_zone,
                    to_zone=psol.to_zone,
                    mass_flow_kg_s=mass,
                    volume_flow_m3_s=abs(psol.volume_flow_m3_s),
                    port_id=psol.port_id,
                )
            )
            sign = 1.0 if psol.from_zone is not None else -1.0
            flux_meta[flux_id] = _FluxMeta(
                flux_id=flux_id,
                path_id=inf.path_id,
                path_sign=sign,
                port_id=psol.port_id,
                port_height=psol.height_m,
                port_from=psol.from_zone,
                port_to=psol.to_zone,
                port_mass_abs=mass,
                port_volume_abs=abs(psol.volume_flow_m3_s),
            )

        for job in fixed_jobs:
            if job.flow.status != reasons.STATUS_OPEN:
                continue
            for template in job.templates:
                flux_id = template.flux_id
                fluxes.append(
                    Flux(
                        flux_id=flux_id,
                        path_id=template.path_id,
                        from_zone=template.from_zone,
                        to_zone=template.to_zone,
                        mass_flow_kg_s=template.mass_flow_kg_s,
                        volume_flow_m3_s=template.volume_flow_m3_s,
                        source_temp_c=template.source_temp_c,
                        source_humidity_ratio=template.source_humidity_ratio,
                        source_co2_ppm=template.source_co2_ppm,
                    )
                )
                flux_meta[flux_id] = _FluxMeta(
                    flux_id=flux_id,
                    path_id=template.path_id,
                    path_sign=template.path_sign,
                )

        for cj in curve_jobs:
            mass = solution.fans.get(cj.curve.path_id, 0.0)
            if mass <= 0.0:
                continue
            volume = mass / max(densities.get(cj.curve.from_zone, 1.2), 0.1)
            flux_id = f"{cj.curve.path_id}:flux"
            fluxes.append(
                Flux(
                    flux_id=flux_id,
                    path_id=cj.curve.path_id,
                    from_zone=cj.curve.from_zone,
                    to_zone=cj.curve.to_zone,
                    mass_flow_kg_s=mass,
                    volume_flow_m3_s=volume,
                )
            )
            flux_meta[flux_id] = _FluxMeta(
                flux_id=flux_id,
                path_id=cj.curve.path_id,
                path_sign=1.0,
            )

        # 7. Transport.
        zone_volumes = {zid: network.zones[zid].volume_m3 for zid in network.zones}
        transport: TransportResult = transport_step(
            zone_states,
            zone_volumes,
            densities,
            fluxes,
            dt_s=dt_s,
            outdoor_temp_c=weather_step.outdoor_temp_c,
            outdoor_humidity_ratio=weather_step.outdoor_humidity_ratio,
            outdoor_co2_ppm=weather_step.outdoor_co2_ppm,
        )
        for r in transport.reasons:
            diagnostics.missing.append(r)
            diagnostics.complete = False

        # 8. Conditioning and zone results.
        new_states: dict[str, ZoneState] = {}
        zone_results: dict[str, ZoneResult] = {}
        peak_air = 0.0
        conditioning_energy_by_zone: dict[str, tuple[float, float, float]] = {}
        for zid in network.zones:
            old = zone_states[zid]
            new_temp = transport.temps[zid]
            capacity = (
                float(old.c_j_per_k)
                if old.c_j_per_k is not None and old.c_j_per_k > 0.0
                else densities[zid] * zone_volumes[zid] * CP_AIR_J_KG_K
            )
            final_temp, heating_j, cooling_j = _apply_conditioning(zid, new_temp, capacity, dt_s, scenario)
            new_humidity = transport.humidity.get(zid) if transport.moisture_available else old.humidity_ratio
            new_co2 = transport.co2.get(zid) if transport.co2_available else old.co2_ppm
            old_pressure = solution.pressures.get(zid, 0.0)
            new_states[zid] = ZoneState(
                area_id=zid,
                temp_c=final_temp,
                humidity_ratio=new_humidity,
                co2_ppm=new_co2,
                surface_temp_c=old.surface_temp_c,
                c_j_per_k=old.c_j_per_k,
                pressure_pa=old_pressure,
                air_speed_m_s=old.air_speed_m_s,
                h_convection_factor=old.h_convection_factor,
            )
            condensation, cond_reason = condensation_risk(
                final_temp,
                new_humidity if transport.moisture_available else old.humidity_ratio,
                old.surface_temp_c,
            )
            cond_reasons: list[str] = []
            if cond_reason is not None:
                cond_reasons.append(cond_reason)
            zone_in = 0.0
            zone_in_total = 0.0
            for flux in fluxes:
                if flux.to_zone == zid:
                    zone_in_total += flux.volume_flow_m3_s
                    if flux.from_zone is None:
                        zone_in += flux.volume_flow_m3_s
            oaf = (zone_in / zone_in_total) if zone_in_total > 1e-12 else 0.0
            net_sensible = transport.sensible_net_w.get(zid, 0.0)
            h_change = None
            c_change = None
            if transport.moisture_available and old.humidity_ratio is not None and new_humidity is not None:
                h_change = new_humidity - old.humidity_ratio
            if transport.co2_available and old.co2_ppm is not None and new_co2 is not None:
                c_change = new_co2 - old.co2_ppm
            zone_reasons: list[str] = []
            if not transport.moisture_available:
                zone_reasons.extend(
                    r for r in transport.reasons if r in (reasons.MISSING_HUMIDITY, reasons.MISSING_OUTDOOR_HUMIDITY)
                )
            if not transport.co2_available:
                zone_reasons.extend(
                    r for r in transport.reasons if r in (reasons.MISSING_CO2, reasons.MISSING_OUTDOOR_CO2)
                )
            zone_reasons.extend(cond_reasons)
            zone_results[zid] = ZoneResult(
                area_id=zid,
                temp_c=final_temp,
                temp_change_k=final_temp - old.temp_c,
                humidity_ratio=new_humidity,
                humidity_change=h_change,
                co2_ppm=new_co2,
                co2_change=c_change,
                outdoor_air_fraction=oaf,
                pressure_pa=old_pressure,
                sensible_net_w=net_sensible,
                moisture_net_kg_s=transport.moisture_net_kg_s.get(zid),
                co2_net_kg_s=transport.co2_net_kg_s.get(zid),
                heating_energy_j=heating_j,
                cooling_energy_j=cooling_j,
                condensation_risk=condensation,
                condensation_reasons=cond_reasons,
                available=True,
                reasons=sorted(set(zone_reasons)),
            )
            peak_air = max(peak_air, abs(net_sensible))
            conditioning_energy_by_zone[zid] = (heating_j, cooling_j, capacity)

        # 9. Path flows from flux results.
        flux_q = {flux_id: transport.flux_sensible_w.get(flux_id) for flux_id in flux_meta}
        flux_moist = {fid: transport.flux_moisture_kg_s.get(fid) for fid in flux_meta}
        flux_latent = {fid: transport.flux_latent_w.get(fid) for fid in flux_meta}
        flux_co2 = {fid: transport.flux_co2_kg_s.get(fid) for fid in flux_meta}

        def _accumulate(
            path_id: str,
            _flux_meta=flux_meta,
            _flux_q=flux_q,
            _flux_moist=flux_moist,
            _flux_latent=flux_latent,
            _flux_co2=flux_co2,
            _fluxes=fluxes,
        ) -> tuple[float | None, float | None, float | None, float | None, float | None, float | None, list[PortFlow]]:
            net_mass = 0.0
            net_vol = 0.0
            net_heat: float | None = 0.0
            net_moist: float | None = 0.0
            net_latent: float | None = 0.0
            net_co2: float | None = 0.0
            ports: list[PortFlow] = []
            for fid, meta in _flux_meta.items():
                if meta.path_id != path_id:
                    continue
                sign = meta.path_sign
                if meta.port_id is not None:
                    mass = meta.port_mass_abs or 0.0
                    vol = meta.port_volume_abs or 0.0
                    net_mass += mass * sign
                    net_vol += vol * sign
                    q = _flux_q.get(fid)
                    mflux = _flux_moist.get(fid)
                    lflux = _flux_latent.get(fid)
                    cflux = _flux_co2.get(fid)
                else:
                    # Fixed jobs: orientation is in the template, mass is
                    # recovered from the flux itself.
                    q = _flux_q.get(fid)
                    mflux = _flux_moist.get(fid)
                    lflux = _flux_latent.get(fid)
                    cflux = _flux_co2.get(fid)
                    mass = 0.0
                    vol = 0.0
                    for fl in _fluxes:
                        if fl.flux_id == fid:
                            mass = fl.mass_flow_kg_s
                            vol = fl.volume_flow_m3_s
                            break
                    net_mass += mass * sign
                    net_vol += vol * sign
                if q is not None:
                    net_heat = (net_heat or 0.0) + q * sign
                else:
                    net_heat = None
                if mflux is not None:
                    net_moist = (net_moist or 0.0) + mflux * sign
                else:
                    net_moist = None
                if lflux is not None:
                    net_latent = (net_latent or 0.0) + lflux * sign
                else:
                    net_latent = None
                if cflux is not None:
                    net_co2 = (net_co2 or 0.0) + cflux * sign
                else:
                    net_co2 = None
                if meta.port_id is not None:
                    ports.append(
                        PortFlow(
                            port_id=meta.port_id,
                            height_m=meta.port_height,
                            from_zone=meta.port_from,
                            to_zone=meta.port_to,
                            mass_flow_kg_s=meta.port_mass_abs,
                            volume_flow_m3_s=meta.port_volume_abs,
                            sensible_heat_w=q,
                            moisture_kg_s=mflux,
                            latent_heat_w=lflux,
                            co2_kg_s=cflux,
                        )
                    )
            return net_mass, net_vol, net_heat, net_moist, net_latent, net_co2, ports

        final_paths: list[PathFlow] = []
        open_runtime = {n.path.path_id: n for n in naturals}
        for pf in natural_flows:
            n = open_runtime.get(pf.path_id)
            if pf.status == reasons.STATUS_OPEN:
                net_mass, net_vol, net_heat, net_moist, net_latent, net_co2, ports = _accumulate(pf.path_id)
                pf.mass_flow_kg_s = net_mass
                pf.volume_flow_m3_s = net_vol
                pf.sensible_heat_w = net_heat
                pf.moisture_kg_s = net_moist if transport.moisture_available else None
                pf.latent_heat_w = net_latent if transport.moisture_available else None
                pf.co2_kg_s = net_co2 if transport.co2_available else None
                pf.ports = ports
                if n is not None and n.single_sided and pf.exchange_volume_flow_m3_s is None:
                    pf.exchange_volume_flow_m3_s = 0.0
            final_paths.append(pf)
        for inf in infiltrations:
            pf = inf.flow
            if pf.status == reasons.STATUS_OPEN:
                net_mass, net_vol, net_heat, net_moist, net_latent, net_co2, ports = _accumulate(pf.path_id)
                pf.mass_flow_kg_s = net_mass
                pf.volume_flow_m3_s = net_vol
                pf.sensible_heat_w = net_heat
                pf.moisture_kg_s = net_moist if transport.moisture_available else None
                pf.latent_heat_w = net_latent if transport.moisture_available else None
                pf.co2_kg_s = net_co2 if transport.co2_available else None
                pf.ports = ports
            final_paths.append(pf)
        for job in fixed_jobs:
            pf = job.flow
            if pf.status == reasons.STATUS_OPEN:
                net_mass, net_vol, net_heat, net_moist, net_latent, net_co2, ports = _accumulate(pf.path_id)
                pf.mass_flow_kg_s = net_mass
                pf.volume_flow_m3_s = net_vol
                pf.sensible_heat_w = net_heat
                pf.moisture_kg_s = net_moist if transport.moisture_available else None
                pf.latent_heat_w = net_latent if transport.moisture_available else None
                pf.co2_kg_s = net_co2 if transport.co2_available else None
                pf.ports = ports
            final_paths.append(pf)
        for cj in curve_jobs:
            pf = cj.flow
            if pf.status == reasons.STATUS_OPEN:
                net_mass, net_vol, net_heat, net_moist, net_latent, net_co2, ports = _accumulate(pf.path_id)
                pf.mass_flow_kg_s = net_mass
                pf.volume_flow_m3_s = net_vol
                pf.sensible_heat_w = net_heat
                pf.moisture_kg_s = net_moist if transport.moisture_available else None
                pf.latent_heat_w = net_latent if transport.moisture_available else None
                pf.co2_kg_s = net_co2 if transport.co2_available else None
                pf.ports = ports
            final_paths.append(pf)
        # Mechanical and fan flows were already separated; append those not yet
        # present (closed/unavailable mechanical and fan paths).
        existing_ids = {p.path_id for p in final_paths}
        for pf in mech_flows + fan_flows:
            if pf.path_id not in existing_ids:
                final_paths.append(pf)

        excluded = sorted(
            {(n.path.boundary_id or n.path.path_id) for n in naturals if n.flow.status == reasons.STATUS_OPEN}
        )
        diagnostics.excluded_thermal_channels = excluded
        diagnostics.missing = sorted(set(diagnostics.missing))
        diagnostics.complete = bool(diagnostics.complete and not diagnostics.missing)
        steps.append(
            StepResult(
                index=index,
                timestamp=weather_step.timestamp,
                dt_s=dt_s,
                weather=weather_step,
                paths=final_paths,
                zones=zone_results,
                diagnostics=diagnostics,
            )
        )
        zone_states = new_states

    return SimulationResult(
        steps=steps,
        initial_zones=initial_results,
        model_reasons=model_reasons,
        active=True,
    )


def _mark_unavailable_flow(flow: PathFlow, reason: str) -> None:
    flow.status = reasons.STATUS_UNAVAILABLE
    flow.reason = reason
    flow.reasons = sorted(set(flow.reasons + [reason]))
    flow.mass_flow_kg_s = None
    flow.volume_flow_m3_s = None
    flow.sensible_heat_w = None
    flow.moisture_kg_s = None
    flow.latent_heat_w = None
    flow.co2_kg_s = None
    flow.ports = []
