"""Unit tests for the TOU segment solver (unified store/arrive shaping).

Hand-computed cases: feasible coast, the 2026-12-11 cap-bound morning
(alpha 0.422), marginal-cost allocation crossover, degraded promise,
cooling mirror, and the pass-termination safeguard.
"""

from __future__ import annotations

import math
import time
from unittest.mock import AsyncMock, MagicMock

import pytest
from homeassistant.util import dt as dt_util

from custom_components.thermalaccountant.const import (
    DOMAIN,
    TOU_TIER_MID,
    TOU_TIER_OFF,
    TOU_TIER_PEAK,
    TOU_TIER_ULTRA_LOW,
    TargetTemps,
    _positive_known_costs,
)
from custom_components.thermalaccountant.managers.tou_manager import (
    TouManager,
    TouSegment,
    TouTimeline,
    _capacity_ratio,
    _cop_at,
    _device_specs,
    _effective_price,
    _efficiency_at,
    _fuel_cost_for,
    _normalize_fuel_specs,
    _partload_penalty,
)
from custom_components.thermalaccountant.managers.tou_segment_solver import (
    MAX_SWEEPS,
    SolverDynamics,
    SolverSegment,
    solve_span,
)

T0 = 1_700_000_000.0


def _segs(*parts: tuple[float, float]) -> list[SolverSegment]:
    """(duration_hours, price) parts from T0."""
    out: list[SolverSegment] = []
    cursor = T0
    for hours, price in parts:
        out.append(SolverSegment(start=cursor, end=cursor + hours * 3600.0, price=price))
        cursor += hours * 3600.0
    return out


def _frac_at(plan, ts: float) -> float:
    for block in plan.blocks:
        if block.start <= ts < block.end:
            return block.fraction
    raise AssertionError("no block covers ts")


def _floor_at(plan, ts: float) -> float:
    found = plan.floor_at(ts)
    assert found is not None
    return found


def test_feasible_coast_lands_without_heating() -> None:
    """Alpha 0.05: ultra-low precharge, pure coast through the flip to 22."""
    dyn = SolverDynamics(alpha=0.05, t_out=0.0, beta_heat=5.0, beta_cool=5.0)
    # 8 h ultra-low (price 0.33) then 2 h mid (0.91), landmark 22 at +10 h.
    segs = _segs((8.0, 0.33), (2.0, 0.91))
    plan = solve_span(
        segments=segs,
        dynamics=dyn,
        side="heat",
        entry_temp=18.0,
        landmark_ts=T0 + 10 * 3600.0,
        landmark_temp=22.0,
        band_lo=17.0,
        band_hi=28.0,
        block_dt_s=900.0,
    )
    assert plan.feasible and not plan.degraded
    assert plan.landing_temp == pytest.approx(22.0, abs=0.05)
    # Floor at the flip (+8 h) is the coast requirement for the last 2 h:
    # 22 * e^(0.05*2) = 24.3 (no heating allocated after the flip).
    assert _floor_at(plan, T0 + 8 * 3600.0) == pytest.approx(24.3, abs=0.8)
    assert _frac_at(plan, T0 + 9 * 3600.0) == 0.0
    # Precharge happens in the cheap window, late in it (decay tax).
    assert _frac_at(plan, T0 + 7.5 * 3600.0) > 0.0
    assert _frac_at(plan, T0 + 0.5 * 3600.0) == 0.0


