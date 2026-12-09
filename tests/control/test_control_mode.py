"""Global control_mode setting: "bangbang" disables RHC decisions, "rhc" (default) keeps them."""

from __future__ import annotations

from unittest.mock import MagicMock

import pytest

from custom_components.thermalaccountant.const import (
    CONTROL_MODE_BANGBANG,
    CONTROL_MODE_RHC,
    DEFAULT_CONTROL_MODE,
    MODE_HEATING,
    MODE_IDLE,
    TargetTemps,
)
from custom_components.thermalaccountant.control.rhc_controller import (
    RHCController,
    is_rhc_active,
    is_rhc_enabled,
)
from custom_components.thermalaccountant.control.thermal_model import RCModel, RoomModelManager

from .conftest import build_hass, make_room


def _trained_manager() -> RoomModelManager:
    mgr = RoomModelManager()
    mgr.update("living_room", 20.0, 5.0, "idle", 5.0)
    mgr.get_mode_counts = MagicMock(return_value=(100, 30, 0))
    mgr.get_prediction_std = MagicMock(return_value=0.1)
    mgr.get_model = MagicMock(return_value=RCModel(C=1.0, U=0.15, Q_heat=3.0, Q_cool=4.0))
    return mgr


def _controller(settings: dict | None, **kwargs) -> RHCController:
    return RHCController(
        build_hass(),
        make_room(),
        model_manager=kwargs.pop("model_manager", _trained_manager()),
        outdoor_temp=5.0,
        settings=settings,
        has_external_sensor=kwargs.pop("has_external_sensor", True),
        **kwargs,
    )


def test_default_is_rhc():
    assert DEFAULT_CONTROL_MODE == CONTROL_MODE_RHC


@pytest.mark.parametrize(
    ("settings", "expected"),
    [
        (None, True),
        ({}, True),
        ({"control_mode": CONTROL_MODE_RHC}, True),
        ({"control_mode": CONTROL_MODE_BANGBANG}, False),
    ],
)
def test_is_rhc_enabled(settings, expected):
    assert is_rhc_enabled(settings) is expected


def test_is_rhc_active_false_in_bangbang_even_when_trained():
    mgr = _trained_manager()
    assert is_rhc_active(mgr, "living_room", True, False, 20.0, 5.0) is True
    assert is_rhc_active(mgr, "living_room", True, False, 20.0, 5.0, settings={"control_mode": "rhc"}) is True
    assert is_rhc_active(mgr, "living_room", True, False, 20.0, 5.0, settings={"control_mode": "bangbang"}) is False


@pytest.mark.asyncio
async def test_bangbang_never_runs_the_optimizer():
    ctrl = _controller({"control_mode": CONTROL_MODE_BANGBANG})
    ctrl._evaluate_rhc = MagicMock(side_effect=AssertionError("RHC must not run in bangbang mode"))

    mode, pf = await ctrl.async_evaluate(17.0, TargetTemps(heat=21.0, cool=24.0))

    assert (mode, pf) == (MODE_HEATING, 1.0)
    assert ctrl.last_plan is None
    assert ctrl.predicted_peak_temp is None


@pytest.mark.asyncio
async def test_bangbang_idle_inside_hysteresis():
    """From idle, bang-bang waits for the hysteresis; it reports zero power."""
    ctrl = _controller({"control_mode": CONTROL_MODE_BANGBANG})
    ctrl._evaluate_rhc = MagicMock(side_effect=AssertionError("RHC must not run in bangbang mode"))

    mode, pf = await ctrl.async_evaluate(20.95, TargetTemps(heat=21.0, cool=24.0))

    assert (mode, pf) == (MODE_IDLE, 0.0)


@pytest.mark.asyncio
@pytest.mark.parametrize("settings", [None, {}, {"control_mode": CONTROL_MODE_RHC}])
async def test_rhc_mode_and_default_use_the_optimizer(settings):
    ctrl = _controller(settings)
    ctrl._evaluate_rhc = MagicMock(return_value=(MODE_HEATING, 0.4))

    mode, pf = await ctrl.async_evaluate(20.0, TargetTemps(heat=21.0, cool=24.0))

    assert (mode, pf) == (MODE_HEATING, 0.4)
    ctrl._evaluate_rhc.assert_called_once()


@pytest.mark.asyncio
async def test_rhc_mode_still_falls_back_to_bangbang_while_learning():
    mgr = _trained_manager()
    mgr.get_prediction_std = MagicMock(return_value=0.9)
    ctrl = _controller({"control_mode": CONTROL_MODE_RHC}, model_manager=mgr)
    ctrl._evaluate_rhc = MagicMock(side_effect=AssertionError("model not confident"))

    mode, pf = await ctrl.async_evaluate(17.0, TargetTemps(heat=21.0, cool=24.0))

    assert (mode, pf) == (MODE_HEATING, 1.0)


@pytest.mark.asyncio
async def test_managed_mode_unaffected_by_control_mode():
    ctrl = _controller({"control_mode": CONTROL_MODE_BANGBANG}, has_external_sensor=False)

    mode, pf = await ctrl.async_evaluate(None, TargetTemps(heat=21.0, cool=24.0))

    assert (mode, pf) == (MODE_HEATING, 1.0)
