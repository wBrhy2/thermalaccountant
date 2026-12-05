"""Learned calibration offsets between a room's temperature views."""

from __future__ import annotations

from custom_components.thermalaccountant.const import SENSOR_OFFSET_MIN_N
from custom_components.thermalaccountant.managers.sensor_offset_tracker import SensorOffsetTracker

SENSOR = "sensor.temp"


def test_peek_and_count_ignore_the_confidence_gate():
    tracker = SensorOffsetTracker()
    tracker.load_state({SENSOR: [0.4, 1]})
    assert tracker.peek(SENSOR) == 0.4
    assert tracker.count(SENSOR) == 1
    assert tracker.get(SENSOR) == 0.0  # below the gate: nothing applied yet


def test_clear_drops_the_instrument_once():
    tracker = SensorOffsetTracker()
    tracker.load_state({SENSOR: [-1.2, SENSOR_OFFSET_MIN_N], "sensor.other": [1.0, SENSOR_OFFSET_MIN_N]})
    assert tracker.clear(SENSOR) is True
    assert tracker.dirty
    assert tracker.get(SENSOR) == 0.0
    assert tracker.count(SENSOR) == 0
    assert set(tracker.get_state()) == {"sensor.other"}
    tracker.dirty = False
    assert tracker.clear(SENSOR) is False
    assert not tracker.dirty