def test_cap_bound_today_numbers_no_saturation_hold() -> None:
    """2026-12-11: alpha 0.422 makes ultra-low heat nearly worthless."""
    dyn = SolverDynamics(alpha=0.422, t_out=0.0, beta_heat=11.87, beta_cool=9.375)
    segs = _segs((8.0, 0.33), (2.0, 0.91))
    plan = solve_span(
        segments=segs,
        dynamics=dyn,
        side="heat",
        entry_temp=18.0,
        landmark_ts=T0 + 10 * 3600.0,
        landmark_temp=22.0,
        band_lo=17.0,
        band_hi=28.0,
        block_dt_s=900.0,
    )
    assert plan.feasible and not plan.degraded
    assert plan.landing_temp == pytest.approx(22.0, abs=0.05)
    # No 28 C saturation hold from span start: floor starts at the plain entry.
    assert _floor_at(plan, T0) == pytest.approx(18.0, abs=0.6)
    assert max(b.floor for b in plan.blocks) <= 28.0
    # Decay tax refuses the 23:00 blast: early ultra blocks stay off,
    # heating concentrates in the last hours despite the higher price.
    assert _frac_at(plan, T0 + 0.5 * 3600.0) == 0.0
    assert _frac_at(plan, T0 + 1.5 * 3600.0) == 0.0
    assert _frac_at(plan, T0 + 9.5 * 3600.0) > 0.9
    # Cheaper than the old behavior (8 h ultra blast + mid trickle ≈ 3.8 units).
    assert plan.cost < 3.0
    assert plan.sweeps <= MAX_SWEEPS


def test_allocation_crossover_price_beats_decay() -> None:
    """Two 1 h segments: early wins only when its price beats the decay tax."""
    dyn = SolverDynamics(alpha=0.5, t_out=0.0, beta_heat=10.0, beta_cool=10.0)
    # Contributions per full block-hour: early 4.78, late 7.86 (hand-computed).
    # Crossover price ratio = 4.78 / 7.86 = 0.608.
    common = dict(
        dynamics=dyn,
        side="heat",
        entry_temp=0.0,
        landmark_ts=T0 + 2 * 3600.0,
        landmark_temp=10.0,
        band_lo=-30.0,
        band_hi=40.0,
        block_dt_s=3600.0,
    )
    cheap_early = solve_span(segments=_segs((1.0, 0.5), (1.0, 1.0)), **common)
    assert _frac_at(cheap_early, T0) == pytest.approx(1.0)
    assert _frac_at(cheap_early, T0 + 3600.0) == pytest.approx((10.0 - 4.78) / 7.86, abs=0.05)

    dear_early = solve_span(segments=_segs((1.0, 0.8), (1.0, 1.0)), **common)
    assert _frac_at(dear_early, T0 + 3600.0) == pytest.approx(1.0)
    assert _frac_at(dear_early, T0) == pytest.approx((10.0 - 7.86) / 4.78, abs=0.05)


def test_degraded_when_capacity_insufficient() -> None:
    dyn = SolverDynamics(alpha=0.422, t_out=0.0, beta_heat=0.1, beta_cool=0.1)
    plan = solve_span(
        segments=_segs((2.0, 1.0)),
        dynamics=dyn,
        side="heat",
        entry_temp=18.0,
        landmark_ts=T0 + 2 * 3600.0,
        landmark_temp=22.0,
        band_lo=17.0,
        band_hi=28.0,
    )
    assert plan.degraded and not plan.feasible
    assert plan.landing_temp < 22.0
    assert all(b.fraction == 1.0 for b in plan.blocks)


def test_cooling_mirror_ceiling() -> None:
    dyn = SolverDynamics(alpha=0.05, t_out=30.0, beta_heat=5.0, beta_cool=5.0)
    plan = solve_span(
        segments=_segs((2.0, 1.0)),
        dynamics=dyn,
        side="cool",
        entry_temp=27.0,
        landmark_ts=T0 + 2 * 3600.0,
        landmark_temp=24.0,
        band_lo=18.0,
        band_hi=30.0,
        block_dt_s=900.0,
    )
    assert plan.feasible and not plan.degraded
    assert plan.landing_temp == pytest.approx(24.0, abs=0.05)
    # Ceiling starts at the plain entry and descends to the landmark.
    # Last 15-min block starts at 25.18: full cooling there lands 24.0.
    assert _floor_at(plan, T0) == pytest.approx(27.0, abs=0.6)
    assert _floor_at(plan, T0 + 2 * 3600.0 - 1.0) == pytest.approx(25.2, abs=0.6)
    assert _floor_at(plan, T0 + 2 * 3600.0 - 900.0) < _floor_at(plan, T0)


