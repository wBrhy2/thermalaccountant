"""Group-scoped sensor mechanics: config resolution, global defaults and stuck verdicts."""

from __future__ import annotations

from unittest.mock import MagicMock

from custom_components.thermalaccountant.managers.frozen_source_manager import FrozenSourceManager
from custom_components.thermalaccountant.managers.sensor_group_manager import SensorGroupResolver
from custom_components.thermalaccountant.managers.sensor_offset_tracker import SensorOffsetTracker
from custom_components.thermalaccountant.utils.sensor_group_utils import (
    group_calibrate_from,
    group_calibration,
    group_sensors,
    group_switch,
    known_group_sensors,
)

AREA = "living_room"
T0 = 1_000_000.0


def _room(**over):
    room = {
        "area_id": AREA,
        "temperature_sensor": "sensor.temp",
        "humidity_sensor": "sensor.humidity",
        "co2_sensor": "sensor.co2",
        "voc_sensor": "",
        "ventilation_entity": "",
        "occupancy_sensors": ["binary_sensor.occ"],
        "window_sensors": ["binary_sensor.win"],
        "ancillary_sources": [{"entity_id": "sensor.power", "kind": "power", "nominal_w": 1000}],
    }
    room.update(over)
    return room


def _state(value):
    state = MagicMock()
    state.state = str(value)
    state.attributes = {}
    state.last_reported = None
    state.last_updated = None
    return state


def _hass(values):
    hass = MagicMock()
    hass.states.get = MagicMock(side_effect=lambda eid: _state(values[eid]) if eid in values else None)
    return hass


class TestGroupConfig:
    def test_ranked_sensors_stay_in_their_group(self):
        room = _room(
            backup_humidity_sensors=["sensor.humidity_b"],
            backup_co2_sensors=["sensor.co2_b"],
            backup_ventilation_sensors=["switch.fan_b"],
        )
        assert group_sensors(room, "humidity") == ["sensor.humidity", "sensor.humidity_b"]
        assert group_sensors(room, "co2") == ["sensor.co2", "sensor.co2_b"]
        assert group_sensors(room, "ventilation") == ["switch.fan_b"]
        assert group_sensors(room, "occupancy") == ["binary_sensor.occ"]
        assert group_sensors(room, "temp") == ["sensor.temp"]

    def test_calibration_and_reference_are_group_scoped(self):
        room = _room(
            sensor_groups={
                "humidity": {
                    "calibration": {"sensor.humidity": 2.5},
                    "calibrate_from": {"sensor.humidity": "sensor.humidity_b"},
                },
            },
            sensor_calibration={"sensor.temp": -0.4},
        )
        assert group_calibration(room, "humidity") == {"sensor.humidity": 2.5}
        assert group_calibration(room, "co2") == {}
        assert group_calibrate_from(room, "humidity") == {"sensor.humidity": "sensor.humidity_b"}
        assert group_calibration(room, "temp") == {"sensor.temp": -0.4}

    def test_switch_resolution_order(self):
        settings = {"sensor_frozen_check_enabled": True, "sensor_auto_calibrate_enabled": True}
        room = _room(sensor_frozen_check=False, sensor_auto_calibrate=False)
        assert group_switch(room, "humidity", "frozen_check", settings) is False
        assert group_switch(room, "humidity", "auto_calibrate", settings) is False
        room["sensor_groups"] = {"humidity": {"frozen_check": True, "auto_calibrate": False}}
        assert group_switch(room, "humidity", "frozen_check", settings) is True
        assert group_switch(room, "humidity", "auto_calibrate", settings) is False
        bare = _room()
        assert group_switch(bare, "humidity", "frozen_check", settings) is True
        assert group_switch(bare, "humidity", "auto_calibrate", settings) is True

    def test_known_sensors_covers_every_group(self):
        known = known_group_sensors({AREA: _room(backup_humidity_sensors=["sensor.humidity_b"])})
        assert {"sensor.temp", "sensor.humidity", "sensor.humidity_b", "sensor.co2"} <= known
        assert "binary_sensor.occ" in known
        assert "sensor.power" in known


