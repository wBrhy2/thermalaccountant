"""Segment solver for TOU arrive/store shaping (unified, recursive).

Replaces the single-point pure-coast back-cast: given a landmark (a temperature
that must hold at a deadline - an arrive clock, an arrive-by-period-end, or a
store-run relax floor at run end) and the plain target at the span start, solve
for the cheapest heating/cooling trajectory that lands the landmark, segment
by segment across tariff boundaries. Heating placed early decays on the way
(alpha tax), so allocation by marginal cost per landed degree naturally
prefers late trickle over early blast when the decay outweighs the price
difference, and cheap-window precharge when it does not.

Heat and cool share one code path: cooling solves in negated temperature
space (y = -T), where a cooling ceiling is a floor and beta_c drives y up,
exactly like heating. All temperatures crossing the API are real degrees;
the transform is internal.

Termination between forward repair passes (agreed safeguard): stop when the
relative cost change between passes is under 0.1% or the absolute cost change
is under 0.001 cost-units (price-weighted block-hours until device specs give
a real kWh scale), checked after at least one repair sweep, with a hard cap
of MAX_SWEEPS. The best feasible pass wins; a worsening sweep terminates with
the best plan kept, never the last.
"""

from __future__ import annotations

import logging
import math
from collections.abc import Callable
from dataclasses import dataclass, field

_LOGGER = logging.getLogger(__name__)

TERMINATION_REL_COST = 0.001  # stop when pass-to-pass cost moves < 0.1%
TERMINATION_ABS_COST = 0.001  # ... or moves < 0.001 cost-units in total
MAX_SWEEPS = 5  # hard cap on forward repair sweeps, whatever the tolerance says
_ALPHA_EPS = 1e-9
_LANDING_TOL_C = 0.05  # landing within this of the landmark counts as landed


@dataclass(frozen=True)
class SolverDynamics:
    """Learned room dynamics for the solver (C=1 normalization, as the EKF)."""

    alpha: float  # U/C, 1/h
    t_out: float  # outdoor temperature, degC (single value for the horizon in v1)
    beta_heat: float  # deg/h at full heating power
    beta_cool: float  # deg/h at full cooling power


@dataclass(frozen=True)
class SolverSegment:
    """One price-constant stretch of the horizon (a tariff segment slice)."""

    start: float
    end: float
    price: float = 1.0  # effective price multiplier for blocks inside


@dataclass
class SpanBlock:
    """One solver block: floor/ceiling temperature to hold and planned fraction."""

    start: float
    end: float
    price: float
    floor: float  # real degC: heat floor, or cool ceiling on the cool side
    fraction: float  # planned power fraction 0..1


@dataclass
class SpanPlan:
    """Solved trajectory for one landmark span."""

    side: str  # "heat" | "cool"
    landmark_ts: float
    landmark_temp: float
    feasible: bool  # landed the landmark without a band breach
    degraded: bool  # landing short of the landmark (promise relaxed)
    landing_temp: float
    cost: float  # price-weighted block-hours (phase 2: dollars via COP/kW)
    sweeps: int
    stop_reason: str  # rel_cost | abs_cost | max_sweeps | coast | exact
    blocks: list[SpanBlock] = field(default_factory=list)

    def floor_at(self, ts: float) -> float | None:
        """Floor/ceiling temperature of the block covering ts, or None outside."""
        for block in self.blocks:
            if block.start <= ts < block.end:
                return block.floor
        if self.blocks and ts == self.blocks[-1].end:
            return self.blocks[-1].floor
        return None