def test_zero_beta_coast_overshoot_is_feasible() -> None:
    dyn = SolverDynamics(alpha=0.05, t_out=0.0, beta_heat=0.0, beta_cool=0.0)
    plan = solve_span(
        segments=_segs((2.0, 1.0)),
        dynamics=dyn,
        side="heat",
        entry_temp=25.0,
        landmark_ts=T0 + 2 * 3600.0,
        landmark_temp=22.0,
        band_lo=17.0,
        band_hi=28.0,
    )
    assert plan.feasible and not plan.degraded
    assert plan.landing_temp == pytest.approx(25.0 * math.exp(-0.1), abs=0.05)
    assert all(b.fraction == 0.0 for b in plan.blocks)
    assert plan.stop_reason == "coast"


def test_cap_breach_repair_terminates_within_sweeps() -> None:
    """Cheap early price tempts an over-cap trajectory; repair shifts it late."""
    dyn = SolverDynamics(alpha=0.1, t_out=0.0, beta_heat=20.0, beta_cool=20.0)
    plan = solve_span(
        segments=_segs((1.5, 0.1), (1.5, 10.0)),
        dynamics=dyn,
        side="heat",
        entry_temp=10.0,
        landmark_ts=T0 + 3 * 3600.0,
        landmark_temp=27.0,
        band_lo=5.0,
        band_hi=28.0,
        block_dt_s=900.0,
    )
    assert plan.sweeps <= MAX_SWEEPS
    assert plan.sweeps >= 1
    assert plan.stop_reason in {"rel_cost", "abs_cost", "exact", "max_sweeps"}
    assert max(b.floor for b in plan.blocks) <= 28.0 + 1e-6
    if plan.feasible:
        assert plan.landing_temp == pytest.approx(27.0, abs=0.1)


def test_partload_penalty_spreads_allocation_to_mid_load() -> None:
    """Inverter penalty: slices near f=0.6 fill first, no block dithers high."""
    dyn = SolverDynamics(alpha=0.0, t_out=0.0, beta_heat=10.0, beta_cool=10.0)
    common = dict(
        segments=_segs((1.0, 1.0), (1.0, 1.0)),
        dynamics=dyn,
        side="heat",
        entry_temp=0.0,
        landmark_ts=T0 + 2 * 3600.0,
        landmark_temp=7.5,
        band_lo=-30.0,
        band_hi=40.0,
        block_dt_s=3600.0,
    )
    plain = solve_span(**common)
    assert _frac_at(plain, T0) == pytest.approx(0.75, abs=0.01)

    penalized = solve_span(**common, partload_penalty=lambda f: 1.0 + 0.35 * (f - 0.6) ** 2)
    fracs = sorted(b.fraction for b in penalized.blocks)
    assert fracs[0] == pytest.approx(0.25, abs=0.01)
    assert fracs[1] == pytest.approx(0.5, abs=0.01)
    assert penalized.landing_temp == pytest.approx(7.5, abs=0.05)


def test_cop_builder_cold_blocks_cost_more() -> None:
    mgr = TouManager(_make_hass())
    now = time.time()
    mgr._timeline = TouTimeline(
        [
            TouSegment(start=now, end=now + 16 * 3600.0, tier=TOU_TIER_OFF, rate=0.1),
        ],
        current_tier=TOU_TIER_OFF,
        current_rate=0.1,
    )
    room = _room(
        tou_store_enabled=True,
        comfort_heat=21.0,
        devices=[
            {
                "entity_id": "climate.ac",
                "type": "ac",
                "role": "auto",
                "seer2": 16.0,
                "inverter_type": "inverter",
            }
        ],
    )
    forecast = [{"temperature": 10.0}, {"temperature": 0.0}]
    builder = mgr.make_price_series_builder(room, {"tou_cop_weighting": True}, outdoor_forecast=forecast)
    assert builder is not None
    values = builder(now, 2, 60.0)
    # Same tier/price: the colder block has the worse COP, so it weighs more.
    assert values[1] > values[0]
    assert sum(values) / len(values) == pytest.approx(1.0)

    plain = mgr.make_price_series_builder(room, {}, outdoor_forecast=forecast)
    assert plain is not None
    assert plain(now, 2, 60.0)[0] == plain(now, 2, 60.0)[1]


