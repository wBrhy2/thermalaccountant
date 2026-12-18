"""Tests for ThermalAccountant room store."""

from __future__ import annotations

from unittest.mock import AsyncMock

import pytest

from custom_components.thermalaccountant.const import DEFAULT_COMFORT_TEMP, DEFAULT_ECO_TEMP


@pytest.mark.asyncio
async def test_save_room_creates_new(store):
    """Saving a room with a new area_id creates it with defaults."""
    await store.async_load()

    room = await store.async_save_room("living_room", {})

    assert room["area_id"] == "living_room"
    assert room["thermostats"] == []
    assert room["acs"] == []
    assert room["temperature_sensor"] == ""
    assert room["humidity_sensor"] == ""
    assert room["climate_mode"] == "auto"
    assert room["schedules"] == []
    assert room["schedule_selector_entity"] == ""
    assert room["comfort_temp"] == DEFAULT_COMFORT_TEMP
    assert room["eco_temp"] == DEFAULT_ECO_TEMP
    assert room["climate_control_enabled"] is True


@pytest.mark.asyncio
async def test_save_room_updates_existing(store):
    """Saving a room twice updates the existing room."""
    await store.async_load()

    await store.async_save_room("living_room", {"thermostats": ["climate.lr_trv"]})
    updated = await store.async_save_room("living_room", {"thermostats": ["climate.lr_trv", "climate.lr_trv2"]})

    assert updated["area_id"] == "living_room"
    assert updated["thermostats"] == ["climate.lr_trv", "climate.lr_trv2"]


@pytest.mark.asyncio
async def test_save_room_with_all_fields(store):
    """Saving a room with all fields stores them correctly."""
    await store.async_load()

    room = await store.async_save_room(
        "bedroom",
        {
            "thermostats": ["climate.br_trv"],
            "acs": ["climate.br_ac"],
            "devices": [
                {"entity_id": "climate.br_trv", "type": "trv", "role": "auto", "heating_system_type": ""},
                {"entity_id": "climate.br_ac", "type": "ac", "role": "auto", "heating_system_type": ""},
            ],
            "temperature_sensor": "sensor.br_temp",
            "humidity_sensor": "sensor.br_humidity",
            "climate_mode": "heat_only",
            "schedules": [{"entity_id": "schedule.bedroom_heating"}],
            "schedule_selector_entity": "",
            "comfort_temp": 22.0,
            "eco_temp": 18.0,
        },
    )

    assert room["area_id"] == "bedroom"
    assert room["thermostats"] == ["climate.br_trv"]
    assert room["acs"] == ["climate.br_ac"]
    assert room["temperature_sensor"] == "sensor.br_temp"
    assert room["humidity_sensor"] == "sensor.br_humidity"
    assert room["climate_mode"] == "heat_only"
    assert room["schedules"] == [{"entity_id": "schedule.bedroom_heating"}]
    assert room["schedule_selector_entity"] == ""
    assert room["comfort_temp"] == 22.0
    assert room["eco_temp"] == 18.0


@pytest.mark.asyncio
async def test_get_rooms(store):
    """After saving a room it appears in get_rooms()."""
    await store.async_load()

    await store.async_save_room("living_room", {"thermostats": ["climate.lr_trv"]})

    rooms = store.get_rooms()
    assert "living_room" in rooms
    assert rooms["living_room"]["thermostats"] == ["climate.lr_trv"]


@pytest.mark.asyncio
async def test_get_room(store):
    """get_room returns the correct room or None."""
    await store.async_load()

    await store.async_save_room("kitchen", {"temperature_sensor": "sensor.kitchen_temp"})

    result = store.get_room("kitchen")
    assert result is not None
    assert result["area_id"] == "kitchen"
    assert result["temperature_sensor"] == "sensor.kitchen_temp"

    assert store.get_room("nonexistent_id") is None


@pytest.mark.asyncio
async def test_delete_room(store):
    """Deleting a room removes it from the store."""
    await store.async_load()

    await store.async_save_room("bathroom", {})
    await store.async_delete_room("bathroom")

    assert store.get_rooms() == {}


@pytest.mark.asyncio
async def test_delete_nonexistent_raises(store):
    """Deleting a room that doesn't exist raises KeyError."""
    await store.async_load()

    with pytest.raises(KeyError):
        await store.async_delete_room("nonexistent_id")


