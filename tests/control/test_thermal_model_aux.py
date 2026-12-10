"""Tests for the ancillary heat source channel in RCModel and ThermalEKF."""

import math

import pytest

from custom_components.thermalaccountant.control.thermal_model import RCModel, ThermalEKF

# ---------------------------------------------------------------------------
# RCModel
# ---------------------------------------------------------------------------


def test_rcmodel_predict_includes_aux_gain():
    """At equilibrium the room settles U*K above outdoor for Q_aux*q_aux = U*K."""
    model = RCModel(C=1.0, U=2.0, Q_aux=10.0)
    # Q_total = 10 * 0.5 = 5 W-normalized → T_eq = T_out + 5/2
    t_eq = 5.0 + 5.0 / 2.0
    T = model.predict(15.0, 5.0, 0.0, dt_minutes=600, q_aux=0.5)
    assert T == pytest.approx(t_eq, rel=1e-3)


def test_rcmodel_predict_zero_aux_matches_plain():
    model = RCModel(C=1.0, U=2.0, Q_aux=10.0)
    plain = model.predict(15.0, 5.0, 0.0, dt_minutes=30)
    zero = model.predict(15.0, 5.0, 0.0, dt_minutes=30, q_aux=0.0)
    assert plain == pytest.approx(zero)


def test_rcmodel_trajectory_aux_series():
    model = RCModel(C=1.0, U=2.0, Q_aux=10.0)
    traj_off = model.predict_trajectory(15.0, [5.0, 5.0], [0.0, 0.0], 30)
    traj_on = model.predict_trajectory(15.0, [5.0, 5.0], [0.0, 0.0], 30, q_aux_series=[1.0, 1.0])
    assert traj_on[1] > traj_off[1]
    assert traj_on[2] > traj_off[2]


def test_rcmodel_serialization_keeps_q_aux():
    model = RCModel(C=1.0, U=2.0, Q_aux=7.5)
    restored = RCModel.from_dict(model.to_dict())
    assert restored.Q_aux == pytest.approx(7.5)


# ---------------------------------------------------------------------------
# ThermalEKF aux channel
# ---------------------------------------------------------------------------


def test_ekf_aux_unobservable_when_off():
    """With q_aux = 0 the beta_a channel must stay frozen (no noise, no gain)."""
    ekf = ThermalEKF(T_init=20.0)
    ekf.update(20.0, 5.0, "idle", 3.0, q_aux=0.0)
    beta = ekf._x[7]
    p = ekf._P[7][7]
    for _ in range(10):
        ekf.update(20.0, 5.0, "idle", 3.0, q_aux=0.0)
    assert ekf._x[7] == pytest.approx(beta)
    assert ekf._P[7][7] == pytest.approx(p)


