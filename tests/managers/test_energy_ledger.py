"""Tests for the per-room joules ledger (plan §B6)."""

from __future__ import annotations

import time

from custom_components.thermalaccountant.managers.energy_ledger import EnergyLedger


def test_balanced_cycle_has_zero_residual():
    ledger = EnergyLedger()
    now = time.time()
    # Room rises 0.2 K in 30 min; envelope loss evaluated at the *current*
    # temperature (21.2); delivery must cover both the loss and 40 Wh stored.
    c_ref, alpha, dt = 200.0, 0.2, 0.5
    env_w = alpha * c_ref * (21.2 - 5.0)
    delivered_w = env_w + c_ref * 0.2 / dt
    ledger.sample(
        "living",
        now=now,
        dt_h=dt,
        c_ref_wh_k=c_ref,
        t_room=21.2,
        t_prev=21.0,
        t_outdoor=5.0,
        alpha_per_h=alpha,
        delivered_wh_per_h=delivered_w,
    )
    day = ledger.snapshot("living", now=now)
    assert day is not None
    assert day["stored_wh"] == 40.0
    assert abs(day["residual_wh"]) < 1e-6
    assert day["envelope_wh"] > 0


def test_unbalanced_cycle_fails_the_conservation_check():
    ledger = EnergyLedger()
    now = time.time()
    ledger.sample(
        "living", now=now, dt_h=0.5, c_ref_wh_k=200.0, t_room=22.0, t_prev=21.0,
        t_outdoor=5.0, alpha_per_h=0.2, delivered_wh_per_h=0.0,
    )
    day = ledger.snapshot("living", now=now)
    assert day is not None
    assert day["residual_wh"] < -100.0  # the room warmed with no energy in: model inconsistent


def test_snapshot_survives_day_boundary_and_missing_temps():
    ledger = EnergyLedger()
    now = time.time()
    ledger.sample(
        "living", now=now - 86400, dt_h=0.5, c_ref_wh_k=200.0, t_room=20.0, t_prev=20.0,
        t_outdoor=None, alpha_per_h=None, gains_wh_per_h=10.0,
    )
    ledger.sample(
        "living", now=now, dt_h=0.5, c_ref_wh_k=200.0, t_room=None, t_prev=20.0,
        t_outdoor=5.0, alpha_per_h=0.2,
    )  # missing temperature: skipped, ledger keeps yesterday
    day = ledger.snapshot("living", now=now)
    assert day is not None
    assert day["gain_wh"] == 5.0
    assert len(day["history"]) == 1


def test_state_roundtrip_corruption_prune_and_removal():
    ledger = EnergyLedger()
    now = time.time()
    ledger.sample(
        "r", now=now, dt_h=0.5, c_ref_wh_k=100.0, t_room=20.0, t_prev=20.0,
        t_outdoor=10.0, alpha_per_h=0.1, delivered_wh_per_h=5.0,
    )
    state = ledger.to_dict()
    restored = EnergyLedger()
    restored.load_state(state)
    restored.load_state({"r": {"garbage": "row"}, "bad": 42})
    assert "garbage" not in restored.to_dict()["r"]
    assert "bad" not in restored.to_dict()
    restored.prune(now + 100 * 86400)  # everything older than 14 days drops
    assert restored.snapshot("r", now=now) is None
    restored.load_state(state)
    restored.remove_room("r")
    assert restored.snapshot("r", now=now) is None