@pytest.mark.asyncio
async def test_load_restores_data(store):
    """Loading from store restores room data correctly."""
    stored_data = {
        "rooms": {
            "living_room": {
                "area_id": "living_room",
                "thermostats": ["climate.lr_trv"],
                "acs": [],
                "devices": [{"entity_id": "climate.lr_trv", "type": "trv", "role": "auto", "heating_system_type": ""}],
                "temperature_sensor": "sensor.lr_temp",
                "climate_mode": "auto",
                "schedules": [{"entity_id": "schedule.lr_heating"}],
                "schedule_selector_entity": "",
                "comfort_temp": 21.0,
                "eco_temp": 17.0,
            }
        }
    }
    store._store.async_load = AsyncMock(return_value=stored_data)

    await store.async_load()

    rooms = store.get_rooms()
    assert "living_room" in rooms
    assert rooms["living_room"]["thermostats"] == ["climate.lr_trv"]
    assert rooms["living_room"]["schedules"] == [{"entity_id": "schedule.lr_heating"}]
    assert rooms["living_room"]["schedule_selector_entity"] == ""
    assert rooms["living_room"]["comfort_temp"] == 21.0
    assert rooms["living_room"]["eco_temp"] == 17.0


@pytest.mark.asyncio
async def test_get_rooms_returns_copy(store):
    """get_rooms returns a copy, not the internal dict."""
    await store.async_load()

    await store.async_save_room("living_room", {})

    rooms = store.get_rooms()
    rooms.clear()
    assert store.get_rooms() != {}


@pytest.mark.asyncio
async def test_save_room_with_multiple_schedules(store):
    """Saving a room with multiple schedules stores them correctly."""
    await store.async_load()

    room = await store.async_save_room(
        "living_room",
        {
            "schedules": [
                {"entity_id": "schedule.morning"},
                {"entity_id": "schedule.evening"},
            ],
            "schedule_selector_entity": "input_boolean.schedule_toggle",
        },
    )

    assert room["schedules"] == [
        {"entity_id": "schedule.morning"},
        {"entity_id": "schedule.evening"},
    ]
    assert room["schedule_selector_entity"] == "input_boolean.schedule_toggle"


@pytest.mark.asyncio
async def test_get_settings_default_empty(store):
    """Fresh store returns empty settings dict."""
    await store.async_load()
    assert store.get_settings() == {}


@pytest.mark.asyncio
async def test_save_settings_persists(store):
    """Saving settings merges and persists."""
    await store.async_load()
    result = await store.async_save_settings({"outdoor_temp_sensor": "sensor.outdoor"})
    assert result["outdoor_temp_sensor"] == "sensor.outdoor"
    saved_data = store._store.async_save.call_args[0][0]
    assert saved_data["settings"]["outdoor_temp_sensor"] == "sensor.outdoor"
    assert "rooms" in saved_data


@pytest.mark.asyncio
async def test_settings_migration_from_old_store(store):
    """Stores without 'settings' key get an empty dict."""
    store._store.async_load = AsyncMock(return_value={"rooms": {"r1": {"area_id": "r1", "schedules": []}}})
    await store.async_load()
    assert store.get_settings() == {}


@pytest.mark.asyncio
async def test_orphan_settings_removed_on_load(store):
    """Legacy heating_threshold/cooling_threshold are stripped and persisted."""
    store._store.async_load = AsyncMock(
        return_value={
            "rooms": {},
            "settings": {
                "outdoor_temp_sensor": "sensor.outdoor",
                "heating_threshold": 0.3,
                "cooling_threshold": 1,
            },
        }
    )
    await store.async_load()

    settings = store.get_settings()
    assert "heating_threshold" not in settings
    assert "cooling_threshold" not in settings
    assert settings["outdoor_temp_sensor"] == "sensor.outdoor"
    saved_data = store._store.async_save.call_args[0][0]
    assert "heating_threshold" not in saved_data["settings"]
    assert "cooling_threshold" not in saved_data["settings"]


