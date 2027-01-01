"""Bounded deterministic pressure-network solver.

Zones are pressure nodes.  Each port carries ``Q = Cd A sign(dp) sqrt(2|dp|/rho)``
and the network is solved so mass entering each zone equals mass leaving it.
A small regularisation near zero pressure difference keeps the Jacobian finite
without changing the relation away from zero.  Failure returns a typed result
and never a partially updated zone state.
"""

from __future__ import annotations

import math
from dataclasses import dataclass, field

from . import reasons
from .models import G

DP_FLOOR_PA = 1e-4
MAX_PRESSURE_STEP_PA = 5000.0


@dataclass
class SolverZone:
    area_id: str
    rho: float
    z_ref: float


@dataclass
class SolverPort:
    port_id: str
    path_id: str
    zone_a: str
    zone_b: str | None
    z_a: float
    z_b: float
    area_eff_m2: float
    wind_pressure_pa: float = 0.0


@dataclass
class SolverFixedFlow:
    path_id: str
    from_zone: str | None
    to_zone: str | None
    mass_flow_kg_s: float  # positive from -> to


@dataclass
class SolverFanCurve:
    path_id: str
    from_zone: str
    to_zone: str
    q_free_m3_s: float
    shutoff_pressure_pa: float
    z_m: float


@dataclass
class PortSolution:
    port_id: str
    path_id: str
    mass_flow_kg_s: float
    volume_flow_m3_s: float
    dp_pa: float
    from_zone: str | None
    to_zone: str | None
    height_m: float


@dataclass
class PressureSolution:
    success: bool
    converged: bool
    iterations: int
    residual: float
    reason: str | None
    pressures: dict[str, float] = field(default_factory=dict)
    ports: dict[str, PortSolution] = field(default_factory=dict)
    fans: dict[str, float] = field(default_factory=dict)
    fixed: dict[str, float] = field(default_factory=dict)


def _solve_linear(matrix: list[list[float]], rhs: list[float]) -> list[float] | None:
    """Gaussian elimination with partial pivoting, bounded to small networks."""
    n = len(rhs)
    if n == 0:
        return []
    a = [row[:] + [rhs[i]] for i, row in enumerate(matrix)]
    for col in range(n):
        pivot = max(range(col, n), key=lambda r: abs(a[r][col]))
        if abs(a[pivot][col]) < 1e-18:
            return None
        if pivot != col:
            a[col], a[pivot] = a[pivot], a[col]
        pv = a[col][col]
        for r in range(col + 1, n):
            factor = a[r][col] / pv
            if factor == 0.0:
                continue
            for c in range(col, n + 1):
                a[r][c] -= factor * a[col][c]
    x = [0.0] * n
    for r in range(n - 1, -1, -1):
        s = a[r][n] - sum(a[r][c] * x[c] for c in range(r + 1, n))
        x[r] = s / a[r][r]
    return x


def _port_dp(port: SolverPort, p_a: float, p_b: float, zones: dict[str, SolverZone], rho_out: float) -> float:
    za = zones[port.zone_a]
    pa = p_a - za.rho * G * (port.z_a - za.z_ref)
    if port.zone_b is None:
        p_out = -rho_out * G * port.z_a
        return pa - p_out - port.wind_pressure_pa
    zb = zones[port.zone_b]
    pb = p_b - zb.rho * G * (port.z_b - zb.z_ref)
    return pa - pb


def _port_flow(
    port: SolverPort,
    p_a: float,
    p_b: float,
    zones: dict[str, SolverZone],
    rho_out: float,
) -> tuple[float, float]:
    """Return (mass flow kg/s from a to b, dp Pa)."""
    dp = _port_dp(port, p_a, p_b, zones, rho_out)
    if not math.isfinite(dp):
        return math.nan, dp
    rho_up = zones[port.zone_a].rho if dp >= 0.0 else (rho_out if port.zone_b is None else zones[port.zone_b].rho)
    magnitude = abs(dp)
    effective_dp = max(magnitude, DP_FLOOR_PA)
    q = port.area_eff_m2 * dp * math.sqrt(2.0 / (max(rho_up, 0.1) * effective_dp))
    if magnitude < DP_FLOOR_PA:
        q = port.area_eff_m2 * dp * math.sqrt(2.0 / (max(rho_up, 0.1) * DP_FLOOR_PA))
    return max(rho_up, 0.1) * q, dp


