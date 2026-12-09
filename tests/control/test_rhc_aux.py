"""RHC control path accounts for running ancillary sources."""

import pytest

from custom_components.thermalaccountant.control.rhc_controller import valve_demand
from custom_components.thermalaccountant.control.rhc_optimizer import RHCOptimizer
from custom_components.thermalaccountant.control.thermal_model import RCModel


def _model(**kw):
    base = dict(C=1.0, U=0.2, Q_heat=10.0, Q_cool=4.0, Q_solar=0.0, Q_occupancy=0.0, Q_aux=0.0)
    base.update(kw)
    return RCModel(**base)


def test_valve_demand_subtracts_aux_gain():
    model = _model(Q_aux=4.0)
    off = valve_demand(model, 20.9, 5.0, 21.0, q_solar=0.0, q_occupancy=0.0)
    on = valve_demand(model, 20.9, 5.0, 21.0, q_solar=0.0, q_occupancy=0.0, q_aux=1.0)
    # The hold share drops by exactly Q_aux*q_aux / Q_heat (0.4 of full power)
    assert off > 0.0
    assert on == pytest.approx(off - 4.0 / model.Q_heat)


def test_compute_optimal_power_ignores_aux_when_idle_source():
    model = _model(Q_aux=8.0)
    opt = RHCOptimizer(model=model, can_heat=True, can_cool=False, min_run_blocks=1)
    pf_off, mode_off = opt.compute_optimal_power(20.0, 5.0, 21.0, 5.0, q_aux=0.0)
    pf_zero, mode_zero = opt.compute_optimal_power(20.0, 5.0, 21.0, 5.0)
    assert (pf_off, mode_off) == (pf_zero, mode_zero)
    assert mode_off == "heating"


def test_compute_optimal_power_cuts_heating_for_running_source():
    model = _model(Q_aux=8.0)
    opt = RHCOptimizer(model=model, can_heat=True, can_cool=False, min_run_blocks=1)
    pf_plain, _ = opt.compute_optimal_power(20.0, 5.0, 21.0, 5.0)
    pf_aux, mode_aux = opt.compute_optimal_power(20.0, 5.0, 21.0, 5.0, q_aux=1.0)
    assert mode_aux == "heating"
    assert 0.0 < pf_aux < pf_plain


def test_optimize_holds_target_on_aux_alone():
    """With the ancillary source covering the loss, the plan idles at target."""
    # U*(T_target - T_out) = 0.2*10 = 2, Q_aux fully covers it
    model = _model(Q_aux=2.0)
    opt = RHCOptimizer(model=model, can_heat=True, can_cool=False, min_run_blocks=1, w_comfort=10.0, w_energy=1.0)
    n = 6
    plan_idle = opt.optimize(
        T_room=20.0,
        T_outdoor_series=[10.0] * n,
        heat_target_series=[20.0] * n,
        dt_minutes=5.0,
        aux_series=[1.0] * n,
    )
    plan_plain = opt.optimize(
        T_room=20.0,
        T_outdoor_series=[10.0] * n,
        heat_target_series=[20.0] * n,
        dt_minutes=5.0,
    )
    assert set(plan_idle.actions) == {"idle"}
    # Without the aux term the room drifts to 10 °C outdoor: heating is chosen
    assert "heating" in plan_plain.actions


def test_simulate_plan_replays_aux_series():
    model = _model(Q_aux=2.0)
    opt = RHCOptimizer(model=model, can_heat=True, can_cool=False, min_run_blocks=1)
    n = 6
    plan = opt.optimize(
        T_room=20.0,
        T_outdoor_series=[10.0] * n,
        heat_target_series=[20.0] * n,
        dt_minutes=5.0,
    )
    with_aux = opt.simulate_plan(plan, 20.0, [10.0] * n, 5.0, aux_series=[1.0] * n)
    without = opt.simulate_plan(plan, 20.0, [10.0] * n, 5.0)
    assert with_aux[-1] > without[-1]
