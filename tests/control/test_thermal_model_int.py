"""Tests for the interior boundary channels of the thermal EKF (level 4, M3)."""

from __future__ import annotations

import math

import pytest

from custom_components.thermalaccountant.control.thermal_model import (
    ThermalEKF,
    interior_drive,
    interior_regressor,
)


def _simulate(t0: float, t_out: float, alpha: float, g: float, t_other: float, dt_h: float, steps: int):
    """Ground truth 1R1C with one linear interior link; yields (measurement, temps)."""
    t = t0
    series = []
    for _ in range(steps):
        t_eq = (alpha * t_out + g * t_other) / (alpha + g)
        t = t_eq + (t - t_eq) * math.exp(-(alpha + g) * dt_h)
        series.append(t)
    return series


def test_nominal_carries_term_with_zero_training():
    """A cold neighbor with an untouched nominal g already cools the model state."""
    plain = ThermalEKF()
    with_b = ThermalEKF()
    with_b.int_enabled = True
    with_b.set_boundaries([("e1", 0.4, "linear")])
    for est in (plain, with_b):
        est.update(T_measured=21.0, T_outdoor=5.0, mode="idle", dt_minutes=5.0)
    for _ in range(6):
        plain.update(T_measured=20.9, T_outdoor=5.0, mode="idle", dt_minutes=5.0)
        with_b.update(
            T_measured=20.9, T_outdoor=5.0, mode="idle", dt_minutes=5.0, int_temps={"e1": 8.0}
        )
    # Both track the (warm) measurement, but the model's *prediction* before the
    # correction is colder: verify via one prediction-only step.
    plain.sync_temperature(21.0)
    with_b.sync_temperature(21.0)
    plain._predict_step(5.0, "idle", 0.5)
    with_b._predict_step(5.0, "idle", 0.5, int_temps={"e1": 8.0})
    assert with_b._x[0] < plain._x[0] - 1.0  # 0.4/h across -13 K for 30 min ≈ -2.6 °C extra


def test_channel_recovers_known_conductance():
    """Synthetic stream with g=0.35 and a swinging outdoor: the delta finds it.

    A constant T_j *and* constant T_out make alpha and g degenerate (the model
    only sees their sum) - the outdoor swing is what identifies them apart.
    """
    alpha, g_true, t_other = 0.15, 0.35, 22.0
    dt_h = 5.0 / 60.0
    est = ThermalEKF(T_init=21.0)
    est.int_enabled = True
    est.set_boundaries([("e1", 0.2, "linear")])  # nominal close, the channel trims it
    t = 21.0
    est.update(T_measured=t, T_outdoor=5.0, mode="idle", dt_minutes=5.0)
    for k in range(1, 600):
        t_out = 5.0 + 6.0 * math.sin(2.0 * math.pi * k / 288.0)  # one daily cycle
        t_eq = (alpha * t_out + g_true * t_other) / (alpha + g_true)
        t = t_eq + (t - t_eq) * math.exp(-(alpha + g_true) * dt_h)
        est.update(T_measured=t, T_outdoor=t_out, mode="idle", dt_minutes=5.0, int_temps={"e1": t_other})
    _edge, g0, _law, delta = est.interior_channels()[0]
    assert abs(g0 + delta - g_true) < 0.10
    assert abs(est._x[1] - alpha) < 0.15


def test_excitation_freeze_when_neighbor_tracks_outdoors():
    """A hallway that is just colder outdoor air must not get its own channel."""
    alpha, t_out = 0.15, 5.0
    est = ThermalEKF(T_init=21.0)
    est.int_enabled = True
    est.set_boundaries([("e1", 0.0, "linear")])
    series = _simulate(21.0, t_out, alpha, 0.0, t_out, 5.0 / 60.0, 400)  # no interior at all
    est.update(T_measured=21.0, T_outdoor=t_out, mode="idle", dt_minutes=5.0)
    for measurement in series:
        est.update(
            T_measured=measurement, T_outdoor=t_out, mode="idle", dt_minutes=5.0, int_temps={"e1": t_out}
        )
    _edge, _g0, _law, delta = est.interior_channels()[0]
    assert abs(delta) < 0.02  # collinear with alpha: frozen near zero