class TestGroupStuckVerdict:
    def test_no_peer_movement_never_suspends(self):
        frozen = FrozenSourceManager()
        readings = {"sensor.h": 50.0, "sensor.h_b": 51.0}
        for minutes in range(1, 40):
            events = frozen.update_group(
                AREA,
                "humidity",
                readings,
                True,
                30,
                T0 + minutes * 60,
                drift=1.0,
                resume_delta=1.0,
                drive_active=False,
            )
            assert events == []
        assert not frozen.is_suspended("sensor.h")

    def test_still_source_suspends_when_a_peer_moves(self):
        frozen = FrozenSourceManager()
        frozen.update_group(
            AREA,
            "humidity",
            {"sensor.h": 50.0, "sensor.h_b": 51.0},
            True,
            30,
            T0,
            drift=1.0,
            resume_delta=1.0,
            drive_active=False,
        )
        events = frozen.update_group(
            AREA,
            "humidity",
            {"sensor.h": 50.0, "sensor.h_b": 54.0},
            True,
            30,
            T0 + 31 * 60,
            drift=1.0,
            resume_delta=1.0,
            drive_active=False,
        )
        assert [e[1] for e in events] == ["sensor.h"]
        assert frozen.is_suspended("sensor.h")
        assert not frozen.is_suspended("sensor.h_b")

    def test_single_source_suspends_under_active_drive(self):
        frozen = FrozenSourceManager()
        frozen.update_group(
            AREA,
            "co2",
            {"sensor.co2": 800.0},
            True,
            30,
            T0,
            drift=20.0,
            resume_delta=20.0,
            drive_active=True,
        )
        events = frozen.update_group(
            AREA,
            "co2",
            {"sensor.co2": 800.0},
            True,
            30,
            T0 + 31 * 60,
            drift=20.0,
            resume_delta=20.0,
            drive_active=True,
        )
        assert [e[1] for e in events] == ["sensor.co2"]

    def test_resume_uses_group_delta(self):
        frozen = FrozenSourceManager()
        frozen.update_group(
            AREA,
            "co2",
            {"sensor.co2": 800.0},
            True,
            30,
            T0,
            drift=20.0,
            resume_delta=20.0,
            drive_active=True,
        )
        frozen.update_group(
            AREA,
            "co2",
            {"sensor.co2": 800.0},
            True,
            30,
            T0 + 31 * 60,
            drift=20.0,
            resume_delta=20.0,
            drive_active=True,
        )
        assert frozen.is_suspended("sensor.co2")
        assert frozen.resume_check({"sensor.co2": 805.0}) == []
        assert frozen.resume_check({"sensor.co2": 830.0}) == [("resume", "sensor.co2")]

    def test_disabled_clears_group_suspensions(self):
        frozen = FrozenSourceManager()
        frozen.update_group(
            AREA,
            "humidity",
            {"sensor.h": 50.0, "sensor.h_b": 51.0},
            True,
            30,
            T0,
            drift=1.0,
            resume_delta=1.0,
            drive_active=False,
        )
        frozen.update_group(
            AREA,
            "humidity",
            {"sensor.h": 50.0, "sensor.h_b": 54.0},
            True,
            30,
            T0 + 31 * 60,
            drift=1.0,
            resume_delta=1.0,
            drive_active=False,
        )
        assert frozen.is_suspended("sensor.h")
        frozen.update_group(
            AREA,
            "humidity",
            {"sensor.h": 50.0, "sensor.h_b": 54.0},
            False,
            30,
            T0 + 32 * 60,
            drift=1.0,
            resume_delta=1.0,
            drive_active=False,
        )
        assert not frozen.is_suspended("sensor.h")


class TestGroupResolver:
    def test_calibration_applies_and_suspension_excludes_a_source(self):
        hass = _hass(
            {
                "sensor.humidity": "48.0",
                "sensor.humidity_b": "50.0",
                "sensor.co2": "800",
                "binary_sensor.occ": "off",
                "binary_sensor.win": "off",
                "sensor.power": "120",
            }
        )
        room = _room(
            backup_humidity_sensors=["sensor.humidity_b"],
            sensor_groups={"humidity": {"calibration": {"sensor.humidity": 2.0}}},
        )
        resolver = SensorGroupResolver(hass, SensorOffsetTracker(), FrozenSourceManager())
        snapshots, _events = resolver.resolve(AREA, room, {"sensor_frozen_minutes": 30}, "idle", now=T0)
        humidity = snapshots["humidity"]
        by_entity = {d["entity"]: d for d in humidity["details"]}
        assert by_entity["sensor.humidity"]["value"] == 50.0
        assert humidity["value"] == 50.0
        assert humidity["unit"] == "%"
        assert snapshots["co2"]["value"] == 800.0
        assert snapshots["occupancy"]["details"][0]["value"] == 0.0
        assert snapshots["ancillary"]["numeric"] is True
        assert "temp" not in snapshots  # temperature keeps its own resolver
