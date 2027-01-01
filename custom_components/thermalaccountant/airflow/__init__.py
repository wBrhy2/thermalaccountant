"""Pure airflow model for ThermalAccountant.

The package is Home Assistant free.  Forecasts, recommendation policies and
backtests all call :func:`~.engine.simulate` for the same equations.
"""

from __future__ import annotations

from .engine import simulate
from .evidence import (
    assess_draft,
    attribute_learned_loss,
    backtest_opening_events,
    ceiling_fan_mixing_state,
    doorway_fan_advice,
    fit_bounded_parameter,
    infer_air_speed_from_h,
    stratification_claim,
)
from .geometry import network_from_map
from .integration import (
    apply_airflow_to_forecast,
    excluded_thermal_channels,
    separate_infiltration,
)
from .models import (
    AirflowNetwork,
    FanCurve,
    FanSpec,
    InfiltrationPath,
    MechanicalVentilation,
    OpeningState,
    ScenarioConfig,
    WeatherStep,
    ZoneState,
)
from .policy import CyclicPolicy, PolicyOutcome, evaluate_policy, realized_savings
from .summary import scenario_summary, simulation_variants

__all__ = [
    "AirflowNetwork",
    "CyclicPolicy",
    "FanCurve",
    "FanSpec",
    "InfiltrationPath",
    "MechanicalVentilation",
    "OpeningState",
    "PolicyOutcome",
    "ScenarioConfig",
    "WeatherStep",
    "ZoneState",
    "apply_airflow_to_forecast",
    "assess_draft",
    "attribute_learned_loss",
    "backtest_opening_events",
    "ceiling_fan_mixing_state",
    "doorway_fan_advice",
    "evaluate_policy",
    "excluded_thermal_channels",
    "fit_bounded_parameter",
    "infer_air_speed_from_h",
    "network_from_map",
    "realized_savings",
    "scenario_summary",
    "separate_infiltration",
    "simulate",
    "simulation_variants",
    "stratification_claim",
]