def test_cop_anchors_and_capacity_ratio() -> None:
    specs = _device_specs(
        {
            "devices": [
                {
                    "entity_id": "climate.ac",
                    "type": "ac",
                    "seer2": 16.0,
                    "btu_heating": 24000.0,
                    "low_temp_btu": 12000.0,
                    "low_temp_point_c": -15.0,
                    "inverter_type": "inverter",
                }
            ]
        }
    )
    assert specs["seer2"] == 16.0
    assert _capacity_ratio(8.3, specs) == pytest.approx(1.0)
    assert _capacity_ratio(-15.0, specs) == pytest.approx(0.5)
    # SEER2 eta (16/3.412/27 = 0.174 vs 0.45 default) times the 0.85
    # capacity factor at the low-temp point: ratio ~0.33 of the no-spec COP.
    assert _cop_at(-15.0, specs, 21.0) / _cop_at(-15.0, {}, 21.0) == pytest.approx(0.33, abs=0.05)
    # Colder outdoors always mean worse heating COP.
    assert _cop_at(0.0, specs, 21.0) < _cop_at(10.0, specs, 21.0)


def test_fuel_efficiency_dispatch() -> None:
    gas = {"fuel_type": "gas", "afue_pct": 96.0}
    # AFUE is constant across outdoor temperature (no heat-pump falloff).
    assert _efficiency_at(-15.0, gas, 21.0) == pytest.approx(0.96)
    assert _efficiency_at(10.0, gas, 21.0) == pytest.approx(0.96)
    assert _capacity_ratio(-15.0, gas) == 1.0
    # Unrated fuel-burning defaults to a legacy 80% furnace.
    assert _efficiency_at(0.0, {"fuel_type": "oil"}, 21.0) == pytest.approx(0.80)

    dual = {"fuel_type": "dual_fuel", "afue_pct": 95.0, "seer2": 16.0}
    assert _efficiency_at(-10.0, dual, 21.0) == pytest.approx(0.95)  # heat: gas
    assert _efficiency_at(35.0, dual, 24.0, "cool") > 2.0  # cool: heat pump COP

    resistance = {"fuel_type": "electric", "electric_type": "resistance"}
    assert _efficiency_at(-10.0, resistance, 21.0) == pytest.approx(1.0)
    assert _efficiency_at(10.0, resistance, 21.0) == pytest.approx(1.0)
    assert _capacity_ratio(-10.0, resistance) == 1.0

    # Heat pump default is untouched by the fuel dispatch.
    assert _efficiency_at(0.0, {}, 21.0) < _efficiency_at(10.0, {}, 21.0)


def test_three_slot_aux_switchover() -> None:
    resistance_aux = {
        "heat_fuel": "heat_pump",
        "heat_fuel_aux": "resistance",
        "min_operating_temp_c": -5.0,
    }
    # Below the cutoff the resistance aux carries the heat at eta 1.0.
    assert _efficiency_at(-10.0, resistance_aux, 21.0) == pytest.approx(1.0)
    assert _efficiency_at(10.0, resistance_aux, 21.0) > 2.0

    gas_aux = {
        "heat_fuel": "heat_pump",
        "heat_fuel_aux": "gas",
        "afue_pct": 95.0,
        "min_operating_temp_c": -5.0,
    }
    assert _efficiency_at(-10.0, gas_aux, 21.0) == pytest.approx(0.95)
    assert _efficiency_at(10.0, gas_aux, 21.0) > 2.0

    settings = {"fuel_costs": {"gas": 0.05}}
    # The typed gas cost applies only in the aux band.
    assert _fuel_cost_for(gas_aux, settings, "heat", -10.0) == pytest.approx(0.05)
    assert _fuel_cost_for(gas_aux, settings, "heat", 10.0) is None


def test_three_slot_active_flags_gate_pricing() -> None:
    inactive_gas = {"heat_fuel": "gas", "afue_pct": 96.0, "heat_active": False}
    # Heat falls back to the generic heat-pump proxy, not the AFUE constant.
    assert _efficiency_at(0.0, inactive_gas, 21.0) > 2.0
    assert _fuel_cost_for(inactive_gas, {"fuel_costs": {"gas": 0.05}}, "heat") is None

    inactive_cool = {"cool_fuel": "gas", "cool_eta_pct": 150.0, "cool_active": False}
    assert _efficiency_at(35.0, inactive_cool, 24.0, "cool") > 2.0


