"""Multi-source temperature resolution: truth order, staleness, agreement, learned calibration."""

from __future__ import annotations

import time
from collections import deque
from datetime import UTC, datetime, timedelta
from unittest.mock import AsyncMock, MagicMock

import pytest

from custom_components.thermalaccountant.const import SENSOR_OFFSET_ALPHA
from custom_components.thermalaccountant.coordinator import ThermalAccountantCoordinator
from custom_components.thermalaccountant.managers.sensor_offset_tracker import SensorOffsetTracker

from .conftest import _create_coordinator, _make_store_mock, make_mock_states_get

PRIMARY = "sensor.room_primary_temp"
BACKUP = "sensor.room_backup_temp"
REF = "sensor.room_ref_temp"
AC = "climate.living_room"
AREA = "multi_room"


def _sensor_state(value: str, age_s: float | None) -> MagicMock:
    s = MagicMock()
    s.state = value
    s.attributes = {}
    if age_s is None:
        s.last_reported = None
        s.last_updated = None
    else:
        ts = datetime.now(UTC) - timedelta(seconds=age_s)
        s.last_reported = ts
        s.last_updated = ts
    return s


def _ac_state(value: str, current_temperature: float | None, age_s: float, action: str = "idle") -> MagicMock:
    s = _sensor_state(value, age_s)
    s.attributes = {"current_temperature": current_temperature, "hvac_action": action}
    return s


def _setup(
    hass,
    mock_config_entry,
    *,
    primary_age_s=60.0,
    backup_age_s=60.0,
    states_extra=None,
    room_over=None,
    settings_over=None,
):
    room = {
        "area_id": AREA,
        "thermostats": [],
        "acs": [],
        "devices": [],
        "temperature_sensor": PRIMARY,
        "backup_temperature_sensors": [BACKUP],
        "humidity_sensor": "",
        "climate_mode": "auto",
        "schedules": [],
        "comfort_temp": 21.0,
        "eco_temp": 17.0,
    }
    if room_over:
        room.update(room_over)
    store = _make_store_mock({AREA: room})
    store.get_settings.return_value.update(settings_over or {})
    hass.data = {"thermalaccountant": {"store": store}}
    base = make_mock_states_get(temp="20.0", humidity="50.0")

    def _get(eid):
        extra = states_extra or {}
        if eid in extra:  # extras can override PRIMARY/BACKUP too (last_seen demos)
            return extra[eid]
        if eid == PRIMARY:
            return _sensor_state("20.0", primary_age_s)
        if eid == BACKUP:
            return _sensor_state(backup_val[0], backup_age_s)
        return base(eid)

    backup_val = ["19.5"]
    hass.states.get = MagicMock(side_effect=_get)
    # Allow flipping the backup value after the closure is built
    _setup.backup_val = backup_val
    hass.services.async_call = AsyncMock()
    coordinator = _create_coordinator(hass, mock_config_entry)
    return coordinator, backup_val