def test_ekf_learns_known_beta_from_synthetic_stream():
    """A cycling ancillary source must pull beta_a to its truth.

    Constant duty from a cold room is degenerate (beta_a trades against alpha);
    alternating duty makes both identifiable, which is what real rooms deliver
    through heating runs and idle stretches.
    """
    true = RCModel(C=1.0, U=0.2, Q_heat=0.0, Q_cool=0.0, Q_aux=6.0)
    ekf = ThermalEKF(T_init=20.0)
    ekf._x[1] = 0.2
    ekf._x[7] = 0.0  # no prior knowledge
    T = 20.0
    T_out = 5.0
    for step in range(800):
        duty = 1.0 if (step // 40) % 2 == 0 else 0.0
        T = true.predict(T, T_out, 0.0, dt_minutes=3.0, q_aux=duty)
        ekf.update(T, T_out, "idle", 3.0, q_aux=duty)
    assert ekf._x[7] == pytest.approx(6.0, abs=1.0)
    assert ekf._x[1] == pytest.approx(0.2, abs=0.08)


def test_ekf_per_source_channels_learn_independently():
    """Two sources with different gains and patterns resolve into their own channels."""
    ekf = ThermalEKF(T_init=20.0, n_aux=2)
    ekf._x[1] = 0.2
    ekf._x[7] = ekf._x[8] = 0.0
    true_gains = (6.0, 1.5)
    U = 0.2
    T = 20.0
    T_out = 5.0
    for step in range(1200):
        block = (step // 40) % 3
        duties = [(1.0, 0.0), (0.0, 1.0), (0.0, 0.0)][block]
        u = true_gains[0] * duties[0] + true_gains[1] * duties[1]
        T_eq = T_out + u / U
        decay = math.exp(-U * 0.05)
        T = T_eq + (T - T_eq) * decay
        ekf.update(T, T_out, "idle", 3.0, q_aux=list(duties))
    assert ekf._x[7] == pytest.approx(6.0, abs=1.2)
    assert ekf._x[8] == pytest.approx(1.5, abs=1.2)


def test_ekf_aux_clamped_to_bounds():
    ekf = ThermalEKF()
    ekf._x[7] = 999.0
    ekf._clamp_parameters()
    assert ekf._x[7] == ThermalEKF._BETA_A_MAX
    ekf._x[7] = -3.0
    ekf._clamp_parameters()
    assert ekf._x[7] == ThermalEKF._BETA_A_MIN


def test_seed_priors_aux_channel_only_before_first_update():
    ekf = ThermalEKF()
    assert ekf.seed_priors(None, None, q_aux_w=1600.0) is True
    # 1600 W through the 3.0 °C/h ↔ 800 W map
    assert ekf._x[7] == pytest.approx(6.0)
    ekf.update(20.0, 5.0, "idle", 3.0)  # primes the state
    ekf.update(20.1, 5.0, "idle", 3.0)  # first real observation
    assert ekf.seed_priors(None, None, q_aux_w=9000.0) is False


def test_seed_aux_priors_per_source():
    ekf = ThermalEKF(n_aux=3)
    assert ekf.seed_aux_priors([800.0, 1600.0, 400.0, 9999.0]) is True
    assert ekf._x[7] == pytest.approx(3.0)
    assert ekf._x[8] == pytest.approx(6.0)
    assert ekf._x[9] == pytest.approx(1.5)


def test_normalize_aux_pads_clamps_and_truncates():
    ekf = ThermalEKF(n_aux=3)
    assert ekf._normalize_aux(0.5) == [0.5, 0.0, 0.0]
    assert ekf._normalize_aux([1.4, -0.2]) == [1.0, 0.0, 0.0]
    assert ekf._normalize_aux([0.1, 0.2, 0.3, 0.4]) == [0.1, 0.2, 0.3]


def test_get_model_sums_aux_channels():
    ekf = ThermalEKF(n_aux=2)
    ekf._x[7] = 4.0
    ekf._x[8] = 2.0
    assert ekf.get_model().Q_aux == pytest.approx(6.0)


def test_serialization_roundtrip_with_aux_channels():
    ekf = ThermalEKF(n_aux=2)
    for i in range(5):
        ekf.update(20.0 + i * 0.1, 5.0, "idle", 3.0, q_aux=[0.5, 0.2])
    data = ekf.to_dict()
    assert data["ekf_version"] == 10
    assert data["n_aux"] == 2
    assert len(data["x"]) == 13 and len(data["P"]) == 13  # 7 base + 2 aux + 4 response
    restored = ThermalEKF.from_dict(data)
    assert restored._x == pytest.approx(ekf._x)
    assert restored.innovation_ema == pytest.approx(ekf.innovation_ema)
    for i in range(13):
        for j in range(13):
            assert restored._P[i][j] == pytest.approx(ekf._P[i][j])


def test_innovation_ema_tracks_regular_updates():
    ekf = ThermalEKF()
    ekf.update(20.0, 5.0, "idle", 3.0)  # primes T state, no innovation
    assert ekf.innovation_ema is None
    ekf.update(21.5, 5.0, "idle", 3.0)  # real update: ~1.5 K off
    ema = ekf.innovation_ema
    assert ema is not None and 1.0 < ema < 2.0
    ekf.update(21.5, 5.0, "idle", 3.0)  # steady: innovations collapse toward 0
    assert ekf.innovation_ema < ema


def test_boost_covariance_covers_aux_channels():
    ekf = ThermalEKF()
    for i in range(30):
        ekf.update(20.0 + (i % 3) * 0.2, 5.0, "idle", 3.0, q_aux=0.5)
    p_before = ekf._P[7][7]
    ekf.boost_covariance()
    assert ekf._P[7][7] >= p_before