@pytest.mark.asyncio
async def test_store_gap_migrated_to_savings_percent(store):
    """The old price ratio becomes a global savings percent (2x -> 50%)."""
    store._store.async_load = AsyncMock(
        return_value={
            "rooms": {"r1": {"area_id": "r1", "schedules": [], "tou_store_gap": 3.0}},
            "settings": {"tou_store_gap": 2.0},
        }
    )
    await store.async_load()

    settings = store.get_settings()
    assert settings["tou_min_savings_pct"] == 50
    assert "tou_store_gap" not in settings
    assert "tou_store_gap" not in store.get_room("r1")
    saved_data = store._store.async_save.call_args[0][0]
    assert saved_data["settings"]["tou_min_savings_pct"] == 50


@pytest.mark.asyncio
async def test_orphan_settings_load_without_them_no_save(store):
    """Clean settings don't trigger a migration save."""
    store._store.async_load = AsyncMock(
        return_value={"rooms": {}, "settings": {"outdoor_temp_sensor": "sensor.outdoor"}}
    )
    await store.async_load()
    assert not store._store.async_save.called


@pytest.mark.asyncio
async def test_thermal_data_persistence(store):
    """Thermal data can be saved and retrieved."""
    await store.async_load()
    data = {"room1": {"heating_rate": 0.5, "cooling_rate": -0.3}}
    await store.async_save_thermal_data(data)
    result = store.get_thermal_data()
    assert result == data


@pytest.mark.asyncio
async def test_thermal_data_migration_from_old_store(store):
    """Old store without thermal_data key loads cleanly."""
    store._store.async_load = AsyncMock(return_value={"rooms": {"r1": {"area_id": "r1", "schedules": []}}})
    await store.async_load()
    # After fresh load, thermal data should be empty dict
    assert store.get_thermal_data() == {}


# ---------------------------------------------------------------------------
# Split heat/cool temperature migration
# ---------------------------------------------------------------------------


@pytest.mark.asyncio
async def test_migrate_room_temps_adds_split_fields(store):
    """Room with only comfort_temp/eco_temp gets split fields on read."""
    from custom_components.thermalaccountant.const import DEFAULT_COMFORT_COOL, DEFAULT_ECO_COOL

    stored_data = {
        "rooms": {
            "living_room": {
                "area_id": "living_room",
                "comfort_temp": 22.0,
                "eco_temp": 18.0,
                "thermostats": [],
                "acs": [],
                "schedules": [],
            }
        }
    }
    store._store.async_load = AsyncMock(return_value=stored_data)
    await store.async_load()

    room = store.get_room("living_room")
    assert room is not None
    assert room["comfort_heat"] == 22.0
    assert room["comfort_cool"] == DEFAULT_COMFORT_COOL  # 24.0
    assert room["eco_heat"] == 18.0
    assert room["eco_cool"] == DEFAULT_ECO_COOL  # 27.0


@pytest.mark.asyncio
async def test_migrate_room_temps_preserves_existing(store):
    """Room that already has split fields is not overwritten by migration."""
    stored_data = {
        "rooms": {
            "living_room": {
                "area_id": "living_room",
                "comfort_temp": 22.0,
                "eco_temp": 18.0,
                "comfort_heat": 20.0,
                "comfort_cool": 25.0,
                "eco_heat": 16.0,
                "eco_cool": 28.0,
                "thermostats": [],
                "acs": [],
                "schedules": [],
            }
        }
    }
    store._store.async_load = AsyncMock(return_value=stored_data)
    await store.async_load()

    room = store.get_room("living_room")
    assert room is not None
    # Migration must NOT overwrite existing split fields
    assert room["comfort_heat"] == 20.0
    assert room["comfort_cool"] == 25.0
    assert room["eco_heat"] == 16.0
    assert room["eco_cool"] == 28.0


# ---------------------------------------------------------------------------
# Reverse-sync: comfort_temp/eco_temp → comfort_heat/eco_heat
# ---------------------------------------------------------------------------


@pytest.mark.asyncio
async def test_save_comfort_temp_reverse_syncs_comfort_heat(store):
    """Saving comfort_temp without comfort_heat should update comfort_heat too."""
    await store.async_load()

    # Create a room first (so it has comfort_heat from defaults)
    await store.async_save_room("living_room", {"thermostats": ["climate.lr_trv"]})

    # Now update with only comfort_temp (no comfort_heat in the dict)
    updated = await store.async_save_room("living_room", {"comfort_temp": 22.0})

    assert updated["comfort_heat"] == 22.0


