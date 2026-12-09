"""Tests for the activity-log wiring in the coordinator."""

from __future__ import annotations

import time

import pytest

from custom_components.thermalaccountant.const import MODE_HEATING, MODE_IDLE
from custom_components.thermalaccountant.utils.activity_log import (
    KIND_MODE,
    KIND_OVERRIDE,
    KIND_PRESENCE,
    KIND_TARGET,
    ActivityLog,
)
from tests.coordinator.conftest import SAMPLE_ROOM, _create_coordinator


def _state(**overrides) -> dict:
    base = {
        "mode": MODE_IDLE,
        "target_temp": 21.0,
        "device_setpoint": 22.0,
        "heating_power": 0,
        "target_reason": "",
        "price_level": None,
        "rhc_active": True,
        "window_open": False,
        "force_off": False,
        "presence_away": False,
        "occupancy_vacant": False,
        "compressor_protection_active": False,
        "compressor_protection_reason": None,
        "coil_dry_active": False,
        "coil_dry_phase": None,
        "mold_prevention_active": False,
        "override_active": False,
        "override_type": None,
        "override_suppressed": False,
    }
    base.update(overrides)
    return base


@pytest.fixture
def activity_coordinator(hass, mock_config_entry, tmp_path):
    coordinator = _create_coordinator(hass, mock_config_entry)
    coordinator._activity_enabled = True
    coordinator._activity_log = ActivityLog(str(tmp_path / "activity.json"))
    return coordinator


def test_get_activity_reports_disabled(hass, mock_config_entry) -> None:
    coordinator = _create_coordinator(hass, mock_config_entry)
    assert coordinator.get_activity() == {"enabled": False, "events": []}


def test_observe_seeds_then_records(activity_coordinator) -> None:
    area = SAMPLE_ROOM["area_id"]
    now = time.time()
    # The first cycle only seeds the baseline: no events without a witness.
    activity_coordinator._activity_observe(area, _state(), now)
    assert activity_coordinator.get_activity()["events"] == []
    # A mode flip writes one event with the power share it went out with.
    activity_coordinator._activity_observe(area, _state(mode=MODE_HEATING, heating_power=80), now + 1)
    events = activity_coordinator.get_activity()["events"]
    assert [e["kind"] for e in events] == [KIND_MODE]
    assert events[0]["message"] == "idle → heating"
    assert events[0]["data"] == {"power": 80}
    # A target change writes a target event naming what set it.
    activity_coordinator._activity_observe(
        area, _state(mode=MODE_HEATING, heating_power=80, target_temp=18.0, target_reason="away"), now + 2
    )
    events = activity_coordinator.get_activity()["events"]
    assert [e["kind"] for e in events][:2] == [KIND_TARGET, KIND_MODE]
    assert events[0]["data"]["reason"] == "away"


def test_observe_ignores_sub_degree_wobble(activity_coordinator) -> None:
    area = SAMPLE_ROOM["area_id"]
    now = time.time()
    activity_coordinator._activity_observe(area, _state(target_temp=21.00), now)
    activity_coordinator._activity_observe(area, _state(target_temp=21.04), now + 1)
    assert activity_coordinator.get_activity()["events"] == []


def test_observe_records_override_and_gates(activity_coordinator) -> None:
    area = SAMPLE_ROOM["area_id"]
    now = time.time()
    activity_coordinator._activity_observe(area, _state(), now)
    activity_coordinator._activity_observe(
        area, _state(override_active=True, override_type="boost", window_open=True), now + 1
    )
    kinds = [e["kind"] for e in activity_coordinator.get_activity()["events"]]
    assert KIND_OVERRIDE in kinds
    assert "window" in kinds


def test_observe_records_manual_hold(activity_coordinator) -> None:
    """Entering and leaving the manual mode are presence events, newest first."""
    area = SAMPLE_ROOM["area_id"]
    now = time.time()
    state = dict(_state())
    state["manual_hold"] = False
    activity_coordinator._activity_observe(area, state, now)
    held = dict(state, manual_hold=True)
    activity_coordinator._activity_observe(area, held, now + 1)
    activity_coordinator._activity_observe(area, state, now + 2)
    events = activity_coordinator.get_activity()["events"]
    assert [e["kind"] for e in events] == [KIND_PRESENCE, KIND_PRESENCE]
    assert [e["message"] for e in events] == ["control resumed", "manual control"]


def test_serialize_rhc_plan_caps_the_horizon() -> None:
    from custom_components.thermalaccountant.const import ACTIVITY_LOG_PLAN_BLOCKS
    from custom_components.thermalaccountant.coordinator import ThermalAccountantCoordinator

    plan = type(
        "P",
        (),
        {
            "actions": [MODE_HEATING] * (ACTIVITY_LOG_PLAN_BLOCKS + 20),
            "power_fractions": [0.8] * (ACTIVITY_LOG_PLAN_BLOCKS + 20),
            "temperatures": [20.0 + i * 0.05 for i in range(ACTIVITY_LOG_PLAN_BLOCKS + 21)],
            "dt_minutes": 5.0,
            "preheat_blocks": 3,
            "lookahead_blocks": 6,
        },
    )()
    view = ThermalAccountantCoordinator._serialize_rhc_plan(plan)
    assert view is not None
    assert view["truncated"] is True
    assert len(view["actions"]) == ACTIVITY_LOG_PLAN_BLOCKS
    assert len(view["temperatures"]) == ACTIVITY_LOG_PLAN_BLOCKS + 1
    assert view["power_fractions"][0] == 0.8
    assert ThermalAccountantCoordinator._serialize_rhc_plan(None) is None