class _SpanSolver:
    """One span in transformed space y (heat: y=T, cool: y=-T)."""

    def __init__(
        self,
        *,
        alpha: float,
        y_out: float,
        beta: float,
        band_lo: float,
        band_hi: float,
        entry_y: float,
        landmark_y: float,
        blocks: list[tuple[float, float, float]],  # (start, end, price)
        landmark_ts: float,
        partload_penalty: Callable[[float], float] | None = None,
    ) -> None:
        self.partload_penalty = partload_penalty
        self.alpha = max(alpha, 0.0)
        self.y_out = y_out
        self.beta = max(beta, 0.0)
        self.band_lo = band_lo
        self.band_hi = band_hi
        self.entry_y = min(max(entry_y, band_lo), band_hi)
        self.landmark_y = min(max(landmark_y, band_lo), band_hi)
        self.blocks = blocks
        self.landmark_ts = landmark_ts
        self.dt_h = [(end - start) / 3600.0 for start, end, _ in blocks]

    # -- dynamics primitives -------------------------------------------------

    def _decay(self, dt_h: float) -> float:
        return math.exp(-self.alpha * dt_h)

    def _step(self, y: float, fraction: float, dt_h: float) -> float:
        """Advance y one block at constant power fraction (exact RC step)."""
        if dt_h <= 0:
            return y
        decay = self._decay(dt_h)
        one_minus = -math.expm1(-self.alpha * dt_h)
        if self.alpha < _ALPHA_EPS:
            return y + dt_h * (self.beta * fraction - self.alpha * (y - self.y_out))
        return y * decay + self.y_out * one_minus + self.beta * fraction * one_minus / self.alpha

    def _land(self, y_start: float, total_h: float) -> float:
        """Temperature after coasting total_h with no power."""
        return self.y_out + (y_start - self.y_out) * self._decay(total_h)

    def _contrib_to_landmark(self, index: int) -> float:
        """Landed-temperature gain per unit fraction in block `index`."""
        start, end, _ = self.blocks[index]
        dt_h = self.dt_h[index]
        dist_h = max((self.landmark_ts - end) / 3600.0, 0.0)
        x = self.alpha * dt_h
        if x < 1e-9:
            return self.beta * dt_h * math.exp(-self.alpha * dist_h)
        # ∫exp(-a(L-s))ds over the block = exp(-a·dist) · (1 − exp(-a·dt))/a
        return self.beta * math.exp(-self.alpha * dist_h) * (-math.expm1(-x)) / self.alpha

    def _contrib_to_block_end(self, index: int, fraction: float) -> float:
        """Temperature gain at this block's own end from its fraction."""
        dt_h = self.dt_h[index]
        x = self.alpha * dt_h
        if x < 1e-9:
            return self.beta * fraction * dt_h
        return self.beta * fraction * (-math.expm1(-x)) / self.alpha

    # -- passes ---------------------------------------------------------------

    def _allocate(self) -> list[float]:
        """Pass 0 power fractions: cheapest landed degrees first.

        With a part-load penalty (device-spec driven), allocation runs in
        quarter-fraction slices so a block's marginal cost reflects the
        efficiency at the fraction it would actually run: inverter units
        prefer mid-load slices, fixed-speed units prefer completing blocks
        over dithering at low duty.
        """
        total_h = sum(self.dt_h)
        deficit = self.landmark_y - self._land(self.entry_y, total_h)
        fractions = [0.0] * len(self.blocks)
        if deficit <= 1e-9 or self.beta <= 0:
            return fractions
        contribs = [self._contrib_to_landmark(i) for i in range(len(self.blocks))]
        remaining = deficit
        if self.partload_penalty is None:
            order = sorted(
                range(len(self.blocks)),
                key=lambda i: (self.blocks[i][2] / contribs[i]) if contribs[i] > 1e-12 else math.inf,
            )
            for i in order:
                if remaining <= 1e-12:
                    break
                if contribs[i] <= 1e-12:
                    continue
                take = min(1.0, remaining / contribs[i])
                fractions[i] = take
                remaining -= take * contribs[i]
            return fractions
        slices: list[tuple[float, int, float]] = []  # (marginal cost, block, width)
        for i in range(len(self.blocks)):
            if contribs[i] <= 1e-12:
                continue
            for k in range(4):
                width = 0.25
                f_mid = k * width + width / 2.0
                cost = self.blocks[i][2] * self.partload_penalty(f_mid) / contribs[i]
                slices.append((cost, i, width))
        slices.sort(key=lambda s: s[0])
        for _cost, i, width in slices:
            if remaining <= 1e-12:
                break
            take = min(width, remaining / contribs[i])
            fractions[i] += take
            remaining -= take * contribs[i]
        return fractions

    def _simulate(self, fractions: list[float]) -> tuple[list[float], float]:
        """Forward trajectory block-start temps (plus landing) at given fractions."""
        starts: list[float] = []
        y = self.entry_y
        for i, dt_h in enumerate(self.dt_h):
            starts.append(y)
            y = self._step(y, fractions[i], dt_h)
        return starts, y

    def _floors_backward(self, fractions: list[float], end_y: float) -> list[float]:
        """Required block-start temps so allocated fractions land end_y."""
        floors = [0.0] * len(self.blocks)
        y_end = end_y
        for i in range(len(self.blocks) - 1, -1, -1):
            dt_h = self.dt_h[i]
            gain = self._contrib_to_block_end(i, fractions[i])
            y_start = self.y_out + (y_end - self.y_out - gain) * math.exp(self.alpha * dt_h)
            floors[i] = y_start
            y_end = y_start
        return floors

    def _cost(self, fractions: list[float]) -> float:
        return sum(self.blocks[i][2] * fractions[i] * self.dt_h[i] for i in range(len(self.blocks)))

    def _breaches(self, starts: list[float], fractions: list[float]) -> list[int]:
        """Block indexes whose end temperature exceeds the band cap."""
        out: list[int] = []
        y = self.entry_y
        for i, dt_h in enumerate(self.dt_h):
            y = self._step(y, fractions[i], dt_h)
            if y > self.band_hi + 1e-9:
                out.append(i)
        return out

    def _repair(self, fractions: list[float]) -> bool:
        """One forward repair sweep. Returns True if anything changed."""
        changed = False
        contribs = [self._contrib_to_landmark(i) for i in range(len(self.blocks))]
        y = self.entry_y
        for i, dt_h in enumerate(self.dt_h):
            y_end = self._step(y, fractions[i], dt_h)
            if y_end > self.band_hi + 1e-9 and self.beta > 0 and dt_h > 0:
                decay = self._decay(dt_h)
                one_minus = -math.expm1(-self.alpha * dt_h)
                if self.alpha < _ALPHA_EPS or one_minus <= 0:
                    f_max = 0.0
                else:
                    base = y * decay + self.y_out * one_minus
                    f_max = (self.band_hi - base) * self.alpha / (self.beta * one_minus)
                f_max = min(max(f_max, 0.0), fractions[i])
                lost = (fractions[i] - f_max) * contribs[i]
                if lost > 1e-12:
                    fractions[i] = f_max
                    changed = True
                    later = sorted(
                        (j for j in range(i + 1, len(self.blocks)) if fractions[j] < 1.0),
                        key=lambda j: (self.blocks[j][2] / contribs[j]) if contribs[j] > 1e-12 else math.inf,
                    )
                    for j in later:
                        if lost <= 1e-12:
                            break
                        if contribs[j] <= 1e-12:
                            continue
                        add = min(1.0 - fractions[j], lost / contribs[j])
                        fractions[j] += add
                        lost -= add * contribs[j]
                        changed = True
                    y = self._step(y, fractions[i], dt_h)
                    continue
            y = y_end
        return changed

    def solve(self) -> tuple[list[float], list[float], float, bool, int, str]:
        """Run passes. Returns (fractions, floors_y, landing_y, feasible, sweeps, stop_reason)."""
        fractions = self._allocate()
        total_h = sum(self.dt_h)
        coast_only = (self.landmark_y - self._land(self.entry_y, total_h)) <= 1e-9
        _, landing = self._simulate(fractions)
        end_y = landing if landing < self.landmark_y - _LANDING_TOL_C else self.landmark_y
        floors = self._floors_backward(fractions, end_y)
        best: tuple[list[float], list[float], float, bool] | None = None

        def record(fr: list[float], fl: list[float], land: float) -> None:
            nonlocal best
            breach = bool(self._breaches(self._simulate(fr)[0], fr))
            feasible = not breach and land >= self.landmark_y - _LANDING_TOL_C
            if not feasible:
                return
            key = (self._cost(fr), abs(land - self.landmark_y))
            if best is None or key < (self._cost(best[0]), abs(best[2] - self.landmark_y)):
                best = (list(fr), list(fl), land, True)

        record(fractions, floors, landing)
        prev_cost = self._cost(fractions)
        sweeps = 0
        stop_reason = "coast" if coast_only else "exact"
        for sweep in range(1, MAX_SWEEPS + 1):
            sweeps = sweep
            changed = self._repair(fractions)
            _, landing = self._simulate(fractions)
            end_y = landing if landing < self.landmark_y - _LANDING_TOL_C else self.landmark_y
            floors = self._floors_backward(fractions, end_y)
            record(fractions, floors, landing)
            cost = self._cost(fractions)
            rel = abs(cost - prev_cost) / max(prev_cost, 1e-9)
            absolute = abs(cost - prev_cost)
            if not changed:
                stop_reason = "coast" if coast_only else "exact"
                break
            if rel < TERMINATION_REL_COST:
                stop_reason = "rel_cost"
                break
            if absolute < TERMINATION_ABS_COST:
                stop_reason = "abs_cost"
                break
            if cost > prev_cost + max(prev_cost * TERMINATION_REL_COST, TERMINATION_ABS_COST) and best is not None:
                stop_reason = "rel_cost"  # worsening sweep: keep the best feasible pass
                break
            prev_cost = cost
        else:
            stop_reason = "max_sweeps"

        if best is not None:
            return best[0], best[1], best[2], True, sweeps, stop_reason
        _, landing = self._simulate(fractions)
        end_y = landing if landing < self.landmark_y - _LANDING_TOL_C else self.landmark_y
        floors = self._floors_backward(fractions, end_y)
        return fractions, floors, landing, False, sweeps, stop_reason