@pytest.mark.asyncio
async def test_save_eco_temp_reverse_syncs_eco_heat(store):
    """Saving eco_temp without eco_heat should update eco_heat too."""
    await store.async_load()

    # Create a room first
    await store.async_save_room("living_room", {"thermostats": ["climate.lr_trv"]})

    # Now update with only eco_temp (no eco_heat in the dict)
    updated = await store.async_save_room("living_room", {"eco_temp": 16.0})

    assert updated["eco_heat"] == 16.0


@pytest.mark.asyncio
async def test_save_room_syncs_comfort_heat_to_comfort_temp_on_update(store):
    """Updating an existing room with comfort_heat should sync comfort_temp."""
    await store.async_load()
    await store.async_save_room("living_room", {})
    updated = await store.async_save_room("living_room", {"comfort_heat": 23.0})
    assert updated["comfort_temp"] == 23.0


@pytest.mark.asyncio
async def test_save_room_syncs_eco_heat_to_eco_temp_on_update(store):
    """Updating an existing room with eco_heat should sync eco_temp."""
    await store.async_load()
    await store.async_save_room("living_room", {})
    updated = await store.async_save_room("living_room", {"eco_heat": 15.0})
    assert updated["eco_temp"] == 15.0


@pytest.mark.asyncio
async def test_update_room_missing_raises_key_error(store):
    """async_update_room on a non-existent room should raise KeyError."""
    await store.async_load()
    with pytest.raises(KeyError):
        await store.async_update_room("nonexistent", {"comfort_temp": 21.0})


@pytest.mark.asyncio
async def test_is_outdoor_default(store):
    """Saving without is_outdoor defaults to False; explicit True persists."""
    await store.async_load()

    room = await store.async_save_room("terrace", {})
    assert room["is_outdoor"] is False

    outdoor = await store.async_save_room("balkon", {"is_outdoor": True})
    assert outdoor["is_outdoor"] is True


@pytest.mark.asyncio
async def test_save_room_defaults_valve_protection_exclude(store):
    """Saving a room without valve_protection_exclude defaults to empty list."""
    await store.async_load()

    room = await store.async_save_room("living_room", {"thermostats": ["climate.lr_trv"]})

    assert room["valve_protection_exclude"] == []


@pytest.mark.asyncio
async def test_save_room_defaults_heat_source_orchestration(store):
    """Saving a room without heat source fields defaults correctly."""
    await store.async_load()

    room = await store.async_save_room("living_room", {})

    assert room["heat_source_orchestration"] is False
    assert room["heat_source_primary_delta"] == 1.5
    assert room["heat_source_outdoor_threshold"] == 5.0
    assert room["heat_source_ac_min_outdoor"] == -15.0


@pytest.mark.asyncio
async def test_save_room_heat_source_explicit_values(store):
    """Saving with explicit heat source config stores them correctly."""
    await store.async_load()

    room = await store.async_save_room(
        "living_room",
        {
            "heat_source_orchestration": True,
            "heat_source_primary_delta": 2.0,
            "heat_source_outdoor_threshold": 8.0,
            "heat_source_ac_min_outdoor": -10.0,
        },
    )

    assert room["heat_source_orchestration"] is True
    assert room["heat_source_primary_delta"] == 2.0
    assert room["heat_source_outdoor_threshold"] == 8.0
    assert room["heat_source_ac_min_outdoor"] == -10.0


@pytest.mark.asyncio
async def test_save_room_heat_source_update_merges(store):
    """Updating an existing room with heat source fields merges them."""
    await store.async_load()
    await store.async_save_room("living_room", {})
    updated = await store.async_save_room("living_room", {"heat_source_orchestration": True})
    assert updated["heat_source_orchestration"] is True
    # Other heat source defaults should remain from creation
    assert updated["heat_source_primary_delta"] == 1.5


# ---------------------------------------------------------------------------
# Unified Device Model migration and sync
# ---------------------------------------------------------------------------


