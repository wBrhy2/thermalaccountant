"""Conservative implicit transport of sensible heat, moisture and CO2."""

from __future__ import annotations

import math
from dataclasses import dataclass, field

from . import reasons
from .models import (
    CP_AIR_J_KG_K,
    LATENT_HEAT_VAPOR_J_KG,
    ZoneState,
)
from .solver import _solve_linear

CO2_MASS_PER_PPM_M3 = 1.80e-6  # kg CO2 per m3 air per ppmv


@dataclass
class Flux:
    flux_id: str
    path_id: str
    from_zone: str | None
    to_zone: str | None
    mass_flow_kg_s: float
    source_temp_c: float | None = None
    source_humidity_ratio: float | None = None
    source_co2_ppm: float | None = None
    volume_flow_m3_s: float | None = None
    port_id: str | None = None


@dataclass
class TransportResult:
    temps: dict[str, float]
    humidity: dict[str, float | None]
    co2: dict[str, float | None]
    sensible_net_w: dict[str, float]
    moisture_net_kg_s: dict[str, float | None]
    co2_net_kg_s: dict[str, float | None]
    flux_sensible_w: dict[str, float | None] = field(default_factory=dict)
    flux_moisture_kg_s: dict[str, float | None] = field(default_factory=dict)
    flux_latent_w: dict[str, float | None] = field(default_factory=dict)
    flux_co2_kg_s: dict[str, float | None] = field(default_factory=dict)
    moisture_available: bool = True
    co2_available: bool = True
    reasons: list[str] = field(default_factory=list)


def _solve_scalar(
    capacities: dict[str, float],
    old_values: dict[str, float],
    fluxes: list[Flux],
    *,
    dt_s: float,
    outside_value: float | None,
    source_attr: str | None,
    clamp_nonnegative: bool,
    flow_factor: float = 1.0,
) -> dict[str, float] | None:
    """Implicit upwind solve for one transported scalar."""
    order = list(capacities)
    index = {zid: i for i, zid in enumerate(order)}
    n = len(order)
    if n == 0:
        return {}
    a = [[0.0] * n for _ in range(n)]
    b = [0.0] * n
    for zid in order:
        i = index[zid]
        cap = max(capacities[zid], 1e-9)
        a[i][i] = cap / max(dt_s, 1e-9)
        b[i] = a[i][i] * old_values[zid]
    for flux in fluxes:
        m = max(flux.mass_flow_kg_s, 0.0) * flow_factor
        if m <= 0.0:
            continue
        src_value: float | None = None
        if source_attr is not None:
            override = getattr(flux, source_attr)
            if override is not None:
                src_value = float(override)
        if src_value is None:
            if flux.from_zone is None:
                if outside_value is None:
                    return None
                src_value = outside_value
            else:
                src_value = old_values[flux.from_zone]
        if flux.from_zone is not None and flux.from_zone in index:
            a[index[flux.from_zone]][index[flux.from_zone]] += m
        if flux.to_zone is None or flux.to_zone not in index:
            continue
        j = index[flux.to_zone]
        if flux.from_zone is not None and flux.from_zone in index:
            a[j][index[flux.from_zone]] -= m
        else:
            b[j] += m * src_value
    # Inflows from outside were already added to b; internal inflows stay in A.
    sol = _solve_linear(a, b)
    if sol is None or any(not math.isfinite(v) for v in sol):
        return None
    result: dict[str, float] = {}
    for zid, solved_value in zip(order, sol, strict=True):
        result_value = max(solved_value, 0.0) if clamp_nonnegative else solved_value
        result[zid] = result_value
    return result