def solve_span(
    *,
    segments: list[SolverSegment],
    dynamics: SolverDynamics,
    side: str,
    entry_temp: float,
    landmark_ts: float,
    landmark_temp: float,
    band_lo: float,
    band_hi: float,
    block_dt_s: float = 300.0,
    partload_penalty: Callable[[float], float] | None = None,
) -> SpanPlan:
    """Solve one landmark span. `segments` must cover [span_start, landmark_ts]."""
    if not segments:
        return SpanPlan(
            side=side,
            landmark_ts=landmark_ts,
            landmark_temp=landmark_temp,
            feasible=False,
            degraded=True,
            landing_temp=landmark_temp,
            cost=0.0,
            sweeps=0,
            stop_reason="exact",
            blocks=[],
        )
    span_start = segments[0].start
    # Subdivide the span into solver blocks at price-constant boundaries.
    raw_blocks: list[tuple[float, float, float]] = []
    cursor = span_start
    seg_index = 0
    while cursor < landmark_ts - 1e-9 and seg_index < len(segments):
        seg = segments[seg_index]
        block_end = min(cursor + block_dt_s, seg.end, landmark_ts)
        if block_end <= cursor:
            seg_index += 1
            continue
        raw_blocks.append((cursor, block_end, seg.price))
        cursor = block_end
        if cursor >= seg.end - 1e-9:
            seg_index += 1

    if side == "cool":
        y_out = -dynamics.t_out
        beta = dynamics.beta_cool
        band_lo_y, band_hi_y = -band_hi, -band_lo
        entry_y = -entry_temp
        landmark_y = -landmark_temp
    else:
        y_out = dynamics.t_out
        beta = dynamics.beta_heat
        band_lo_y, band_hi_y = band_lo, band_hi
        entry_y = entry_temp
        landmark_y = landmark_temp

    solver = _SpanSolver(
        alpha=dynamics.alpha,
        y_out=y_out,
        beta=beta,
        band_lo=band_lo_y,
        band_hi=band_hi_y,
        entry_y=entry_y,
        landmark_y=landmark_y,
        blocks=raw_blocks,
        landmark_ts=landmark_ts,
        partload_penalty=partload_penalty,
    )
    fractions, floors_y, landing_y, feasible, sweeps, stop_reason = solver.solve()
    degraded = landing_y < landmark_y - _LANDING_TOL_C
    blocks = [
        SpanBlock(
            start=start,
            end=end,
            price=price,
            floor=(-floors_y[i] if side == "cool" else floors_y[i]),
            fraction=fractions[i],
        )
        for i, (start, end, price) in enumerate(raw_blocks)
    ]
    plan = SpanPlan(
        side=side,
        landmark_ts=landmark_ts,
        landmark_temp=landmark_temp,
        feasible=feasible and not degraded,
        degraded=degraded,
        landing_temp=(-landing_y if side == "cool" else landing_y),
        cost=solver._cost(fractions),
        sweeps=sweeps,
        stop_reason=stop_reason,
        blocks=blocks,
    )
    if degraded:
        _LOGGER.debug(
            "TOU segment span degraded: side=%s landmark=%.2f at %.0f landed %.2f sweeps=%d stop=%s",
            side,
            landmark_temp,
            landmark_ts,
            plan.landing_temp,
            sweeps,
            stop_reason,
        )
    return plan
