"""Tests for the interior-boundary term in the RHC rollout (M3)."""

from __future__ import annotations

from custom_components.thermalaccountant.control.rhc_optimizer import RHCOptimizer
from custom_components.thermalaccountant.control.thermal_model import RCModel


def _model() -> RCModel:
    # Warm outdoors: the envelope alone would never cost anything; any heat
    # the plan spends is entirely for the boundary to the cold neighbor.
    return RCModel(C=2.0, U=50.0, Q_heat=1000.0, Q_cool=1500.0)


def test_cold_neighbor_makes_the_plan_heat():
    opt = RHCOptimizer(_model())
    plain = opt.optimize(21.0, [21.0] * 24, [21.0] * 24, dt_minutes=5)
    assert all(a == "idle" for a in plain.actions)

    opt2 = RHCOptimizer(_model())
    with_int = opt2.optimize(
        21.0,
        [21.0] * 24,
        [21.0] * 24,
        dt_minutes=5,
        interior=[(5.0, 0.0, "linear", 5.0)],  # g 5/h toward a 5 °C hallway
    )
    assert any(a == "heating" for a in with_int.actions)


def test_warm_neighbor_costs_cooling_energy():
    opt = RHCOptimizer(_model())
    plan = opt.optimize(
        20.0,
        [20.0] * 24,
        [26.0] * 24,  # no cooling need against outdoors
        cool_target_series=[26.0] * 24,
        dt_minutes=5,
        interior=[(4.0, 0.0, "linear", 35.0)],  # hot kitchen pours in
    )
    assert plan.temperatures[-1] > 20.5  # the drift shows up in the rollout


def test_learned_delta_rides_the_same_rows():
    """delta shifts the effective g: a positive delta drains (and heats) more."""
    opt_a = RHCOptimizer(_model())
    cold = opt_a.optimize(
        21.0, [21.0] * 24, [21.0] * 24, dt_minutes=5, interior=[(3.0, 2.0, "linear", 0.0)]
    )
    opt_b = RHCOptimizer(_model())
    none = opt_b.optimize(21.0, [21.0] * 24, [21.0] * 24, dt_minutes=5, interior=[])
    assert any(a == "heating" for a in cold.actions)
    assert all(a == "idle" for a in none.actions)


def test_power_law_rows_drain_harder_than_linear():
    """Same nominal g at a big gap: the power law exchanges ~ΔT^1.5, so the
    plan must spend at least as much heat as the linear twin."""
    opt = RHCOptimizer(_model())
    power = opt.optimize(21.0, [21.0] * 24, [21.0] * 24, dt_minutes=5, interior=[(2.0, 0.0, "power_law", -10.0)])
    opt2 = RHCOptimizer(_model())
    linear = opt2.optimize(21.0, [21.0] * 24, [21.0] * 24, dt_minutes=5, interior=[(2.0, 0.0, "linear", -10.0)])
    power_heat = sum(1 for a in power.actions if a == "heating")
    linear_heat = sum(1 for a in linear.actions if a == "heating")
    assert power_heat > linear_heat


def test_simulate_plan_keeps_last_interior():
    model = _model()
    opt = RHCOptimizer(model)
    plan = opt.optimize(21.0, [21.0] * 12, [21.0] * 12, dt_minutes=5, interior=[(5.0, 0.0, "linear", 5.0)])
    replay = opt.simulate_plan(plan, 21.0, [21.0] * 12, 5)
    replay_clear = opt.simulate_plan(plan, 21.0, [21.0] * 12, 5, interior=[])
    assert replay[6] < replay_clear[6]  # carried-over rows still drain; [] clears