@pytest.mark.asyncio
async def test_migration_legacy_room_gets_devices(store):
    """Room loaded without 'devices' key gets it via migration."""
    stored_data = {
        "rooms": {
            "living_room": {
                "area_id": "living_room",
                "thermostats": ["climate.trv1", "climate.trv2"],
                "acs": ["climate.ac1"],
                "heating_system_type": "radiator",
                "schedules": [],
            }
        }
    }
    store._store.async_load = AsyncMock(return_value=stored_data)
    await store.async_load()

    # Migration should have persisted
    assert store._store.async_save.called

    room = store.get_room("living_room")
    assert "devices" in room
    assert len(room["devices"]) == 3
    # TRVs get the room-level heating_system_type
    assert room["devices"][0] == {
        "entity_id": "climate.trv1",
        "type": "trv",
        "role": "auto",
        "heating_system_type": "radiator",
        "idle_action": "off",
        "idle_fan_mode": "low",
        "setpoint_mode": "proportional",
        "coil_dry": "inherit",
        "coil_dry_minutes": 0,
        "coil_dry_mode": "",
        "coil_dry_fan_mode": "",
    }
    assert room["devices"][2] == {
        "entity_id": "climate.ac1",
        "type": "ac",
        "role": "auto",
        "heating_system_type": "",
        "idle_action": "off",
        "idle_fan_mode": "low",
        "setpoint_mode": "proportional",
        "coil_dry": "inherit",
        "coil_dry_minutes": 0,
        "coil_dry_mode": "",
        "coil_dry_fan_mode": "",
    }
    # Legacy keys are consistent
    assert room["thermostats"] == ["climate.trv1", "climate.trv2"]
    assert room["acs"] == ["climate.ac1"]


@pytest.mark.asyncio
async def test_migration_room_with_devices_not_saved(store):
    """Room already having 'devices' key does not trigger migration save."""
    stored_data = {
        "rooms": {
            "living_room": {
                "area_id": "living_room",
                "thermostats": ["climate.trv1"],
                "acs": [],
                "devices": [{"entity_id": "climate.trv1", "type": "trv", "role": "auto", "heating_system_type": ""}],
                "schedules": [],
            }
        }
    }
    store._store.async_load = AsyncMock(return_value=stored_data)
    await store.async_load()

    # No migration save needed
    assert not store._store.async_save.called


@pytest.mark.asyncio
async def test_save_room_with_devices_syncs_legacy(store):
    """Saving with 'devices' regenerates thermostats/acs from devices."""
    await store.async_load()
    room = await store.async_save_room(
        "living_room",
        {
            "devices": [
                {"entity_id": "climate.trv1", "type": "trv", "role": "auto", "heating_system_type": "underfloor"},
                {"entity_id": "climate.ac1", "type": "ac", "role": "auto", "heating_system_type": ""},
            ],
        },
    )
    assert room["thermostats"] == ["climate.trv1"]
    assert room["acs"] == ["climate.ac1"]
    assert room["heating_system_type"] == "underfloor"


@pytest.mark.asyncio
async def test_save_room_with_legacy_syncs_devices(store):
    """Saving with thermostats/acs (no devices) regenerates devices."""
    await store.async_load()
    room = await store.async_save_room(
        "living_room",
        {
            "thermostats": ["climate.trv1"],
            "acs": ["climate.ac1"],
            "heating_system_type": "radiator",
        },
    )
    assert "devices" in room
    assert len(room["devices"]) == 2
    assert room["devices"][0]["entity_id"] == "climate.trv1"
    assert room["devices"][0]["type"] == "trv"
    assert room["devices"][0]["heating_system_type"] == "radiator"
    assert room["devices"][1]["entity_id"] == "climate.ac1"
    assert room["devices"][1]["type"] == "ac"
    assert room["devices"][1]["heating_system_type"] == ""


@pytest.mark.asyncio
async def test_update_existing_with_devices_syncs_legacy(store):
    """Updating an existing room with 'devices' regenerates legacy keys."""
    await store.async_load()
    await store.async_save_room("living_room", {"thermostats": ["climate.trv1"]})
    updated = await store.async_save_room(
        "living_room",
        {
            "devices": [
                {"entity_id": "climate.trv1", "type": "trv", "role": "auto", "heating_system_type": ""},
                {"entity_id": "climate.trv2", "type": "trv", "role": "auto", "heating_system_type": ""},
            ],
        },
    )
    assert updated["thermostats"] == ["climate.trv1", "climate.trv2"]
    assert updated["acs"] == []