def test_dark_below_level_four():
    """int_enabled off (ceiling < 4): boundaries are ignored, state behaves level 3."""
    est = ThermalEKF(T_init=21.0)
    est.int_enabled = False
    est.set_boundaries([("e1", 0.5, "linear")])
    est._predict_step(5.0, "idle", 0.5, int_temps={"e1": 0.0})
    plain = ThermalEKF(T_init=21.0)
    plain._predict_step(5.0, "idle", 0.5)
    assert est._x[0] == plain._x[0]


def test_delta_clamped_so_effective_conductance_stays_physical():
    est = ThermalEKF(T_init=21.0)
    est.int_enabled = True
    est.set_boundaries([("e1", 0.3, "linear")])
    # Measurements that insist the neighbor does NOT pull at all: the channel
    # may cancel the nominal but never go past -g0.
    for t in [21.0, 21.0, 21.0, 21.0]:
        est.update(T_measured=t, T_outdoor=21.0, mode="idle", dt_minutes=5.0, int_temps={"e1": 0.0})
    _edge, g0, _law, delta = est.interior_channels()[0]
    assert g0 + delta >= 0.0
    assert delta >= est._DELTA_G_MIN


def test_set_boundaries_keeps_learned_channels_by_edge_id():
    est = ThermalEKF(T_init=21.0)
    est.int_enabled = True
    est.set_boundaries([("e1", 0.2, "linear"), ("e2", 0.4, "power_law")])
    est._x[est._N_BASE + est._n_aux + est._N_RESP] = 0.11  # learned on e1
    est._x[est._N_BASE + est._n_aux + est._N_RESP + 1] = 0.22  # learned on e2
    # Reorder + add + drop: matched edges keep their deltas.
    est.set_boundaries([("e2", 0.4, "power_law"), ("e3", 0.1, "linear"), ("e1", 0.2, "linear")])
    channels = {edge: delta for edge, _g, _l, delta in est.interior_channels()}
    assert channels["e1"] == 0.11
    assert channels["e2"] == 0.22
    assert channels["e3"] == 0.0
    assert est.n_int == 3
    assert len(est._x) == est._N == est._N_BASE + est._n_aux + est._N_RESP + 3
    # Shrink back: dropped channels leave the vector, P stays square.
    est.set_boundaries([("e1", 0.2, "linear")])
    assert est._N == est._N_BASE + est._n_aux + est._N_RESP + 1
    assert all(len(row) == est._N for row in est._P)
    assert est.interior_channels()[0][3] == 0.11


def test_serialization_roundtrip_keeps_interior_block():
    est = ThermalEKF(T_init=21.0)
    est.int_enabled = True
    est.set_boundaries([("e1", 0.25, "power_law")])
    est._x[est.int_start] = 0.07
    est._int_ex = [2.4]
    restored = ThermalEKF.from_dict(est.to_dict())
    assert restored.n_int == 1
    assert restored.interior_channels()[0] == ("e1", 0.25, "power_law", 0.07)
    assert restored._int_ex == [2.4]
    assert len(restored._x) == est._N == len(restored._P)


def test_v8_payload_loads_without_boundaries():
    est = ThermalEKF()
    data = est.to_dict()
    data["ekf_version"] = 8  # an install persisted before the zone graph existed
    restored = ThermalEKF.from_dict(data)
    assert restored.n_int == 0
    assert len(restored._x) == restored._N == restored._N_BASE + restored._n_aux + restored._N_RESP  # response block is always present


def test_regressor_forms():
    assert interior_regressor(2.0, "linear") == 2.0
    assert abs(interior_regressor(2.0, "power_law") - 2.0 * math.sqrt(2.0 / 5.0)) < 1e-9
    # Odd extension keeps the sign: a cold neighbor takes, a warm one gives.
    assert interior_regressor(-3.0, "power_law") < 0 < interior_regressor(3.0, "power_law")


def test_drive_sums_nominal_and_delta():
    rows = [(0.3, 0.05, "linear", 18.0), (0.2, -0.1, "linear", 22.0)]
    assert interior_drive(20.0, rows) == (0.35 * -2.0) + (0.1 * 2.0)


