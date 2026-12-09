"""Tests for parked climate modes in the coordinator update cycle.

The parked modes (fan_only / dry / device_auto / off) stop ThermalAccountant's
temperature control and hold the room's devices in the mode itself; a
change-mode tariff rule parks the same way for its window only.
"""

from __future__ import annotations

from unittest.mock import AsyncMock, MagicMock

import pytest

from custom_components.thermalaccountant.const import MODE_FAN, MODE_IDLE
from custom_components.thermalaccountant.control.rhc_controller import clear_command_cache
from tests.conftest import make_mock_states_get

from .conftest import SAMPLE_ROOM, _create_coordinator, _make_store_mock

AC = {"entity_id": "climate.ac_park", "type": "ac", "role": "auto"}


def _ac_state(mode="off"):
    state = MagicMock()
    state.state = mode
    state.attributes = {
        "hvac_modes": ["off", "heat", "cool", "fan_only", "dry", "auto"],
        "fan_modes": ["auto", "low", "high"],
        "fan_mode": "auto",
        "min_temp": 16.0,
        "max_temp": 30.0,
        "temperature": 22.0,
        "current_temperature": 18.0,
    }
    return state


def _calls(hass, service):
    return [c for c in hass.services.async_call.call_args_list if len(c[0]) > 1 and c[0][1] == service]


async def _cycle(hass, entry, *, room, settings=None, states=None):
    store = _make_store_mock({room["area_id"]: room}, settings or {})
    store.async_update_room = AsyncMock()
    hass.data = {"thermalaccountant": {"store": store}}
    extra = dict(states or {})
    ac_mode = extra.pop("_ac_mode", "off")

    def _get(entity_id):
        if entity_id == AC["entity_id"]:
            return _ac_state(ac_mode)
        if entity_id.startswith("schedule."):
            s = MagicMock()
            s.state = "on"
            s.attributes = {}
            return s
        if entity_id in extra:
            s = MagicMock()
            s.state = extra[entity_id]
            s.attributes = {"unit_of_measurement": "CAD/kWh"}
            return s
        return make_mock_states_get(temp="18.0")(entity_id)

    hass.states.get = MagicMock(side_effect=_get)
    hass.services.async_call = AsyncMock()
    coordinator = _create_coordinator(hass, entry)
    data = await coordinator._async_update_data()
    return data, coordinator, hass, store


@pytest.mark.asyncio
async def test_fan_only_mode_parks_ac_and_stops_control(hass, mock_config_entry) -> None:
    clear_command_cache()
    room = {**SAMPLE_ROOM, "thermostats": [], "acs": [AC["entity_id"]], "devices": [AC], "climate_mode": "fan_only"}
    data, _, hass2, _store = await _cycle(hass, mock_config_entry, room=room, states={"_ac_mode": "off"})
    state = data["rooms"][room["area_id"]]
    assert state["mode"] == MODE_FAN
    assert state["parked_mode"] == "fan_only"
    assert state["tou_hold"] is None  # the user's mode, not a rule
    assert state["heat_target"] is None and state["cool_target"] is None
    hvac = [c[0][2] for c in _calls(hass2, "set_hvac_mode") if c[0][0] == "climate"]
    assert {"entity_id": AC["entity_id"], "hvac_mode": "fan_only"} in hvac
    # No temperature commands while parked
    temps = [c for c in _calls(hass2, "set_temperature") if c[0][0] == "climate"]
    assert all(c[0][2].get("entity_id") != AC["entity_id"] for c in temps)


@pytest.mark.asyncio
async def test_device_auto_mode_sends_auto(hass, mock_config_entry) -> None:
    clear_command_cache()
    room = {**SAMPLE_ROOM, "thermostats": [], "acs": [AC["entity_id"]], "devices": [AC], "climate_mode": "device_auto"}
    data, _, hass2, _store = await _cycle(hass, mock_config_entry, room=room, states={"_ac_mode": "off"})
    assert data["rooms"][room["area_id"]]["mode"] == "device_auto"
    hvac = [c[0][2] for c in _calls(hass2, "set_hvac_mode") if c[0][0] == "climate"]
    assert {"entity_id": AC["entity_id"], "hvac_mode": "auto"} in hvac


@pytest.mark.asyncio
async def test_off_mode_switches_devices_off(hass, mock_config_entry) -> None:
    clear_command_cache()
    room = {**SAMPLE_ROOM, "thermostats": [], "acs": [AC["entity_id"]], "devices": [AC], "climate_mode": "off"}
    data, _, hass2, _store = await _cycle(hass, mock_config_entry, room=room, states={"_ac_mode": "cool"})
    state = data["rooms"][room["area_id"]]
    assert state["mode"] == MODE_IDLE
    assert state["parked_mode"] == "off"
    assert state["force_off"] is True
    off = [c[0][2] for c in _calls(hass2, "set_hvac_mode") if c[0][0] == "climate"] + [
        c[0][2] for c in _calls(hass2, "turn_off") if c[0][0] == "climate"
    ]
    assert any(c.get("entity_id") == AC["entity_id"] for c in off)