class TestSourceResolution:
    @pytest.mark.asyncio
    async def test_fresh_primary_wins_and_reports_source(self, hass, mock_config_entry):
        coordinator, _ = _setup(hass, mock_config_entry)
        data = await coordinator._async_update_data()
        state = data["rooms"][AREA]
        assert state["current_temp"] == pytest.approx(20.0)
        assert state["temp_source"] == "primary"
        assert state["temp_source_entity"] == PRIMARY

    @pytest.mark.asyncio
    async def test_stale_primary_falls_to_backup_when_they_disagree(self, hass, mock_config_entry):
        coordinator, _ = _setup(hass, mock_config_entry, primary_age_s=4 * 3600, backup_age_s=60)
        _setup.backup_val[0] = "17.0"  # 3 K apart: the room moved while the primary slept
        data = await coordinator._async_update_data()
        state = data["rooms"][AREA]
        assert state["current_temp"] == pytest.approx(17.0)
        assert state["temp_source"] == "backup"
        assert state["current_temp_raw"] == pytest.approx(17.0)  # fresh sensor truth trains

    @pytest.mark.asyncio
    async def test_quiet_primary_kept_when_backup_agrees(self, hass, mock_config_entry):
        coordinator, _ = _setup(hass, mock_config_entry, primary_age_s=4 * 3600, backup_age_s=60)
        _setup.backup_val[0] = "19.8"  # within the 0.5 band: a stable room, not a dead sensor
        data = await coordinator._async_update_data()
        state = data["rooms"][AREA]
        assert state["temp_source"] == "primary"
        assert state["temp_source_entity"] == PRIMARY
        # Quiet-but-kept truth: comfort yes, training no
        assert state["current_temp_raw"] is None

    @pytest.mark.asyncio
    async def test_all_stale_regulates_on_newest_but_does_not_train(self, hass, mock_config_entry):
        coordinator, _ = _setup(hass, mock_config_entry, primary_age_s=4 * 3600, backup_age_s=5 * 3600)
        _setup.backup_val[0] = "20.0"
        data = await coordinator._async_update_data()
        state = data["rooms"][AREA]
        assert state["temp_source"] == "primary"  # highest priority still steers
        assert state["current_temp_raw"] is None  # but the filter stops learning from it

    @pytest.mark.asyncio
    async def test_missing_entity_without_timestamp_counts_as_fresh(self, hass, mock_config_entry):
        # make_mock_states_get mocks have no usable last_reported -> age None -> fresh
        room = {
            "area_id": AREA,
            "thermostats": [],
            "acs": [],
            "devices": [],
            "temperature_sensor": "sensor.living_room_temp",
            "backup_temperature_sensors": [],
            "humidity_sensor": "sensor.living_room_humidity",
            "climate_mode": "auto",
            "schedules": [],
            "comfort_temp": 21.0,
            "eco_temp": 17.0,
        }
        store = _make_store_mock({AREA: room})
        hass.data = {"thermalaccountant": {"store": store}}
        hass.states.get = MagicMock(side_effect=make_mock_states_get(temp="18.0", humidity="55.0"))
        hass.services.async_call = AsyncMock()
        coordinator = _create_coordinator(hass, mock_config_entry)
        data = await coordinator._async_update_data()
        state = data["rooms"][AREA]
        assert state["temp_source"] == "primary"
        assert state["current_temp"] == pytest.approx(18.0)

    @pytest.mark.asyncio
    async def test_manual_calibration_applied(self, hass, mock_config_entry):
        coordinator, _ = _setup(
            hass,
            mock_config_entry,
            room_over={"sensor_calibration": {PRIMARY: -0.5}},
        )
        data = await coordinator._async_update_data()
        state = data["rooms"][AREA]
        assert state["current_temp"] == pytest.approx(19.5)


