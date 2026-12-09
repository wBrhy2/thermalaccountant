"""Tests for ThermalAccountant binary sensor platform."""

from __future__ import annotations

from unittest.mock import MagicMock

import pytest

from custom_components.thermalaccountant.binary_sensor import (
    ThermalAccountantCoverPausedSensor,
    _create_room_binary_sensors,
    async_setup_entry,
)
from custom_components.thermalaccountant.const import DOMAIN


@pytest.fixture
def mock_coordinator():
    coordinator = MagicMock()
    coordinator.data = {"rooms": {"living_room": {"cover_auto_paused": False}}}
    return coordinator


def test_cover_paused_off(mock_coordinator):
    """Binary sensor OFF when no user override active."""
    mock_coordinator.data = {"rooms": {"living_room": {"cover_auto_paused": False}}}
    sensor = ThermalAccountantCoverPausedSensor(mock_coordinator, "living_room")
    assert sensor.is_on is False


def test_cover_paused_on(mock_coordinator):
    """Binary sensor ON when user override is active."""
    mock_coordinator.data = {"rooms": {"living_room": {"cover_auto_paused": True}}}
    sensor = ThermalAccountantCoverPausedSensor(mock_coordinator, "living_room")
    assert sensor.is_on is True


def test_cover_paused_missing_room(mock_coordinator):
    """Binary sensor returns False when room doesn't exist."""
    mock_coordinator.data = {"rooms": {}}
    sensor = ThermalAccountantCoverPausedSensor(mock_coordinator, "nonexistent")
    assert sensor.is_on is False


def test_cover_paused_missing_key(mock_coordinator):
    """Binary sensor returns False when cover_auto_paused key is missing."""
    mock_coordinator.data = {"rooms": {"living_room": {}}}
    sensor = ThermalAccountantCoverPausedSensor(mock_coordinator, "living_room")
    assert sensor.is_on is False


def test_binary_sensor_unique_id_and_entity_id(mock_coordinator):
    """Binary sensor has correct unique_id and entity_id."""
    sensor = ThermalAccountantCoverPausedSensor(mock_coordinator, "living_room")
    assert sensor.unique_id == "thermalaccountant_living_room_cover_paused"
    assert sensor.entity_id == "binary_sensor.thermalaccountant_living_room_cover_paused"


def test_create_room_binary_sensors(mock_coordinator):
    """Factory creates exactly one binary sensor per room."""
    sensors = _create_room_binary_sensors(mock_coordinator, "living_room")
    assert len(sensors) == 1
    assert isinstance(sensors[0], ThermalAccountantCoverPausedSensor)


def test_cover_paused_coordinator_data_none(mock_coordinator):
    """Binary sensor returns False when coordinator.data is None (before first update)."""
    mock_coordinator.data = None
    sensor = ThermalAccountantCoverPausedSensor(mock_coordinator, "living_room")
    assert sensor.is_on is False


@pytest.mark.asyncio
async def test_async_setup_entry_creates_entities_for_rooms_with_covers():
    """async_setup_entry creates binary sensors for rooms with covers configured."""
    coordinator = MagicMock()
    coordinator._binary_sensor_entity_areas = set()

    store = MagicMock()
    store.get_rooms.return_value = {
        "living_room": {"covers": ["cover.blinds"]},
        "bedroom": {},  # no covers — should be skipped
    }

    entry = MagicMock()
    entry.entry_id = "test_entry"

    hass = MagicMock()
    hass.data = {DOMAIN: {entry.entry_id: coordinator, "store": store}}

    async_add_entities = MagicMock()

    await async_setup_entry(hass, entry, async_add_entities)

    # Callback stored on coordinator
    assert coordinator.async_add_binary_sensor_entities is async_add_entities
    # Only living_room has covers, so one entity created
    async_add_entities.assert_called_once()
    entities = async_add_entities.call_args[0][0]
    assert len(entities) == 1
    assert isinstance(entities[0], ThermalAccountantCoverPausedSensor)
    # Area tracked
    assert "living_room" in coordinator._binary_sensor_entity_areas
    assert "bedroom" not in coordinator._binary_sensor_entity_areas


@pytest.mark.asyncio
async def test_async_setup_entry_no_covers_no_entities():
    """async_setup_entry does not call async_add_entities when no rooms have covers."""
    coordinator = MagicMock()
    coordinator._binary_sensor_entity_areas = set()

    store = MagicMock()
    store.get_rooms.return_value = {"bedroom": {}}

    entry = MagicMock()
    entry.entry_id = "test_entry"

    hass = MagicMock()
    hass.data = {DOMAIN: {entry.entry_id: coordinator, "store": store}}

    async_add_entities = MagicMock()

    await async_setup_entry(hass, entry, async_add_entities)

    async_add_entities.assert_not_called()


def _aq_coordinator(live, room=None):
    coordinator = MagicMock()
    coordinator.data = {"rooms": {"bed": live}}
    coordinator.hass.data = {DOMAIN: {"store": MagicMock(get_room=MagicMock(return_value=room or {}))}}
    return coordinator


def test_air_quality_sensor_reads_the_live_state():
    from custom_components.thermalaccountant.binary_sensor import ThermalAccountantAirQualitySensor

    live = {
        "co2": 1250.0,
        "voc": None,
        "air_quality_bad": True,
        "air_quality_reason": "co2",
        "ventilation_active": True,
    }
    sensor = ThermalAccountantAirQualitySensor(_aq_coordinator(live, {"display_name": "Bedroom"}), "bed")
    assert sensor.unique_id == "thermalaccountant_bed_air_quality"
    assert sensor.entity_id == "binary_sensor.thermalaccountant_bed_air_quality"
    assert sensor.translation_placeholders == {"room": "Bedroom"}
    assert sensor.is_on is True
    assert sensor.available is True
    assert sensor.extra_state_attributes == {"co2": 1250.0, "voc": None, "reason": "co2", "ventilation_active": True}


def test_air_quality_sensor_unavailable_without_a_reading():
    from custom_components.thermalaccountant.binary_sensor import ThermalAccountantAirQualitySensor

    coordinator = _aq_coordinator({"co2": None, "voc": None, "air_quality_bad": False})
    sensor = ThermalAccountantAirQualitySensor(coordinator, "bed")
    assert sensor.available is False
    assert sensor.is_on is False
    coordinator.data = None
    assert sensor.is_on is False


@pytest.mark.asyncio
async def test_async_setup_entry_creates_the_air_quality_sensor_next_to_the_cover_one():
    from custom_components.thermalaccountant.binary_sensor import ThermalAccountantAirQualitySensor

    coordinator = MagicMock()
    coordinator._binary_sensor_entity_areas = set()
    coordinator._air_quality_entity_areas = set()
    store = MagicMock()
    store.get_rooms.return_value = {
        "living_room": {"covers": ["cover.blinds"], "co2_sensor": "sensor.co2"},
        "garden": {"co2_sensor": "sensor.garden_co2", "is_outdoor": True},
    }
    store.get_room.return_value = {"display_name": "Living room"}
    entry = MagicMock()
    entry.entry_id = "test_entry"
    hass = MagicMock()
    hass.data = {DOMAIN: {entry.entry_id: coordinator, "store": store}}
    coordinator.hass = hass
    add = MagicMock()
    await async_setup_entry(hass, entry, add)
    entities = add.call_args[0][0]
    assert [type(e) for e in entities] == [ThermalAccountantCoverPausedSensor, ThermalAccountantAirQualitySensor]
    assert coordinator._air_quality_entity_areas == {"living_room"}