@pytest.mark.asyncio
async def test_change_mode_rule_parks_room_and_reports_hold(hass, mock_config_entry) -> None:
    clear_command_cache()
    rule = {
        "id": "rl-park",
        "name": "peak fan",
        "tier": "peak",
        "edge": "start",
        "action": "change_mode",
        "heat": "fan_only",
        "cool": "fan_only",
        "until": "tier_window",
    }
    room = {
        **SAMPLE_ROOM,
        "thermostats": [],
        "acs": [AC["entity_id"]],
        "devices": [AC],
        "climate_mode": "auto",
        "tou_schedule_enabled": True,
        "tou_overrides": [{"id": "row1", "rule_id": "rl-park", "enabled": True}],
    }
    settings = {
        "tou_enabled": True,
        "tou_period_entity": "sensor.tou_period",
        "tou_rules": [rule],
    }
    data, _, hass2, _store = await _cycle(
        hass,
        mock_config_entry,
        room=room,
        settings=settings,
        states={"sensor.tou_period": "ulo_on_peak", "_ac_mode": "off"},
    )
    state = data["rooms"][room["area_id"]]
    assert state["mode"] == MODE_FAN
    assert state["tou_hold"] == "fan_only"
    assert state["tou_hold_rule"] == "rl-park"  # the shared rule key, not one side record
    hvac = [c[0][2] for c in _calls(hass2, "set_hvac_mode") if c[0][0] == "climate"]
    assert {"entity_id": AC["entity_id"], "hvac_mode": "fan_only"} in hvac


@pytest.mark.asyncio
async def test_change_mode_rule_hold_releases_after_window(hass, mock_config_entry) -> None:
    """With the period gone the room controls normally again: no park, targets live."""
    clear_command_cache()
    room = {
        **SAMPLE_ROOM,
        "thermostats": [],
        "acs": [AC["entity_id"]],
        "devices": [AC],
        "climate_mode": "auto",
        "tou_schedule_enabled": True,
        "tou_overrides": [{"id": "row1", "rule_id": "rl-park", "enabled": True}],
    }
    rule = {
        "id": "rl-park",
        "name": "peak fan",
        "tier": "peak",
        "edge": "start",
        "action": "change_mode",
        "heat": "fan_only",
        "cool": "fan_only",
        "until": "tier_window",
    }
    settings = {"tou_enabled": True, "tou_period_entity": "sensor.tou_period", "tou_rules": [rule]}
    data, _, _, _store = await _cycle(
        hass,
        mock_config_entry,
        room=room,
        settings=settings,
        states={"sensor.tou_period": "ulo_off_peak", "_ac_mode": "off"},
    )
    state = data["rooms"][room["area_id"]]
    assert state["tou_hold"] is None
    assert state["parked_mode"] is None
    # Off-peak again: the schedule runs and the room heats toward comfort
    assert state["mode"] == "heating"
    assert state["heat_target"] is not None


@pytest.mark.asyncio
async def test_change_mode_hold_cancelled_by_hand_mode_change(hass, mock_config_entry) -> None:
    """Picking a mode by hand during a rule's park ends the hold for its window."""
    clear_command_cache()
    rule = {
        "id": "rl-park",
        "name": "peak fan",
        "tier": "peak",
        "edge": "start",
        "action": "change_mode",
        "heat": "fan_only",
        "cool": "fan_only",
        "until": "tier_window",
    }
    room = {
        **SAMPLE_ROOM,
        "thermostats": [],
        "acs": [AC["entity_id"]],
        "devices": [AC],
        "climate_mode": "auto",
        "tou_schedule_enabled": True,
        "tou_overrides": [{"id": "row1", "rule_id": "rl-park", "enabled": True}],
    }
    settings = {"tou_enabled": True, "tou_period_entity": "sensor.tou_period", "tou_rules": [rule]}
    store = _make_store_mock({room["area_id"]: room}, settings)
    store.async_update_room = AsyncMock()
    hass.data = {"thermalaccountant": {"store": store}}

    def _get(entity_id):
        if entity_id == AC["entity_id"]:
            return _ac_state("off")
        if entity_id.startswith("schedule."):
            s = MagicMock()
            s.state = "on"
            s.attributes = {}
            return s
        if entity_id == "sensor.tou_period":
            s = MagicMock()
            s.state = "ulo_on_peak"
            s.attributes = {"unit_of_measurement": "CAD/kWh"}
            return s
        return make_mock_states_get(temp="18.0")(entity_id)

    hass.states.get = MagicMock(side_effect=_get)
    hass.services.async_call = AsyncMock()
    coordinator = _create_coordinator(hass, mock_config_entry)

    data = await coordinator._async_update_data()
    assert data["rooms"][room["area_id"]]["tou_hold"] == "fan_only"

    # The user picks a mode while the room is parked
    room["climate_mode"] = "heat_only"
    data = await coordinator._async_update_data()
    state = data["rooms"][room["area_id"]]
    assert state["tou_hold"] is None
    assert state["parked_mode"] is None
    store.async_update_room.assert_awaited()
    written = store.async_update_room.call_args[0][1]
    assert written["tou_mode_cancels"]["rl-park"] > 0