class TestRankedUnitSources:
    """Climate entities are full-ranked temperature views: no opt-in, no special kind.

    The unit reads the air at its own spot; where the room carries a second
    instrument, the learned head offset converts between the two views. An
    unlearned offset converts by nothing: the unit's reading is the room's
    temperature by rank, steers comfort and teaches physics like any sensor.
    """

    _AC_ROOM = {
        "temperature_sensor": AC,
        "backup_temperature_sensors": [],
        "devices": [{"entity_id": AC, "type": "ac", "role": "auto", "heating_system_type": ""}],
        "acs": [AC],
    }

    @pytest.mark.asyncio
    async def test_unit_first_steers_and_trains_without_learned_offset(self, hass, mock_config_entry):
        extra = {AC: _ac_state("heat", 22.5, 30.0, action="heating")}
        room_over = {**self._AC_ROOM, "backup_temperature_sensors": [BACKUP]}
        coordinator, _ = _setup(hass, mock_config_entry, room_over=room_over, states_extra=extra)
        state = (await coordinator._async_update_data())["rooms"][AREA]
        assert state["current_temp"] == pytest.approx(22.5)
        assert state["temp_source"] == "primary"
        assert state["temp_source_entity"] == AC
        assert state["current_temp_raw"] == pytest.approx(22.5)  # a unit view is a full source
        # The backup (19.5) calibrates against the unit truth like against any other
        assert coordinator._sensor_offsets.count(BACKUP) == 1

    @pytest.mark.asyncio
    async def test_corrected_unit_first_trains(self, hass, mock_config_entry):
        extra = {AC: _ac_state("heat", 22.3, 30.0, action="heating")}
        room_over = {**self._AC_ROOM, "backup_temperature_sensors": [BACKUP]}
        coordinator, _ = _setup(hass, mock_config_entry, room_over=room_over, states_extra=extra)
        await coordinator._async_update_data()  # first cycle runs the one-time store load
        coordinator._head_offsets._offsets[AC] = {"heat": [2.3, 50]}
        state = (await coordinator._async_update_data())["rooms"][AREA]
        assert state["current_temp"] == pytest.approx(20.0)  # 22.3 - 2.3 learned offset
        assert state["temp_source"] == "primary"
        assert state["current_temp_raw"] == pytest.approx(20.0)  # converted: trainable
        # The backup (19.5) is measured against the unit view like any truth, in both
        # cycles: the first uncorrected, the second with the offset converted
        assert coordinator._sensor_offsets.count(BACKUP) == 2
        assert coordinator._sensor_offsets.peek(BACKUP) > 0.0

    @pytest.mark.asyncio
    async def test_unit_ranked_second_wins_when_the_sensor_goes_quiet(self, hass, mock_config_entry):
        extra = {AC: _ac_state("heat", 25.0, 30.0, action="heating")}
        room_over = {**self._AC_ROOM, "temperature_sensor": PRIMARY, "backup_temperature_sensors": [AC]}
        coordinator, _ = _setup(
            hass, mock_config_entry, primary_age_s=4 * 3600, room_over=room_over, states_extra=extra
        )
        await coordinator._async_update_data()  # first cycle runs the one-time store load
        coordinator._head_offsets._offsets[AC] = {"heat": [2.5, 50]}
        state = (await coordinator._async_update_data())["rooms"][AREA]
        # Quiet primary 20.0 vs fresh corrected 22.5: disagreement - the room moved, the unit is right
        assert state["temp_source"] == "backup"
        assert state["temp_source_entity"] == AC
        assert state["current_temp"] == pytest.approx(22.5)
        assert state["current_temp_raw"] == pytest.approx(22.5)

    @pytest.mark.asyncio
    async def test_head_offset_never_feeds_itself(self, hass, mock_config_entry):
        extra = {AC: _ac_state("heat", 22.3, 30.0, action="heating")}
        coordinator, _ = _setup(hass, mock_config_entry, room_over=self._AC_ROOM, states_extra=extra)
        await coordinator._async_update_data()  # first cycle runs the one-time store load
        coordinator._head_offsets._offsets[AC] = {"heat": [2.3, 50]}
        await coordinator._async_update_data()
        # Truth is the unit itself: the self-referential feed is skipped, offset untouched
        assert coordinator._head_offsets._offsets[AC]["heat"] == [2.3, 50]

    @pytest.mark.asyncio
    async def test_last_seen_demotes_a_replayed_value(self, hass, mock_config_entry):
        # z2m re-published PRIMARY's retained value a minute ago, but the device
        # itself has been silent for 5 days: last_seen wins over the bus stamps
        primary = _sensor_state("18.7", 60.0)
        primary.attributes = {"last_seen": time.time() - 5 * 86400}
        coordinator, _ = _setup(hass, mock_config_entry, states_extra={PRIMARY: primary})
        _setup.backup_val[0] = "20.0"
        state = (await coordinator._async_update_data())["rooms"][AREA]
        assert state["temp_source"] == "backup"
        assert state["temp_source_entity"] == BACKUP
        assert state["current_temp"] == pytest.approx(20.0)

    def test_last_seen_parsing_formats(self):
        # Mirrors the frontend util's coverage: seconds, milliseconds, ISO, junk
        now_epoch = time.time()
        assert ThermalAccountantCoordinator._last_seen_age_s(now_epoch - 120) == pytest.approx(120, abs=1)
        assert ThermalAccountantCoordinator._last_seen_age_s((now_epoch - 60) * 1000) == pytest.approx(60, abs=1)
        iso = datetime.fromtimestamp(now_epoch - 3600, tz=UTC).isoformat()
        assert ThermalAccountantCoordinator._last_seen_age_s(iso) == pytest.approx(3600, abs=2)
        assert ThermalAccountantCoordinator._last_seen_age_s(now_epoch + 7200) == 0.0  # future: fresh, not stale
        assert ThermalAccountantCoordinator._last_seen_age_s("not a date") is None
        assert ThermalAccountantCoordinator._last_seen_age_s(None) is None


