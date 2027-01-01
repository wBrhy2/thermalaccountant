"""Integration helpers for the existing thermal model and forecast payloads."""

from __future__ import annotations

import copy
from typing import Any

from . import reasons
from .models import SimulationResult


def apply_airflow_to_forecast(
    base_forecast: dict[str, Any],
    simulation: SimulationResult | None,
    *,
    active: bool,
    double_count_guard: bool = True,
) -> dict[str, Any]:
    """Return a forecast payload, leaving the baseline untouched when inactive.

    When the airflow feature is off or its inputs are absent, the exact input
    object is returned.  When active, airflow results are attached and open
    paths are listed so the thermal model can drop their conductance term.
    """
    if not active or simulation is None or not simulation.active or not simulation.steps:
        return base_forecast
    updated = copy.deepcopy(base_forecast)
    last = simulation.steps[-1]
    updated["airflow"] = {
        "steps": [
            {
                "timestamp": step.timestamp,
                "zones": {
                    zid: {
                        "temp_c": zr.temp_c,
                        "temp_change_k": zr.temp_change_k,
                        "humidity_change": zr.humidity_change,
                        "co2_change": zr.co2_change,
                        "outdoor_air_fraction": zr.outdoor_air_fraction,
                        "pressure_pa": zr.pressure_pa,
                        "condensation_risk": zr.condensation_risk,
                        "heating_j": zr.heating_energy_j,
                        "cooling_j": zr.cooling_energy_j,
                        "reasons": zr.reasons,
                    }
                    for zid, zr in step.zones.items()
                },
                "paths": [
                    {
                        "path_id": pf.path_id,
                        "kind": pf.kind,
                        "status": pf.status,
                        "reason": pf.reason,
                        "mass_flow_kg_s": pf.mass_flow_kg_s,
                        "volume_flow_m3_s": pf.volume_flow_m3_s,
                        "sensible_heat_w": pf.sensible_heat_w,
                        "moisture_kg_s": pf.moisture_kg_s,
                        "latent_heat_w": pf.latent_heat_w,
                    }
                    for pf in step.paths
                ],
                "diagnostics": {
                    "converged": step.diagnostics.converged,
                    "fallback": step.diagnostics.fallback,
                    "reason": step.diagnostics.reason,
                    "complete": step.diagnostics.complete,
                    "missing": step.diagnostics.missing,
                },
            }
            for step in simulation.steps
        ],
        "excluded_thermal_channels": list(last.diagnostics.excluded_thermal_channels) if double_count_guard else [],
        "last_zone_pressures": {zid: zr.pressure_pa for zid, zr in last.zones.items()},
    }
    return updated


def separate_infiltration(
    learned_loss_wk: float | None,
    predicted_infiltration_wk: float | None,
) -> dict[str, Any]:
    """Split learned envelope loss without charging infiltration twice.

    The airflow model owns moving-air loss.  The residual stays envelope
    conductance.  When either term is missing the split is unavailable.
    """
    if learned_loss_wk is None or predicted_infiltration_wk is None:
        return {
            "available": False,
            "reason": reasons.MISSING_INFILTRATION,
            "envelope_conductance_wk": None,
            "infiltration_wk": predicted_infiltration_wk,
            "learned_loss_wk": learned_loss_wk,
        }
    residual = float(learned_loss_wk) - float(predicted_infiltration_wk)
    clamped = False
    if residual < 0.0:
        residual = 0.0
        clamped = True
    return {
        "available": True,
        "reason": reasons.OUT_OF_RANGE if clamped else None,
        "envelope_conductance_wk": residual,
        "infiltration_wk": float(predicted_infiltration_wk),
        "learned_loss_wk": float(learned_loss_wk),
        "clamped": clamped,
    }


def excluded_thermal_channels(simulation: SimulationResult | None) -> list[str]:
    """Boundary/path ids whose conductance must not be added alongside airflow."""
    if simulation is None or not simulation.steps:
        return []
    return list(simulation.steps[-1].diagnostics.excluded_thermal_channels)