def test_boost_covariance_with_interior_channels():
    """A learning boost after a change must size the interior channels too."""
    est = ThermalEKF(T_init=21.0)
    est.int_enabled = True
    est.set_boundaries([("e1", 0.3, "linear"), ("e2", 0.1, "power_law")])
    for t in (21.0, 20.9, 20.8):
        est.update(T_measured=t, T_outdoor=5.0, mode="idle", dt_minutes=5.0, int_temps={"e1": 18.0, "e2": 19.0})
    est.boost_covariance()
    assert len(est._P) == est._N == len(est._P[0])


def test_door_states_learn_apart():
    """Only the channel whose state is observed trains; the other holds nominal."""
    est = ThermalEKF(T_init=21.0)
    est.int_enabled = True
    est.set_boundaries([("lr.d:o", 0.5, "power_law"), ("lr.d:c", 0.05, "linear")])
    # Door closed the whole time: only the :c channel is given a temperature.
    for _ in range(80):
        est.update(
            T_measured=20.9, T_outdoor=5.0, mode="idle", dt_minutes=5.0, int_temps={"lr.d:c": 16.0}
        )
    channels = {edge: delta for edge, _g, _l, delta in est.interior_channels()}
    assert channels["lr.d:o"] == 0.0  # never observed: untouched
    # The closed channel saw |16-5| = 11 K of divergence from outdoors: learnable.
    assert abs(channels["lr.d:c"]) > 0.01


def test_interior_drive_accepts_series_rows():
    from custom_components.thermalaccountant.control.thermal_model import interior_drive

    rising = [(1.0, 0.0, "linear", [10.0, 20.0, 30.0])]
    assert interior_drive(20.0, rising, 0) == -10.0
    assert interior_drive(20.0, rising, 2) == 10.0
    assert interior_drive(20.0, rising, 9) == 10.0  # clamped to the last point


def test_unsupported_delta_shrinks_toward_nominal():
    """No temperature signal at all: the adjustment decays back to zero instead
    of holding wherever a past update left it (shrinkage prior)."""
    est = ThermalEKF(T_init=21.0)
    est.int_enabled = True
    est.set_boundaries([("ghost.e1", 0.3, "linear")])
    k = est.int_start
    est._x[k] = 0.2
    for _ in range(500):
        est._predict_step(5.0, "idle", 0.05)  # no int_temps: nothing identifies the channel
        est._clamp_parameters()
    assert 0.2 * 0.8 < est._x[k] < 0.2  # ~e^-0.1 per 500 steps: decaying, not zeroed


def test_kind_pooled_prior_shrinks_toward_kind_mean():
    """M6 hierarchical prior: a sparse door channel drifts toward the building
    mean for doors, not toward zero (and openings keep their own pool)."""
    from custom_components.thermalaccountant.control.thermal_model import RoomModelManager

    mgr = RoomModelManager()
    mgr.set_ceiling("a", 4)
    mgr.set_ceiling("b", 4)
    est_a = mgr.get_estimator("a")
    est_b = mgr.get_estimator("b")
    est_a.set_boundaries([("a:d:c", 0.05, "power_law")])
    est_b.set_boundaries([("b:d:c", 0.05, "power_law"), ("b:arch", 0.02, "power_law")])
    est_a._x[est_a.int_start] = 0.1
    est_b._x[est_b.int_start] = 0.2  # door kind mean 0.15
    est_b._x[est_b.int_start + 1] = 0.01  # opening pool 0.01

    mgr.refresh_structure_pool()
    assert mgr._pool["door_closed"] == pytest.approx(0.15)
    assert mgr._pool["opening"] == pytest.approx(0.01)
    assert est_a._pooled["door_closed"] == pytest.approx(0.15)
    assert est_b._pooled["door_closed"] == pytest.approx(0.15)

    # Shrink a pulled-to-zero channel back toward the pooled mean over many
    # predict steps (the per-step coefficient is small by design).
    est_a._x[est_a.int_start] = 0.0
    for _ in range(2000):
        est_a._predict_step(20.0, "idle", 0.05)
    assert est_a._x[est_a.int_start] > 0.04  # moving toward 0.15, not stuck at 0