def transport_step(
    zone_states: dict[str, ZoneState],
    zone_volumes: dict[str, float],
    zone_densities: dict[str, float],
    fluxes: list[Flux],
    *,
    dt_s: float,
    outdoor_temp_c: float,
    outdoor_humidity_ratio: float | None,
    outdoor_co2_ppm: float | None,
) -> TransportResult:
    """Advance zone states over one step with implicit upwind advection."""
    ids = list(zone_states)
    old_temps = {zid: zone_states[zid].temp_c for zid in ids}
    warmest = max(
        [outdoor_temp_c, *old_temps.values()] + [f.source_temp_c for f in fluxes if f.source_temp_c is not None]
    )
    coldest = min(
        [outdoor_temp_c, *old_temps.values()] + [f.source_temp_c for f in fluxes if f.source_temp_c is not None]
    )

    capacities: dict[str, float] = {}
    for zid in ids:
        state = zone_states[zid]
        if state.c_j_per_k is not None and state.c_j_per_k > 0.0:
            capacities[zid] = float(state.c_j_per_k)
        else:
            capacities[zid] = max(zone_densities.get(zid, 1.2) * zone_volumes.get(zid, 1.0) * CP_AIR_J_KG_K, 1.0)

    new_temps = _solve_scalar(
        capacities,
        old_temps,
        fluxes,
        dt_s=dt_s,
        outside_value=outdoor_temp_c,
        source_attr="source_temp_c",
        clamp_nonnegative=False,
        flow_factor=CP_AIR_J_KG_K,
    )
    reasons_out: list[str] = []
    if new_temps is None:
        # Should not happen for finite inputs; return the previous state safely.
        new_temps = dict(old_temps)
        reasons_out.append(reasons.NON_FINITE_INPUT)
    else:
        for zid, value in new_temps.items():
            new_temps[zid] = max(coldest, min(warmest, value))

    # Sensible flux terms with post-step temperatures.  The common reference
    # is the outdoor temperature so internal transfers cancel exactly and the
    # remaining external terms are the house sensible load.
    flux_sensible: dict[str, float | None] = {}
    sensible_net = {zid: 0.0 for zid in ids}
    for flux in fluxes:
        src_temp = flux.source_temp_c
        if src_temp is None:
            src_temp = outdoor_temp_c if flux.from_zone is None else new_temps[flux.from_zone]
        heat = flux.mass_flow_kg_s * CP_AIR_J_KG_K * (src_temp - outdoor_temp_c)
        flux_sensible[flux.flux_id] = heat
        if flux.to_zone is not None:
            sensible_net[flux.to_zone] += heat
        if flux.from_zone is not None:
            sensible_net[flux.from_zone] -= heat

    # Moisture transport, only when every participating state is known.
    old_humidity = {zid: zone_states[zid].humidity_ratio for zid in ids}
    moisture_available = all(v is not None for v in old_humidity.values())
    exterior_flux = any(f.from_zone is None or f.to_zone is None for f in fluxes)
    if exterior_flux and outdoor_humidity_ratio is None:
        moisture_available = False
    new_humidity: dict[str, float | None] = dict(old_humidity)
    flux_moisture: dict[str, float | None] = {f.flux_id: None for f in fluxes}
    flux_latent: dict[str, float | None] = {f.flux_id: None for f in fluxes}
    moisture_net: dict[str, float | None] = {zid: None for zid in ids}
    if moisture_available:
        capacities_h = {zid: max(zone_densities.get(zid, 1.2) * zone_volumes.get(zid, 1.0), 1e-9) for zid in ids}
        old_h = {zid: float(old_humidity[zid]) for zid in ids}
        solved = _solve_scalar(
            capacities_h,
            old_h,
            fluxes,
            dt_s=dt_s,
            outside_value=outdoor_humidity_ratio,
            source_attr="source_humidity_ratio",
            clamp_nonnegative=True,
        )
        if solved is None:
            moisture_available = False
            reasons_out.append(reasons.NON_FINITE_INPUT)
        else:
            sources = [value for value in old_h.values()]
            if outdoor_humidity_ratio is not None:
                sources.append(float(outdoor_humidity_ratio))
            sources += [f.source_humidity_ratio for f in fluxes if f.source_humidity_ratio is not None]
            lo, hi = min(sources), max(sources)
            for zid in ids:
                new_humidity[zid] = max(lo, min(hi, solved[zid]))
            moisture_net = {zid: 0.0 for zid in ids}
            w_ref = outdoor_humidity_ratio if outdoor_humidity_ratio is not None else 0.0
            for flux in fluxes:
                src_w = flux.source_humidity_ratio
                if src_w is None:
                    src_w = outdoor_humidity_ratio if flux.from_zone is None else new_humidity[flux.from_zone]
                assert src_w is not None
                m_moist = flux.mass_flow_kg_s * (src_w - w_ref)
                flux_moisture[flux.flux_id] = m_moist
                flux_latent[flux.flux_id] = m_moist * LATENT_HEAT_VAPOR_J_KG
                if flux.to_zone is not None:
                    moisture_net[flux.to_zone] += m_moist
                if flux.from_zone is not None:
                    moisture_net[flux.from_zone] -= m_moist
    else:
        reasons_out.append(
            reasons.MISSING_HUMIDITY
            if not all(v is not None for v in old_humidity.values())
            else reasons.MISSING_OUTDOOR_HUMIDITY
        )

    # CO2 transport, only when every participating concentration is known.
    old_co2 = {zid: zone_states[zid].co2_ppm for zid in ids}
    co2_available = all(v is not None for v in old_co2.values())
    if exterior_flux and outdoor_co2_ppm is None:
        co2_available = False
    new_co2: dict[str, float | None] = dict(old_co2)
    flux_co2: dict[str, float | None] = {f.flux_id: None for f in fluxes}
    co2_net: dict[str, float | None] = {zid: None for zid in ids}
    if co2_available:
        capacities_c = {zid: max(zone_densities.get(zid, 1.2) * zone_volumes.get(zid, 1.0), 1e-9) for zid in ids}
        old_c = {zid: float(old_co2[zid]) for zid in ids}
        solved_c = _solve_scalar(
            capacities_c,
            old_c,
            fluxes,
            dt_s=dt_s,
            outside_value=outdoor_co2_ppm,
            source_attr="source_co2_ppm",
            clamp_nonnegative=True,
        )
        if solved_c is None:
            co2_available = False
            reasons_out.append(reasons.NON_FINITE_INPUT)
        else:
            sources_c = [value for value in old_c.values()]
            if outdoor_co2_ppm is not None:
                sources_c.append(float(outdoor_co2_ppm))
            sources_c += [f.source_co2_ppm for f in fluxes if f.source_co2_ppm is not None]
            lo, hi = min(sources_c), max(sources_c)
            for zid in ids:
                new_co2[zid] = max(lo, min(hi, solved_c[zid]))
            co2_net = {zid: 0.0 for zid in ids}
            c_ref = outdoor_co2_ppm if outdoor_co2_ppm is not None else 0.0
            for flux in fluxes:
                src_c = flux.source_co2_ppm
                if src_c is None:
                    src_c = outdoor_co2_ppm if flux.from_zone is None else new_co2[flux.from_zone]
                assert src_c is not None
                volume = flux.volume_flow_m3_s
                if volume is None:
                    volume = flux.mass_flow_kg_s / max(zone_densities.get(flux.from_zone or "", 1.2), 1e-6)
                kg_s = abs(volume) * (src_c - c_ref) * CO2_MASS_PER_PPM_M3
                flux_co2[flux.flux_id] = kg_s
                if flux.to_zone is not None:
                    co2_net[flux.to_zone] += kg_s
                if flux.from_zone is not None:
                    co2_net[flux.from_zone] -= kg_s
    else:
        reasons_out.append(
            reasons.MISSING_CO2 if not all(v is not None for v in old_co2.values()) else reasons.MISSING_OUTDOOR_CO2
        )

    return TransportResult(
        temps=new_temps,
        humidity=new_humidity,
        co2=new_co2,
        sensible_net_w=sensible_net,
        moisture_net_kg_s=moisture_net,
        co2_net_kg_s=co2_net,
        flux_sensible_w=flux_sensible,
        flux_moisture_kg_s=flux_moisture,
        flux_latent_w=flux_latent,
        flux_co2_kg_s=flux_co2,
        moisture_available=moisture_available,
        co2_available=co2_available,
        reasons=reasons_out,
    )