def test_three_slot_fuel_fired_cooling_and_split() -> None:
    fuel_cool = {"cool_fuel": "propane", "cool_eta_pct": 150.0}
    assert _efficiency_at(35.0, fuel_cool, 24.0, "cool") == pytest.approx(1.5)

    split = {
        "heat_fuel": "gas",
        "afue_pct": 96.0,
        "cool_fuel": "heat_pump",
        "seer2": 16.0,
    }
    assert _efficiency_at(-10.0, split, 21.0) == pytest.approx(0.96)
    assert _efficiency_at(35.0, split, 24.0, "cool") > 2.0

    # Fuel-fired cooling prices from its typed cost over cool_eta_pct,
    # against the shared reference mean of electricity and fuel costs.
    settings = {"fuel_costs": {"gas": 0.05}, "tou_price_history": {"off": {"rate": 0.1}}}
    weight = _effective_price(1.0, {"cool_fuel": "gas", "cool_eta_pct": 150.0}, settings, 35.0, 24.0, "cool")
    assert weight == pytest.approx((0.05 / 1.5) / 0.075)
    # Inactive cool slot falls back to the electric COP path (capped COP 10).
    inactive = {"cool_fuel": "gas", "cool_eta_pct": 150.0, "cool_active": False}
    assert _effective_price(1.0, inactive, settings, 35.0, 24.0, "cool") == pytest.approx(0.1)


def test_normalize_preserves_nameplate_specs() -> None:
    normalized = _normalize_fuel_specs({"fuel_type": "gas", "afue_pct": 96.0, "seer2": 16.0})
    assert normalized["heat_fuel"] == "gas"
    assert normalized["heat_fuel_aux"] == ""
    assert normalized["cool_fuel"] == ""
    assert normalized["afue_pct"] == 96.0
    assert normalized["seer2"] == 16.0

    dual = _normalize_fuel_specs({"fuel_type": "dual_fuel", "afue_pct": 95.0})
    assert dual["heat_fuel"] == "gas"
    assert dual["cool_fuel"] == "heat_pump"
    assert dual["afue_pct"] == 95.0


def test_device_specs_carries_three_slot_keys() -> None:
    specs = _device_specs(
        {
            "devices": [
                {"entity_id": "climate.ac", "type": "ac"},
                {
                    "entity_id": "climate.hp",
                    "type": "ac",
                    "heat_fuel": "resistance",
                    "heat_active": False,
                    "cool_eta_pct": 120.0,
                },
            ]
        }
    )
    assert specs["heat_fuel"] == "resistance"
    assert specs["heat_active"] is False
    assert specs["cool_eta_pct"] == 120.0


def test_device_specs_group_specs_override_and_fill() -> None:
    """Group specs are canonical: they override stale per-device values, fill
    gaps from them, and never touch the per-head-unit capacity."""
    room = {
        "devices": [
            {
                "entity_id": "climate.ac_a",
                "type": "ac",
                "btu_heating": 18000.0,  # stale per-device value
                "low_temp_btu": 9000.0,  # gap the group does not carry
                "btu_head": 12000.0,
            }
        ]
    }
    settings = {
        "compressor_groups": [
            {
                "id": "outdoor",
                "members": ["climate.ac_a", "climate.ac_b"],
                "btu_heating": 36000.0,
                "seer2": 17.5,
            }
        ]
    }
    specs = _device_specs(room, settings)
    assert specs["btu_heating"] == 36000.0  # group wins
    assert specs["seer2"] == 17.5  # group only
    assert specs["low_temp_btu"] == 9000.0  # device fills the gap
    assert specs["btu_head"] == 12000.0  # per-head value untouched

    # Without settings (or without a group) the device specs stand alone.
    solo = _device_specs(room)
    assert solo["btu_heating"] == 18000.0 and "seer2" not in solo
    other = _device_specs(room, {"compressor_groups": [{"members": ["climate.other"]}]})
    assert other["btu_heating"] == 18000.0