@pytest.mark.asyncio
async def test_update_existing_with_legacy_syncs_devices(store):
    """Updating an existing room with thermostats (no devices) regenerates devices."""
    await store.async_load()
    # Create room with devices
    await store.async_save_room(
        "living_room",
        {
            "devices": [{"entity_id": "climate.trv1", "type": "trv", "role": "auto", "heating_system_type": ""}],
        },
    )
    # Update with legacy format (old frontend) — no devices key
    updated = await store.async_save_room(
        "living_room",
        {
            "thermostats": ["climate.trv1", "climate.trv2"],
            "acs": ["climate.ac1"],
        },
    )
    assert len(updated["devices"]) == 3
    assert updated["devices"][0]["entity_id"] == "climate.trv1"
    assert updated["devices"][0]["type"] == "trv"
    assert updated["devices"][1]["entity_id"] == "climate.trv2"
    assert updated["devices"][1]["type"] == "trv"
    assert updated["devices"][2]["entity_id"] == "climate.ac1"
    assert updated["devices"][2]["type"] == "ac"


@pytest.mark.asyncio
async def test_migration_heat_pump_to_ac(store):
    """Rooms with heat_pump devices get migrated to ac on load."""
    stored_data = {
        "rooms": {
            "living_room": {
                "area_id": "living_room",
                "thermostats": ["climate.trv1"],
                "acs": ["climate.hp1"],
                "devices": [
                    {"entity_id": "climate.trv1", "type": "trv", "role": "auto", "heating_system_type": ""},
                    {"entity_id": "climate.hp1", "type": "heat_pump", "role": "auto", "heating_system_type": ""},
                ],
                "schedules": [],
            }
        }
    }
    store._store.async_load = AsyncMock(return_value=stored_data)
    await store.async_load()

    # Migration should have persisted
    assert store._store.async_save.called

    room = store.get_room("living_room")
    # heat_pump should be migrated to ac
    assert room["devices"][1]["type"] == "ac"
    assert room["acs"] == ["climate.hp1"]


def test_migrate_override_auto_creates_dead_band():
    from custom_components.thermalaccountant.store import _migrate_override_fields

    room = {"climate_mode": "auto", "comfort_cool": 24.0, "override_temp": 21.0}
    _migrate_override_fields(room)
    assert "override_temp" not in room
    assert room["override_heat"] == 21.0
    assert room["override_cool"] == 24.0


def test_migrate_override_auto_legacy_above_comfort_cool():
    from custom_components.thermalaccountant.store import _migrate_override_fields

    room = {"climate_mode": "auto", "comfort_cool": 24.0, "override_temp": 26.0}
    _migrate_override_fields(room)
    assert room["override_heat"] == 26.0
    assert room["override_cool"] == 26.0


def test_migrate_override_heat_only():
    from custom_components.thermalaccountant.store import _migrate_override_fields

    room = {"climate_mode": "heat_only", "override_temp": 22.0}
    _migrate_override_fields(room)
    assert room["override_heat"] == 22.0
    assert room["override_cool"] is None


def test_migrate_override_cool_only():
    from custom_components.thermalaccountant.store import _migrate_override_fields

    room = {"climate_mode": "cool_only", "override_temp": 22.0}
    _migrate_override_fields(room)
    assert room["override_heat"] is None
    assert room["override_cool"] == 22.0


def test_migrate_override_none_value_dropped():
    from custom_components.thermalaccountant.store import _migrate_override_fields

    room = {"climate_mode": "auto", "override_temp": None}
    _migrate_override_fields(room)
    assert "override_temp" not in room
    assert "override_heat" not in room
    assert "override_cool" not in room


def test_migrate_override_no_legacy_is_noop():
    from custom_components.thermalaccountant.store import _migrate_override_fields

    room = {"climate_mode": "auto", "override_heat": 19.0, "override_cool": 26.0}
    _migrate_override_fields(room)
    assert room["override_heat"] == 19.0
    assert room["override_cool"] == 26.0
    assert "override_temp" not in room


@pytest.mark.asyncio
async def test_migration_override_temp_on_load(store):
    """Rooms with legacy override_temp get migrated and persisted on load."""
    stored_data = {
        "rooms": {
            "living_room": {
                "area_id": "living_room",
                "climate_mode": "auto",
                "comfort_cool": 24.0,
                "override_temp": 21.0,
                "override_type": "custom",
                "override_until": None,
                "schedules": [],
            }
        }
    }
    store._store.async_load = AsyncMock(return_value=stored_data)
    await store.async_load()

    assert store._store.async_save.called

    room = store.get_room("living_room")
    assert "override_temp" not in room
    assert room["override_heat"] == 21.0
    assert room["override_cool"] == 24.0