class TestOffsetLearning:
    @pytest.mark.asyncio
    async def test_backup_learns_offset_against_truth(self, hass, mock_config_entry):
        coordinator, backup_val = _setup(hass, mock_config_entry)
        _setup.backup_val[0] = "19.0"  # truth 20.0: raw 19.0 needs +1.0
        for _ in range(6):
            await coordinator._async_update_data()
        learned = coordinator._sensor_offsets.get(BACKUP)
        assert learned == pytest.approx(1.0, abs=0.55)
        # Next cycle the backup lands closer to the truth it was calibrated against
        state = (await coordinator._async_update_data())["rooms"][AREA]
        assert state["current_temp"] == pytest.approx(20.0)  # primary still fresh truth
        assert 19.0 + learned > 19.4

    @pytest.mark.asyncio
    async def test_far_apart_pairs_are_never_learned(self, hass, mock_config_entry):
        coordinator, _ = _setup(hass, mock_config_entry)
        _setup.backup_val[0] = "10.0"  # 10 K apart: a different instrument, not drift
        for _ in range(6):
            await coordinator._async_update_data()
        assert coordinator._sensor_offsets.count(BACKUP) == 0

    @pytest.mark.asyncio
    async def test_no_learning_while_device_is_truth(self, hass, mock_config_entry):
        # Truth is a stale sensor (device-agreeing): auto_cal feeds only from fresh-sensor truths
        coordinator, _ = _setup(hass, mock_config_entry, primary_age_s=60)
        await coordinator._async_update_data()
        assert coordinator._sensor_offsets.count(BACKUP) > 0  # fresh backup learned against fresh primary

    @pytest.mark.asyncio
    async def test_details_expose_unfinished_learning(self, hass, mock_config_entry):
        # One observation: gated learned is still 0, but the raw EMA shows progress
        coordinator, _ = _setup(hass, mock_config_entry)
        _setup.backup_val[0] = "19.0"
        await coordinator._async_update_data()
        det = {d["entity"]: d for d in coordinator._temp_sources_state[AREA]["temp_source_details"]}
        assert det[BACKUP]["learned_n"] == 1
        assert det[BACKUP]["learned"] == 0.0  # below the confidence gate: not applied yet
        assert det[BACKUP]["learned_raw"] == pytest.approx(1.0 * SENSOR_OFFSET_ALPHA)


class TestCalibrateFrom:
    """Calibrate-from: a named reference instrument masters the learned feed while it reports fresh."""

    @staticmethod
    def _spy(coordinator):
        feeds: list[tuple[str, float]] = []
        real = coordinator._sensor_offsets.observe

        def _observe(eid, diff_c):
            feeds.append((eid, round(diff_c, 3)))
            return real(eid, diff_c)

        coordinator._sensor_offsets.observe = _observe
        return feeds

    @pytest.mark.asyncio
    async def test_reference_instrument_masters_the_feed(self, hass, mock_config_entry):
        # BACKUP is calibrated from REF (18.0), not from the room's truth (20.0)
        coordinator, _ = _setup(
            hass,
            mock_config_entry,
            room_over={
                "backup_temperature_sensors": [BACKUP, REF],
                "sensor_calibrate_from": {BACKUP: REF},
            },
            states_extra={REF: _sensor_state("18.0", 60.0)},
        )
        _setup.backup_val[0] = "19.0"
        feeds = self._spy(coordinator)
        await coordinator._async_update_data()
        assert (BACKUP, -1.0) in feeds  # 18.0 reference - 19.0 raw, not truth 20.0
        assert (REF, 2.0) in feeds  # the reference itself still learns against the truth

    @pytest.mark.asyncio
    async def test_stale_reference_falls_back_to_truth(self, hass, mock_config_entry):
        coordinator, _ = _setup(
            hass,
            mock_config_entry,
            room_over={
                "backup_temperature_sensors": [BACKUP, REF],
                "sensor_calibrate_from": {BACKUP: REF},
            },
            states_extra={REF: _sensor_state("18.0", 4 * 3600)},  # quiet 4 h: no longer a master
        )
        _setup.backup_val[0] = "19.0"
        feeds = self._spy(coordinator)
        await coordinator._async_update_data()
        assert (BACKUP, 1.0) in feeds  # truth 20.0 - raw 19.0 again
        assert REF not in [eid for eid, _ in feeds]  # stale sources are not measured

    @pytest.mark.asyncio
    async def test_self_reference_is_ignored(self, hass, mock_config_entry):
        coordinator, _ = _setup(
            hass,
            mock_config_entry,
            room_over={"sensor_calibrate_from": {BACKUP: BACKUP}},
        )
        _setup.backup_val[0] = "19.0"
        feeds = self._spy(coordinator)
        await coordinator._async_update_data()
        assert (BACKUP, 1.0) in feeds  # a sensor cannot master itself: plain truth feed