def test_partload_penalty_burner_shapes() -> None:
    single = _partload_penalty({"burner_stages": "single_stage"})
    assert single is not None and single(0.1) > single(0.9)
    modulating = _partload_penalty({"burner_stages": "modulating"})
    assert modulating is not None and modulating(0.1) > modulating(0.6)
    # Resistance without staging info behaves like fixed-speed electric.
    resistance = _partload_penalty({"fuel_type": "electric", "electric_type": "resistance"})
    assert resistance is not None and resistance(0.1) > resistance(0.9)
    assert _partload_penalty({}) is None


def test_fuel_costs_join_known_costs() -> None:
    settings = {
        "tou_price_history": {"off": {"rate": 0.1}},
        "fuel_costs": {"gas": 0.05, "oil": 0.09, "propane": 0.0},
    }
    costs = _positive_known_costs(settings)
    assert 0.1 in costs and 0.05 in costs and 0.09 in costs
    assert 0.0 not in costs  # typed zero is not a positive known cost


def test_cop_builder_gas_room_flat_across_outdoor() -> None:
    mgr = TouManager(_make_hass())
    now = time.time()
    mgr._timeline = TouTimeline(
        [TouSegment(start=now, end=now + 16 * 3600.0, tier=TOU_TIER_OFF, rate=0.1)],
        current_tier=TOU_TIER_OFF,
        current_rate=0.1,
    )
    room = _room(
        tou_store_enabled=True,
        comfort_heat=21.0,
        devices=[
            {
                "entity_id": "climate.furnace",
                "type": "ac",
                "role": "auto",
                "fuel_type": "gas",
                "afue_pct": 96.0,
                "burner_stages": "modulating",
            }
        ],
    )
    settings = {
        "tou_cop_weighting": True,
        "fuel_costs": {"gas": 0.05},
        "tou_price_history": {"off": {"rate": 0.1}},
    }
    forecast = [{"temperature": 10.0}, {"temperature": -10.0}]
    builder = mgr.make_price_series_builder(room, settings, outdoor_forecast=forecast)
    assert builder is not None
    values = builder(now, 2, 60.0)
    # Gas efficiency is outdoor-independent: both blocks weigh the same.
    assert values[0] == pytest.approx(values[1])
    # Delivered cost: (0.05/0.96) / mean-known ((0.1+0.05)/2) = 0.694, normalized to mean 1.
    assert values[0] == pytest.approx(1.0)


# ---------------------------------------------------------------------------
# Integration through TouManager.make_adjuster
# ---------------------------------------------------------------------------


def _make_hass() -> MagicMock:
    hass = MagicMock()
    hass.states.get = MagicMock(return_value=None)
    hass.services.async_call = AsyncMock(return_value=None)
    store = MagicMock()
    store.async_save_settings = AsyncMock()
    hass.data = {DOMAIN: {"store": store}}
    return hass


def _room(**overrides) -> dict:
    room = {
        "area_id": "living",
        "comfort_heat": 21.0,
        "comfort_cool": 24.0,
        "eco_heat": 17.0,
        "eco_cool": 27.0,
    }
    room.update(overrides)
    return room


def _room_schedule(*defs: dict) -> tuple[dict, dict]:
    rules = [{"id": f"rl{i}", "name": f"rule {i}", **d} for i, d in enumerate(defs)]
    rows = [{"id": f"row{i}", "rule_id": f"rl{i}", "enabled": True} for i in range(len(defs))]
    return _room(tou_schedule_enabled=True, tou_overrides=rows), {"tou_rules": rules}