@pytest.mark.asyncio
async def test_price_entity_migrates_to_the_tou_engine(store):
    """D1 supersession: a stored legacy price source is carried over to the
    tariff settings (engine on — that is what the old feature was), the old
    key is pruned and persisted pruned, and the migration is remembered."""
    store._store.async_load = AsyncMock(
        return_value={"rooms": {}, "settings": {"price_entity": "sensor.power_price", "comfort_weight": 70}}
    )
    await store.async_load()

    settings = store.get_settings()
    assert settings["tou_rate_entity"] == "sensor.power_price"
    assert settings["tou_enabled"] is True
    assert "price_entity" not in settings
    assert "comfort_weight" not in settings  # the slider is gone; its stored value is pruned too
    assert store.migrated_price_source == "sensor.power_price"
    saved_data = store._store.async_save.call_args[0][0]
    assert "price_entity" not in saved_data["settings"]


@pytest.mark.asyncio
async def test_price_entity_migration_keeps_an_existing_tariff_source(store):
    """An already-bound tariff rate entity is never overwritten; the stale
    price key is still pruned and the notice still fires."""
    store._store.async_load = AsyncMock(
        return_value={"rooms": {}, "settings": {"price_entity": "sensor.old", "tou_rate_entity": "sensor.new"}}
    )
    await store.async_load()

    settings = store.get_settings()
    assert settings["tou_rate_entity"] == "sensor.new"
    assert "price_entity" not in settings
    assert store.migrated_price_source == "sensor.old"


@pytest.mark.asyncio
async def test_price_migration_silent_without_legacy_source(store):
    await store.async_load()
    assert store.migrated_price_source == ""


@pytest.mark.asyncio
async def test_legacy_aux_keys_become_ancillary_on_load(hass):
    """The appliance feature's old "aux" keys migrate in place; "aux" is reserved for secondary heaters."""
    from custom_components.thermalaccountant.store import ThermalAccountantStore

    s = ThermalAccountantStore(hass)
    s._store = AsyncMock()
    s._store.async_load = AsyncMock(
        return_value={
            "version": 1,
            "key": "thermalaccountant",
            "rooms": {"kit": {"aux_sources": [{"entity_id": "sensor.oven_power"}]}},
            "settings": {"aux_heat_state": {"duties": {"sensor.oven_power": 0.5}}},
            "thermal_data": {},
        }
    )
    s._store.async_save = AsyncMock()

    await s.async_load()

    room = s.get_rooms()["kit"]
    assert room["ancillary_sources"] == [{"entity_id": "sensor.oven_power"}]
    assert "aux_sources" not in room
    assert s._settings["ancillary_heat_state"] == {"duties": {"sensor.oven_power": 0.5}}
    assert "aux_heat_state" not in s._settings
    s._store.async_save.assert_awaited_once()


@pytest.mark.asyncio
async def test_ancillary_keys_survive_second_load_without_touch(hass):
    """No rewrite (and no save) once the keys are already ancillary."""
    from custom_components.thermalaccountant.store import ThermalAccountantStore

    s = ThermalAccountantStore(hass)
    s._store = AsyncMock()
    s._store.async_load = AsyncMock(
        return_value={
            "version": 1,
            "key": "thermalaccountant",
            "rooms": {"kit": {"ancillary_sources": [{"entity_id": "sensor.oven_power"}], "devices": []}},
            "settings": {"ancillary_heat_state": {"duties": {}}},
            "thermal_data": {},
        }
    )
    s._store.async_save = AsyncMock()

    await s.async_load()

    assert s.get_rooms()["kit"]["ancillary_sources"]
    s._store.async_save.assert_not_awaited()


@pytest.mark.asyncio
async def test_mpc_control_values_migrate_to_rhc(hass):
    """The renamed control strategy: stored "mpc" settings and prior_mpc_* room
    keys load as rhc and are rewritten once."""
    from custom_components.thermalaccountant.store import ThermalAccountantStore

    s = ThermalAccountantStore(hass)
    s._store = AsyncMock()
    s._store.async_load = AsyncMock(
        return_value={
            "version": 1,
            "key": "thermalaccountant",
            "rooms": {"liv": {"prior_mpc_enabled": True, "prior_mpc_q_heat": 1800.0, "devices": []}},
            "settings": {"control_mode": "mpc"},
            "thermal_data": {},
        }
    )
    s._store.async_save = AsyncMock()

    await s.async_load()

    assert s._settings["control_mode"] == "rhc"
    assert "mpc" not in s._settings["control_mode"]
    room = s.get_rooms()["liv"]
    assert room["prior_rhc_enabled"] is True
    assert room["prior_rhc_q_heat"] == 1800.0
    assert "prior_mpc_enabled" not in room
    assert "prior_mpc_q_heat" not in room
    s._store.async_save.assert_awaited_once()