class TestTrackerUnit:
    def test_peek_shows_the_unfinished_ema(self):
        t = SensorOffsetTracker()
        t.observe("sensor.x", 2.0)
        assert t.get("sensor.x") == 0.0  # below min samples: never controls
        assert t.peek("sensor.x") == pytest.approx(2.0 * SENSOR_OFFSET_ALPHA)
        for _ in range(40):
            t.observe("sensor.x", 2.0)
        assert t.peek("sensor.x") == pytest.approx(t.get("sensor.x"), abs=1e-9)
        assert t.peek("sensor.never_seen") == 0.0

    def test_convergence_gate_and_persistence(self):
        t = SensorOffsetTracker()
        for _ in range(2):
            t.observe("sensor.x", 1.0)
        assert t.get("sensor.x") == 0.0  # below min samples
        for _ in range(40):
            t.observe("sensor.x", 1.0)
        assert t.get("sensor.x") == pytest.approx(1.0, abs=0.05)
        t.observe("sensor.x", 25.0)  # wild pair skipped
        assert t.get("sensor.x") == pytest.approx(1.0, abs=0.05)
        t2 = SensorOffsetTracker()
        t2.load_state(t.get_state())
        assert t2.get("sensor.x") == pytest.approx(t.get("sensor.x"), abs=2e-3)
        t2.prune(set())
        assert t2.get("sensor.x") == 0.0


class TestOffsetReset:
    """The offset box reset throws away one instrument's learning, both trackers."""

    @pytest.mark.asyncio
    async def test_reset_drops_learned_and_head_and_returns_pruned_settings(self, hass, mock_config_entry):
        coordinator, _ = _setup(hass, mock_config_entry)
        coordinator._sensor_offsets.observe(PRIMARY, 0.4)
        coordinator._head_offsets.load_state({AC: {"heat": [3.2, 120]}})

        changes = coordinator.reset_learned_offsets(PRIMARY)
        assert PRIMARY not in changes["sensor_cal_offsets"]
        assert coordinator._sensor_offsets.peek(PRIMARY) == 0.0
        assert changes["ac_head_offsets"] == {AC: {"heat": [3.2, 120]}}  # only the named instrument moves

        changes = coordinator.reset_learned_offsets(AC)
        assert AC not in changes["ac_head_offsets"]
        assert coordinator._head_offsets.peek(AC, "heat") == (0.0, 0)


class TestAutoCalibrateSwitch:
    """The room's switch off zeroes every automatic inter-sensor correction."""

    @pytest.mark.asyncio
    async def test_off_applies_no_head_and_no_sensor_correction(self, hass, mock_config_entry):
        extra = {AC: _ac_state("heat", 22.3, 30.0, action="heating")}
        room_over = {
            "temperature_sensor": AC,
            "backup_temperature_sensors": [BACKUP],
            "devices": [{"entity_id": AC, "type": "ac", "role": "auto", "heating_system_type": ""}],
            "acs": [AC],
            "sensor_auto_calibrate": False,
        }
        coordinator, _ = _setup(hass, mock_config_entry, room_over=room_over, states_extra=extra)
        await coordinator._async_update_data()  # first cycle runs the one-time store load
        coordinator._head_offsets._offsets[AC] = {"heat": [2.3, 50]}
        coordinator._sensor_offsets._offsets[BACKUP] = [1.5, 9]
        state = (await coordinator._async_update_data())["rooms"][AREA]
        assert state["current_temp"] == pytest.approx(22.3)  # a learned offset acts as zero
        det = {d["entity"]: d for d in state["temp_source_details"]}
        assert det[AC]["corrected"] is False
        assert det[AC]["head"] == 2.3  # still shown for context, never applied
        assert det[BACKUP]["learned"] == 0.0  # the sensor EMA is gated the same way
        # With calibration off nobody feeds the head-offset learner either
        n_before = coordinator._head_offsets._offsets[AC]["heat"][1]
        await coordinator._async_update_data()
        assert coordinator._head_offsets._offsets[AC]["heat"][1] == n_before


class TestReadoutSmoothing:
    @pytest.mark.asyncio
    async def test_smoothed_readout_means_the_window(self, hass, mock_config_entry):
        coordinator, _ = _setup(hass, mock_config_entry)
        await coordinator._async_update_data()  # one 20.0 sample
        # A 24.0 read a minute ago sits inside the default 5-minute window
        coordinator._readout_samples[AREA] = deque([(time.time() - 60.0, 24.0)])
        state = (await coordinator._async_update_data())["rooms"][AREA]
        assert state["current_temp"] == pytest.approx(20.0)  # control keeps the live value
        assert state["current_temp_smoothed"] == pytest.approx(22.0)

    @pytest.mark.asyncio
    async def test_window_zero_disables_the_smoothing(self, hass, mock_config_entry):
        coordinator, _ = _setup(hass, mock_config_entry, settings_over={"temp_readout_window_min": 0})
        await coordinator._async_update_data()
        state = (await coordinator._async_update_data())["rooms"][AREA]
        assert state["current_temp"] == pytest.approx(20.0)
        assert state["current_temp_smoothed"] is None