def _morning_boost_setup() -> tuple[TouManager, dict, dict, float]:
    """2026-12-11 scenario: ultra-low ended 30 min ago, landmark in 2 h."""
    mgr = TouManager(_make_hass())
    now = time.time()
    start = now - 8 * 3600.0
    flip = now - 30 * 60.0
    mgr._timeline = TouTimeline(
        [
            TouSegment(start=now, end=now + 3.5 * 3600.0, tier=TOU_TIER_MID),
            TouSegment(start=now + 3.5 * 3600.0, end=now + 16 * 3600.0, tier=TOU_TIER_PEAK),
        ],
        current_tier=TOU_TIER_MID,
        current_rate=None,
        past_edges=[(start, TOU_TIER_ULTRA_LOW, TOU_TIER_ULTRA_LOW), (flip, TOU_TIER_ULTRA_LOW, TOU_TIER_MID)],
    )
    clock = dt_util.as_local(dt_util.utc_from_timestamp(now + 2 * 3600.0)).strftime("%H:%M")
    room, settings = _room_schedule(
        {"tier": "mid", "edge": "start", "action": "set", "heat": "eco", "until": "tier_window"},
        {"tier": "ultra_low", "edge": "start", "action": "arrive", "heat": 22.0, "clock": clock},
    )
    return mgr, room, settings, now


def test_solver_morning_boost_floor_not_saturated() -> None:
    mgr, room, settings, now = _morning_boost_setup()
    dyn = SolverDynamics(alpha=0.422, t_out=0.0, beta_heat=11.87, beta_cool=9.375)
    adjust = mgr.make_adjuster(
        room,
        settings,
        decay=dyn,
        plain_series=lambda ts: TargetTemps(heat=21.0, cool=None),
    )
    assert adjust is not None
    # Floor starts at the plain entry (21), not the legacy clamped 28/flat 22.
    assert adjust(now + 10.0, TargetTemps(heat=21.0, cool=None)).heat == pytest.approx(21.0, abs=0.3)
    # Floor rises toward the 22 landmark as the clock approaches.
    assert adjust(now + 110 * 60.0, TargetTemps(heat=21.0, cool=None)).heat > 21.3
    # Past the clock the mid-peak eco setback resumes.
    assert adjust(now + 2 * 3600.0 + 120.0, TargetTemps(heat=21.0, cool=None)).heat == 17.0


def test_solver_off_falls_back_to_legacy_flat_arrive() -> None:
    mgr, room, settings, now = _morning_boost_setup()
    dyn = SolverDynamics(alpha=0.422, t_out=0.0, beta_heat=11.87, beta_cool=9.375)
    adjust = mgr.make_adjuster(
        room,
        {**settings, "tou_arrive_solver": False},
        decay=dyn,
        plain_series=lambda ts: TargetTemps(heat=21.0, cool=None),
    )
    assert adjust is not None
    # Legacy path with no tuple decay: flat arrive temp.
    assert adjust(now + 10.0, TargetTemps(heat=21.0, cool=None)).heat == 22.0


def test_solver_store_run_lands_relax_floor() -> None:
    mgr = TouManager(_make_hass())
    now = time.time()
    mgr._timeline = TouTimeline(
        [
            TouSegment(start=now, end=now + 4 * 3600.0, tier=TOU_TIER_OFF),
            TouSegment(start=now + 4 * 3600.0, end=now + 9 * 3600.0, tier=TOU_TIER_PEAK),
        ],
        current_tier=TOU_TIER_OFF,
        current_rate=None,
    )
    dyn = SolverDynamics(alpha=0.05, t_out=0.0, beta_heat=10.0, beta_cool=10.0)
    adjust = mgr.make_adjuster(
        _room(tou_store_enabled=True),
        {},
        decay=dyn,
        plain_series=lambda ts: TargetTemps(heat=21.0, cool=24.0),
    )
    assert adjust is not None
    # Early off-peak: plain target stands (floor below plain).
    assert adjust(now + 3600.0, TargetTemps(heat=21.0, cool=24.0)).heat == 21.0
    # At run start the room carries the precharged coast value for landing
    # the relax floor (18) at run end: 18 * e^(0.05*5) = 23.1.
    assert adjust(now + 4 * 3600.0 + 600.0, TargetTemps(heat=21.0, cool=24.0)).heat == pytest.approx(23.1, abs=1.2)
    # Near run end the floor settles onto the relax floor (18).
    assert adjust(now + 9 * 3600.0 - 600.0, TargetTemps(heat=21.0, cool=24.0)).heat == pytest.approx(18.0, abs=1.0)