@pytest.mark.asyncio
async def test_rhc_keys_survive_second_load_without_touch(hass):
    """No rewrite (and no save) once the value and keys already say rhc."""
    from custom_components.thermalaccountant.store import ThermalAccountantStore

    s = ThermalAccountantStore(hass)
    s._store = AsyncMock()
    s._store.async_load = AsyncMock(
        return_value={
            "version": 1,
            "key": "thermalaccountant",
            "rooms": {"liv": {"prior_rhc_enabled": True, "devices": []}},
            "settings": {"control_mode": "rhc"},
            "thermal_data": {},
        }
    )
    s._store.async_save = AsyncMock()

    await s.async_load()

    assert s._settings["control_mode"] == "rhc"
    s._store.async_save.assert_not_awaited()


@pytest.mark.asyncio
async def test_create_room_defaults_include_interior_fields(store):
    await store.async_load()
    room = await store.async_save_room("den", {})
    assert room["interior_boundaries"] == []
    assert room["c_ref_wh_per_k"] is None


@pytest.mark.asyncio
async def test_room_save_stores_boundaries(store):
    await store.async_load()
    await store.async_save_room("kitchen", {})
    boundaries = [
        {"id": "b1", "neighbor_area_id": "dining", "kind": "opening", "g_nominal_wk": 75.0},
        {"id": "b2", "neighbor_area_id": "hall", "kind": "door", "sensor_entity": "binary_sensor.hall_door"},
    ]
    room = await store.async_save_room("kitchen", {"interior_boundaries": boundaries})
    assert room["interior_boundaries"] == boundaries
    assert store.get_room("kitchen")["interior_boundaries"] == boundaries


@pytest.mark.asyncio
async def test_zone_boundaries_are_dropped_on_read(store):
    await store.async_load()
    await store.async_save_room(
        "kitchen",
        {
            "interior_boundaries": [
                {"id": "b1", "neighbor_area_id": "dining", "kind": "opening", "g_nominal_wk": 75.0},
                {"id": "b2", "neighbor_zone_id": "hall", "kind": "opening"},
            ]
        },
    )
    # The read-time migration drops the zone edge, keeps the room edge.
    kept = store.get_room("kitchen")["interior_boundaries"]
    assert [b["id"] for b in kept] == ["b1"]
    assert kept[0]["g_nominal_wk"] == 75.0


@pytest.mark.asyncio
async def test_zone_crud_roundtrip(store):
    await store.async_load()
    assert store.get_zones() == {}
    zone = await store.async_save_zone("hall", {"name": "Hallway", "alpha_out_wk": 25.0})
    assert zone["zone_id"] == "hall"
    assert zone["name"] == "Hallway"
    assert store.get_zone("hall")["alpha_out_wk"] == 25.0
    await store.async_save_zone("hall", {"name": "Hall"})
    assert store.get_zone("hall")["name"] == "Hall"
    assert store.get_zone("hall")["alpha_out_wk"] == 25.0  # update merges, not replaces
    await store.async_delete_zone("hall")
    assert store.get_zone("hall") is None


@pytest.mark.asyncio
async def test_deleting_room_purges_incoming_boundaries(store):
    await store.async_load()
    await store.async_save_room("kitchen", {})
    await store.async_save_room("dining", {"interior_boundaries": [{"id": "d1", "neighbor_area_id": "kitchen"}]})
    await store.async_delete_room("kitchen")
    assert store.get_room("dining")["interior_boundaries"] == []


@pytest.mark.asyncio
async def test_deleting_zone_purges_incoming_boundaries(store):
    await store.async_load()
    await store.async_save_room("kitchen", {"interior_boundaries": [{"id": "k1", "neighbor_zone_id": "hall"}]})
    await store.async_save_zone("hall", {"name": "Hall"})
    await store.async_delete_zone("hall")
    assert store.get_room("kitchen")["interior_boundaries"] == []
