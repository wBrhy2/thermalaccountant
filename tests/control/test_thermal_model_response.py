"""Tests for the response layers of the thermal model (complexity level 5, M5).

The capacity gammas and settling kappas live in the fixed block after the aux
channels: [gamma_h, gamma_c, kappa_h, kappa_c]. Gammas are the learned product
beta*k (delivered K/h lost per K of outdoor excess beyond the reference), and
kappas the in-run settling fraction (the heat going into the building fabric
before the air reads the sustained rise).
"""

from __future__ import annotations

import math

from custom_components.thermalaccountant.const import (
    HEAT_CAPACITY_T_REF_C,
    SETTLING_WINDOW_MIN,
)
from custom_components.thermalaccountant.control.thermal_model import RCModel, ThermalEKF


def _resp(est: ThermalEKF) -> list[float]:
    r = est._N_BASE + est._n_aux
    return est._x[r : r + 4]


# ------------------------------------------------------------------ capacity


def test_capacity_gamma_recovers_cold_falloff():
    """AC room whose heating delivery falls with outdoor temp: gamma_h finds it.

    A constant-delivery model would need beta_h to track the coldest day; the
    gamma channel lets beta_h hold the mild-weather value and gamma carry the
    slope, so the recovery test asserts the slope shows up with the right sign
    and magnitude band, not that beta_h stays exact.
    """
    alpha, beta, gamma = 0.15, 3.0, 0.08  # K/h lost per K below 7 °C
    dt_h = 5.0 / 60.0
    est = ThermalEKF(T_init=20.0)
    est.resp_enabled = True
    t = 20.0
    est.update(T_measured=t, T_outdoor=2.0, mode="idle", dt_minutes=5.0)
    for k in range(1, 800):
        t_out = 2.0 - 10.0 * (0.5 + 0.5 * math.sin(2.0 * math.pi * k / 288.0))  # swings to -8
        delivering = beta - gamma * max(0.0, HEAT_CAPACITY_T_REF_C - t_out)
        heat = k % 96 < 72  # run most of each day, idle the rest
        u = delivering if heat else 0.0
        t_eq = t_out + u / alpha
        t = t_eq + (t - t_eq) * math.exp(-alpha * dt_h)
        est.update(T_measured=t, T_outdoor=t_out, mode="heating" if heat else "idle", dt_minutes=5.0)
    gamma_h, gamma_c, kappa_h, kappa_c = _resp(est)
    assert 0.03 < gamma_h < 0.14  # found, and clearly not the 0 floor or the bound
    assert gamma_c == 0.0  # never cooled: channel dark
    assert kappa_h == 0.0 and kappa_c == 0.0  # no settling signal here


def test_capacity_dark_below_level_five():
    est = ThermalEKF(T_init=20.0)
    est.resp_enabled = False
    before = list(est._x)
    est._predict_step(-10.0, "heating", 0.5, power_fraction=1.0)
    assert est._x[1:7] == before[1:7]  # parameters untouched by a disabled block


def test_capacity_gamma_clamped_to_bounds():
    est = ThermalEKF(T_init=20.0)
    est.resp_enabled = True
    r = est._N_BASE + est._n_aux
    est._x[r] = 5.0  # nonsense slope: clamp must pull it to the bound
    est._x[r + 1] = -2.0  # below the floor
    est._clamp_parameters()
    assert est._x[r] == est._GAMMA_H_MAX
    assert est._x[r + 1] == est._GAMMA_MIN


# ------------------------------------------------------------------ settling


def test_settling_kappa_recovers_run_start_absorption():
    """Short runs entirely inside the settling window: repeated fresh starts
    where the drive ramps toward full as the fabric saturates."""
    alpha, beta, kappa = 0.15, 3.0, 0.5
    dt_min = 5.0
    dt_h = dt_min / 60.0
    est = ThermalEKF(T_init=19.0)
    est.resp_enabled = True
    t = 19.0
    est.update(T_measured=t, T_outdoor=19.0, mode="idle", dt_minutes=dt_min)
    # 4 blocks of run (all < 30 min age) then a coast back, repeated. Outdoor =
    # start temp so the idle drift is neutral and beta_h cannot hide the ramp.
    for _cycle in range(300):  # settling is deliberately slow to earn (tiny Q): the
        # filter would rather mis-fit a ramp than chase noise (parsimony doctrine).
        for block in range(4):
            age = block * dt_min
            d = (1.0 - age / SETTLING_WINDOW_MIN) ** 2
            u = beta * (1.0 - kappa * d)
            t_eq = 19.0 + u / alpha
            t = t_eq + (t - t_eq) * math.exp(-alpha * dt_h)
            est.update(T_measured=t, T_outdoor=19.0, mode="heating", dt_minutes=dt_min, set_age=age)
        for _block in range(8):  # coast back down
            t_eq = 19.0
            t = t_eq + (t - t_eq) * math.exp(-alpha * dt_h)
            est.update(T_measured=t, T_outdoor=19.0, mode="idle", dt_minutes=dt_min)
    _gamma_h, _gamma_c, kappa_h, kappa_c = _resp(est)
    assert 0.3 < kappa_h < 0.7
    assert kappa_c == 0.0  # never cooled


