"""A broken tariff build must never freeze the control chain on a stale timeline.

Regression for the Dec-8 live incident: the target rode one painted peak window
for 15 h while three period flips went by, because a failed build silently left
the last good timeline in place. Now: log loudly, run the cycle on the tier the
sources report right now, nothing more.
"""

from __future__ import annotations

from datetime import UTC
from unittest.mock import AsyncMock, MagicMock

import pytest

from .conftest import SAMPLE_ROOM, _create_coordinator, _make_store_mock, make_mock_states_get

AREA = "living_room_abc12345"


def _coordinator(hass, entry, settings):
    store = _make_store_mock({AREA: {**SAMPLE_ROOM}})
    store.get_settings.return_value = settings
    hass.data = {"thermalaccountant": {"store": store}}
    hass.states.get = MagicMock(side_effect=make_mock_states_get(schedule_state="on"))
    hass.services.async_call = AsyncMock()
    return _create_coordinator(hass, entry)


@pytest.mark.asyncio
async def test_failed_build_falls_back_instead_of_steering_on_the_old_timeline(hass, mock_config_entry):
    settings = {"tou_enabled": True}
    coordinator = _coordinator(hass, mock_config_entry, settings)
    boom = AsyncMock(side_effect=RuntimeError("provider exploded"))
    emergency = MagicMock()
    coordinator._tou_manager.async_build_timeline = boom
    coordinator._tou_manager.emergency_timeline = emergency
    data = await coordinator._async_update_data()
    boom.assert_awaited_once()
    emergency.assert_called_once()
    assert AREA in data["rooms"]  # the cycle completes; rooms keep control


@pytest.mark.asyncio
async def test_emergency_fallback_keeps_only_the_reported_period(hass, mock_config_entry):
    """Real fallback: the period entity's tier alone, no boundaries, no anchors."""
    from datetime import datetime

    from custom_components.thermalaccountant.const import TOU_TIER_ULTRA_LOW
    from custom_components.thermalaccountant.managers.tou_manager import TouManager

    hass.data = {}
    state = MagicMock()
    state.state = "ulo_overnight"
    state.attributes = {"unit_of_measurement": "CAD/kWh"}
    state.last_changed = datetime.now(UTC)
    rate = MagicMock()
    rate.state = "0.037"
    rate.attributes = {"unit_of_measurement": "CAD/kWh"}
    hass.states.get = MagicMock(side_effect={"sensor.tariff": state, "sensor.rate": rate}.get)
    mgr = TouManager(hass)
    mgr.emergency_timeline({"tou_period_entity": "sensor.tariff", "tou_rate_entity": "sensor.rate"})
    timeline = mgr.timeline
    assert timeline is not None
    assert timeline.current_tier == TOU_TIER_ULTRA_LOW
    assert not timeline.boundaries()