def _fan_flow(fan: SolverFanCurve, p_from: float, p_to: float, zones: dict[str, SolverZone]) -> float:
    zf = zones[fan.from_zone]
    zt = zones[fan.to_zone]
    p_from_z = p_from - zf.rho * G * (fan.z_m - zf.z_ref)
    p_to_z = p_to - zt.rho * G * (fan.z_m - zt.z_ref)
    opposing = p_to_z - p_from_z
    if fan.shutoff_pressure_pa <= 0.0:
        return 0.0
    ratio = max(0.0, 1.0 - max(opposing, 0.0) / fan.shutoff_pressure_pa)
    q = fan.q_free_m3_s * math.sqrt(ratio)
    return max(q, 0.0) * max(zf.rho, 0.1)


def solve_pressure(
    zones_in: dict[str, SolverZone],
    ports: list[SolverPort],
    fixed_flows: list[SolverFixedFlow],
    fan_curves: list[SolverFanCurve],
    *,
    rho_out: float,
    max_iterations: int = 80,
    tolerance: float = 1e-8,
) -> PressureSolution:
    """Solve zone pressures so every node conserves mass."""
    if not zones_in or not math.isfinite(rho_out) or rho_out <= 0.0:
        return PressureSolution(
            success=False, converged=False, iterations=0, residual=math.inf, reason=reasons.NO_PRESSURE_PATH
        )
    zones = {zid: z for zid, z in zones_in.items() if math.isfinite(z.rho) and z.rho > 0.0}
    if len(zones) != len(zones_in):
        return PressureSolution(
            success=False, converged=False, iterations=0, residual=math.inf, reason=reasons.NON_FINITE_INPUT
        )

    # Build pressure-coupled components.
    parent = {zid: zid for zid in zones}

    def find(x: str) -> str:
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    def union(a: str, b: str | None) -> None:
        if b is None or b not in parent:
            return
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[rb] = ra

    for port in ports:
        union(port.zone_a, port.zone_b)
    for fan in fan_curves:
        union(fan.from_zone, fan.to_zone)

    components: dict[str, list[str]] = {}
    for zid in zones:
        components.setdefault(find(zid), []).append(zid)

    pressures: dict[str, float] = {zid: 0.0 for zid in zones}
    total_iterations = 0
    last_residual = 0.0

    for comp in components.values():
        comp_set = set(comp)
        comp_ports = [p for p in ports if p.zone_a in comp_set]
        comp_curves = [f for f in fan_curves if f.from_zone in comp_set]
        comp_fixed = [f for f in fixed_flows if (f.from_zone in comp_set) or (f.to_zone in comp_set)]
        touches_outside = any(p.zone_b is None for p in comp_ports)
        fixed_net = 0.0
        for flow in comp_fixed:
            if flow.from_zone in comp_set:
                fixed_net += flow.mass_flow_kg_s
            if flow.to_zone in comp_set:
                fixed_net -= flow.mass_flow_kg_s
        has_pressure_link = bool(comp_ports or comp_curves)
        if not touches_outside and not has_pressure_link:
            if abs(fixed_net) > tolerance and abs(fixed_net) > 1e-12:
                return PressureSolution(
                    success=False,
                    converged=False,
                    iterations=total_iterations,
                    residual=abs(fixed_net),
                    reason=reasons.PRESSURE_UNBALANCED,
                )
            continue
        if not touches_outside and abs(fixed_net) > max(tolerance, 1e-9):
            return PressureSolution(
                success=False,
                converged=False,
                iterations=total_iterations,
                residual=abs(fixed_net),
                reason=reasons.PRESSURE_UNBALANCED,
            )

        free = list(comp)
        pinned = None
        if not touches_outside:
            pinned = comp[0]
            free = comp[1:]

        def residual_at(
            pmap: dict[str, float],
            _comp=comp,
            _comp_ports=comp_ports,
            _comp_fixed=comp_fixed,
            _comp_curves=comp_curves,
            _comp_set=comp_set,
            _free=free,
            _zones=zones,
            _rho_out=rho_out,
        ) -> list[float]:
            res = {zid: 0.0 for zid in _comp}
            for port in _comp_ports:
                ma, _ = _port_flow(port, pmap[port.zone_a], pmap.get(port.zone_b, 0.0), _zones, _rho_out)
                res[port.zone_a] += ma
                if port.zone_b is not None:
                    res[port.zone_b] -= ma
            for flow in _comp_fixed:
                if flow.from_zone in _comp_set:
                    res[flow.from_zone] += flow.mass_flow_kg_s
                if flow.to_zone in _comp_set:
                    res[flow.to_zone] -= flow.mass_flow_kg_s
            for fan in _comp_curves:
                mf = _fan_flow(fan, pmap[fan.from_zone], pmap[fan.to_zone], _zones)
                res[fan.from_zone] += mf
                res[fan.to_zone] -= mf
            return [res[zid] for zid in _free]

        # Pin pressure of a closed component and evaluate only free residuals.
        convergence_nodes = free if pinned is None else comp

        def full_residual(
            pmap: dict[str, float],
            _comp=comp,
            _comp_ports=comp_ports,
            _comp_fixed=comp_fixed,
            _comp_curves=comp_curves,
            _comp_set=comp_set,
            _zones=zones,
            _rho_out=rho_out,
        ) -> dict[str, float]:
            res = {zid: 0.0 for zid in _comp}
            for port in _comp_ports:
                ma, _ = _port_flow(port, pmap[port.zone_a], pmap.get(port.zone_b, 0.0), _zones, _rho_out)
                res[port.zone_a] += ma
                if port.zone_b is not None:
                    res[port.zone_b] -= ma
            for flow in _comp_fixed:
                if flow.from_zone in _comp_set:
                    res[flow.from_zone] += flow.mass_flow_kg_s
                if flow.to_zone in _comp_set:
                    res[flow.to_zone] -= flow.mass_flow_kg_s
            for fan in _comp_curves:
                mf = _fan_flow(fan, pmap[fan.from_zone], pmap[fan.to_zone], _zones)
                res[fan.from_zone] += mf
                res[fan.to_zone] -= mf
            return res

        converged = False
        last_residual = math.inf
        for _ in range(max_iterations):
            total_iterations += 1
            pmap = {zid: pressures[zid] for zid in comp}
            full = full_residual(pmap)
            max_res = max((abs(full[zid]) for zid in convergence_nodes), default=0.0)
            last_residual = max_res
            if not math.isfinite(max_res):
                return PressureSolution(
                    success=False,
                    converged=False,
                    iterations=total_iterations,
                    residual=max_res,
                    reason=reasons.NON_FINITE_INPUT,
                )
            if max_res <= tolerance:
                converged = True
                break
            if not free:
                # Single pinned zone with no free unknown: residual must be zero.
                if max_res <= tolerance:
                    converged = True
                    break
                return PressureSolution(
                    success=False,
                    converged=False,
                    iterations=total_iterations,
                    residual=max_res,
                    reason=reasons.PRESSURE_UNBALANCED,
                )
            r_free = residual_at(pmap)
            jac = [[0.0] * len(free) for _ in free]
            for col, zid in enumerate(free):
                # Central difference with a tiny pressure step.  Large openings
                # can sit at a sub-millipascal pressure difference, so a large
                # step would smear the derivative and stall Newton.
                h = max(1e-5, abs(pmap[zid]) * 1e-9)
                plus = dict(pmap)
                minus = dict(pmap)
                plus[zid] = pmap[zid] + h
                minus[zid] = pmap[zid] - h
                r_plus = residual_at(plus)
                r_minus = residual_at(minus)
                for row in range(len(free)):
                    jac[row][col] = (r_plus[row] - r_minus[row]) / (2.0 * h)
            delta = _solve_linear(jac, [-v for v in r_free])
            if delta is None:
                return PressureSolution(
                    success=False,
                    converged=False,
                    iterations=total_iterations,
                    residual=last_residual,
                    reason=reasons.SOLVER_NOT_CONVERGED,
                )
            delta = [max(-MAX_PRESSURE_STEP_PA, min(MAX_PRESSURE_STEP_PA, d)) for d in delta]
            if any(not math.isfinite(d) for d in delta):
                return PressureSolution(
                    success=False,
                    converged=False,
                    iterations=total_iterations,
                    residual=last_residual,
                    reason=reasons.NON_FINITE_INPUT,
                )
            # Backtracking line search on the free residual norm.
            accepted = False
            scale = 1.0
            norm0 = max(abs(v) for v in r_free) if r_free else 0.0
            for _ in range(40):
                trial = dict(pmap)
                for zid, d in zip(free, delta, strict=True):
                    trial[zid] = pmap[zid] + scale * d
                r_trial = residual_at(trial)
                norm_trial = max((abs(v) for v in r_trial), default=0.0)
                if math.isfinite(norm_trial) and (norm_trial < norm0 or norm_trial <= tolerance):
                    for zid in free:
                        pressures[zid] = trial[zid]
                    accepted = True
                    break
                scale *= 0.5
            if not accepted:
                return PressureSolution(
                    success=False,
                    converged=False,
                    iterations=total_iterations,
                    residual=last_residual,
                    reason=reasons.SOLVER_NOT_CONVERGED,
                )
        if not converged:
            return PressureSolution(
                success=False,
                converged=False,
                iterations=total_iterations,
                residual=last_residual,
                reason=reasons.SOLVER_NOT_CONVERGED,
            )

    # Evaluate all ports, fans and fixed flows at the converged pressures.
    port_solutions: dict[str, PortSolution] = {}
    for port in ports:
        ma, dp = _port_flow(
            port,
            pressures[port.zone_a],
            pressures.get(port.zone_b, 0.0) if port.zone_b is not None else 0.0,
            zones,
            rho_out,
        )
        rho_up = zones[port.zone_a].rho if dp >= 0.0 else (rho_out if port.zone_b is None else zones[port.zone_b].rho)
        vol = ma / max(rho_up, 0.1)
        from_zone = port.zone_a if ma >= 0.0 else (port.zone_b if port.zone_b is not None else None)
        to_zone = port.zone_b if ma >= 0.0 else port.zone_a
        if ma < 0.0 and port.zone_b is None:
            from_zone = None
            to_zone = port.zone_a
        if not (math.isfinite(ma) and math.isfinite(vol) and math.isfinite(dp)):
            return PressureSolution(
                success=False,
                converged=False,
                iterations=total_iterations,
                residual=math.inf,
                reason=reasons.NON_FINITE_INPUT,
            )
        port_solutions[port.port_id] = PortSolution(
            port_id=port.port_id,
            path_id=port.path_id,
            mass_flow_kg_s=ma,
            volume_flow_m3_s=vol,
            dp_pa=dp,
            from_zone=from_zone,
            to_zone=to_zone,
            height_m=port.z_a,
        )
    fan_flows: dict[str, float] = {}
    for fan in fan_curves:
        mf = _fan_flow(fan, pressures[fan.from_zone], pressures[fan.to_zone], zones)
        if not math.isfinite(mf):
            return PressureSolution(
                success=False,
                converged=False,
                iterations=total_iterations,
                residual=math.inf,
                reason=reasons.NON_FINITE_INPUT,
            )
        fan_flows[fan.path_id] = mf
    fixed_map = {flow.path_id: flow.mass_flow_kg_s for flow in fixed_flows}
    return PressureSolution(
        success=True,
        converged=True,
        iterations=total_iterations,
        residual=last_residual if components else 0.0,
        reason=None,
        pressures=pressures,
        ports=port_solutions,
        fans=fan_flows,
        fixed=fixed_map,
    )