def test_settling_ages_out_of_window_ignored():
    est = ThermalEKF(T_init=20.0)
    est.resp_enabled = True
    before = list(est._x)
    est._predict_step(0.0, "heating", 0.5, power_fraction=1.0, set_age=SETTLING_WINDOW_MIN + 5.0)
    r = est._N_BASE + est._n_aux
    assert est._x[r + 2] == before[r + 2]  # kappa_h untouched: age outside the window


# ---------------------------------------------------------------- RCModel


def test_rcmodel_capacity_ceiling_and_floor():
    model = RCModel(C=2.0, U=50.0, Q_heat=800.0, Q_cool=1500.0, gamma_h=100.0)
    # At +2 °C (excess 5 K): ceiling 800 - 100*5*2 = -200 -> floored at 20% of nominal.
    assert model.delivered_heat_w(2.0) == 160.0
    # Above the reference, no ceiling effect.
    assert model.delivered_heat_w(10.0) == 800.0
    cool = RCModel(C=1.0, U=50.0, Q_heat=800.0, Q_cool=1200.0, gamma_c=60.0)
    # Hot day: excess 10 K past 35 -> 1200 - 600 = 600 W ceiling.
    assert cool.delivered_cool_w(45.0) == 600.0
    assert cool.delivered_cool_w(30.0) == 1200.0


def test_rcmodel_predict_applies_capacity():
    plain = RCModel(C=2.0, U=50.0, Q_heat=800.0, Q_cool=1500.0)
    capped = RCModel(C=2.0, U=50.0, Q_heat=800.0, Q_cool=1500.0, gamma_h=100.0)
    t_out = -5.0  # deep excess: capped delivery hits the 20% floor
    a = plain.predict(18.0, t_out, 800.0, 30)
    b = capped.predict(18.0, t_out, 800.0, 30)
    assert b < a  # the cold day delivers less to the air


def test_rcmodel_settling_shape():
    model = RCModel(C=2.0, U=0.01, Q_heat=800.0, Q_cool=1500.0, k_set_h=0.6)
    fresh = model.settling_factor(800.0, 0.0)  # age 0: full absorption share
    mid = model.settling_factor(800.0, SETTLING_WINDOW_MIN / 2)
    old = model.settling_factor(800.0, SETTLING_WINDOW_MIN)
    assert fresh == 0.4 and old == 1.0
    assert mid == 0.4 + 0.6 * 0.25 + 0.0 or abs(mid - (1.0 - 0.6 * 0.25)) < 1e-9
    # Cooling drive is untouched by the heating kappa
    assert model.settling_factor(-800.0, 0.0) == 1.0


def test_get_model_carries_response_only_when_enabled():
    est = ThermalEKF(T_init=20.0)
    r = est._N_BASE + est._n_aux
    est._x[r], est._x[r + 2] = 0.05, 0.3
    est.resp_enabled = False
    dark = est.get_model()
    assert dark.gamma_h == 0.0 and dark.k_set_h == 0.0
    est.resp_enabled = True
    lit = est.get_model()
    assert lit.gamma_h == 0.05 and lit.k_set_h == 0.3


# ----------------------------------------------------------- serialization


def test_v10_roundtrip_and_v9_migration():
    est = ThermalEKF(T_init=20.0)
    est.resp_enabled = True
    est.set_boundaries([("e1", 0.2, "power_law")])
    r = est._N_BASE + est._n_aux
    est._x[r] = 0.04
    est._x[est.int_start] = 0.07
    data = est.to_dict()
    assert data["ekf_version"] == 10
    restored = ThermalEKF.from_dict(data)
    assert _resp(restored)[0] == 0.04
    assert restored.interior_channels()[0][3] == 0.07

    # A v9 payload (interior right after aux, no response block) migrates:
    legacy = dict(data, ekf_version=9, x=data["x"][: r] + data["x"][r + 4 :])
    migrated = ThermalEKF.from_dict(legacy)
    assert migrated.n_int == 1
    assert migrated._x[r : r + 4] == [0.0, 0.0, 0.0, 0.0]  # response re-seeded
    assert migrated.interior_channels()[0][3] == 0.07  # interior delta relocated intact
