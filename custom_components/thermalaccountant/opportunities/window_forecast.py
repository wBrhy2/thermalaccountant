"""Window-opening policy forecasts built on the airflow engine.

Only exterior operable windows are considered.  A one-room map slice keeps the
airflow network small and avoids claiming paths through rooms whose doors and
temperatures are unknown.  Wind is deliberately omitted: without a measured
wind direction only the stack-driven part is claimed, with lower confidence.
"""

from __future__ import annotations

from typing import Any

from ..airflow.geometry import network_from_map
from ..airflow.models import (
    InfiltrationPath,
    ScenarioConfig,
    WeatherStep,
    ZoneState,
)
from ..airflow.policy import CyclicPolicy, evaluate_policy
from ..control.house_map import connection_groups, edge_cells, validate_map


def _single_zone_map(map_data: Any, area_id: str) -> dict[str, Any] | None:
    data = validate_map(map_data)
    floor = next((f for f in data["floors"] if any(a["area_id"] == area_id for a in f["areas"])), None)
    if floor is None:
        return None
    area = next(a for a in floor["areas"] if a["area_id"] == area_id)
    cells: dict[tuple[int, int], str] = {}
    for entry in floor["areas"]:
        for x, y in entry["cells"]:
            cells[(int(x), int(y))] = str(entry["area_id"])
    keep: list[dict[str, Any]] = []
    for group in connection_groups(floor):
        first = group[0]
        if first.get("kind") != "window" or first.get("operable") is not True:
            continue
        selected: list[dict[str, Any]] = []
        for edge in group:
            a, b = edge_cells((edge["x1"], edge["y1"], edge["x2"], edge["y2"]))
            first_area, second_area = cells.get(a), cells.get(b)
            if (first_area == area_id) != (second_area == area_id):
                selected.append(edge)
        if selected:
            keep.extend(selected)
    if not keep:
        return None
    return {
        "schema": data["schema"],
        "revision": data["revision"],
        "tile": data["tile"],
        "north_angle_deg": data.get("north_angle_deg", 0.0),
        "north_calibrated": data.get("north_calibrated", False),
        "floors": [
            {
                **{k: v for k, v in floor.items() if k not in ("areas", "edges")},
                "areas": [area],
                "edges": keep,
            }
        ],
        "links": [],
    }


def _forecast_weather(
    forecast: list[dict[str, Any]] | None,
    outdoor_temp: float | None,
    now: float,
) -> list[WeatherStep]:
    temps: list[float] = []
    for entry in (forecast or [])[:24]:
        if not isinstance(entry, dict):
            continue
        value = entry.get("temperature")
        if isinstance(value, (int, float)):
            temps.append(float(value))
    if not temps:
        base = float(outdoor_temp) if isinstance(outdoor_temp, (int, float)) else 20.0
        temps = [base] * 12
    while len(temps) < 12:
        temps.append(temps[-1])
    return [
        WeatherStep(
            timestamp=now + index * 3600.0,
            outdoor_temp_c=temp,
            wind_speed_ms=0.0,
            wind_direction_deg=0.0,
            reference_height_m=10.0,
            rain=False,
        )
        for index, temp in enumerate(temps[:24])
    ]


def window_candidates(
    *,
    map_data: Any,
    room: dict[str, Any],
    current_temp: float | None,
    outdoor_temp: float | None,
    forecast: list[dict[str, Any]] | None,
    now: float,
) -> list[dict[str, Any]]:
    """Return a cooling/air-quality window policy when airflow supports one."""
    area_id = str(room.get("area_id") or "")
    if not area_id or current_temp is None:
        return []
    comfort_cool = room.get("comfort_cool")
    comfort_heat = room.get("comfort_heat")
    if not isinstance(comfort_cool, (int, float)) or not isinstance(comfort_heat, (int, float)):
        return []
    subset = _single_zone_map(map_data, area_id)
    if subset is None:
        return []
    try:
        network = network_from_map(subset, infiltration=[InfiltrationPath(area_id, 0.0, sealed=True)])
    except Exception:
        return []
    path_ids = [p.path_id for p in network.paths if p.kind == "exterior_window"]
    if not path_ids:
        return []
    # A warm start is needed to exercise the policy with only today's reading.
    start_temp = max(float(current_temp), float(comfort_cool) + 1.0)
    weather = _forecast_weather(forecast, outdoor_temp, now)
    scenario = ScenarioConfig(
        dt_s=3600.0,
        conditioning=True,
        heat_setpoint_c=float(comfort_heat),
        cool_setpoint_c=float(comfort_cool),
        comfort_band_c=(float(comfort_heat), float(comfort_cool)),
        heating_cop=3.0,
        cooling_cop=3.0,
        max_steps=24,
        uncertainty_samples=1,
    )
    policy = CyclicPolicy(
        path_ids=path_ids,
        min_indoor_c=max(16.0, float(comfort_heat)),
        max_indoor_c=float(comfort_cool) - 0.5,
        emergency_close_indoor_c=float(comfort_cool) + 4.0,
        min_outdoor_c=5.0,
        max_outdoor_c=32.0,
        min_open_minutes=15.0,
        max_open_minutes=180.0,
        min_closed_minutes=30.0,
        hysteresis_c=1.0,
        max_wind_ms=8.0,
        max_gust_ms=12.0,
        rain_stop=True,
    )
    try:
        outcome = evaluate_policy(
            network,
            {area_id: ZoneState(area_id, start_temp)},
            weather,
            scenario,
            policy,
            opening_sensor_present=False,
            actuator_opt_in=False,
            include_uncertainty=False,
        )
    except Exception:
        return []
    if not outcome.qualifies_as_efficiency_measure or not outcome.energy_saved.available:
        return []
    base = float(outcome.energy_saved.base or 0.0)
    if base <= 0.001:
        return []
    name = str(room.get("name") or area_id)
    low = float(outcome.energy_saved.low if outcome.energy_saved.low is not None else base)
    high = float(outcome.energy_saved.high if outcome.energy_saved.high is not None else base)
    policy_view = {
        "type": "window_policy",
        "path_ids": path_ids,
        "bounds": {
            "min_indoor_c": policy.min_indoor_c,
            "max_indoor_c": policy.max_indoor_c,
            "min_outdoor_c": policy.min_outdoor_c,
            "max_outdoor_c": policy.max_outdoor_c,
            "max_wind_ms": policy.max_wind_ms,
            "max_gust_ms": policy.max_gust_ms,
            "min_open_minutes": policy.min_open_minutes,
            "max_open_minutes": policy.max_open_minutes,
            "min_closed_minutes": policy.min_closed_minutes,
            "rain_stop": policy.rain_stop,
        },
        "control_mode": outcome.control_mode,
        "follow_through": outcome.follow_through,
    }
    return [
        {
            "id": f"window:{area_id}:stack",
            "kind": "window",
            "category": "operation",
            "room_id": area_id,
            "room_name": name,
            "title": f"Open {name} windows when the forecast is cooler",
            "summary": (
                f"Use operable windows for free cooling when {name} is above its cooling target "
                f"and outside air is cooler, bounded by comfort, rain, wind and open-time limits. "
                f"The airflow model estimates {base:.1f} kWh of cooling energy avoided over the "
                f"next forecast period."
            ),
            "action": {"type": "window_policy", "room_id": area_id, "path_ids": path_ids},
            "forecast": {
                "period": "forecast day",
                "energy": {"low": round(low, 3), "base": round(base, 3), "high": round(high, 3), "unit": "kWh"},
                "confidence": "low",
                "assumptions": [
                    "Stack-driven airflow only; no wind direction has been assumed.",
                    "Starts from a warm room and the supplied outdoor temperature forecast.",
                    "Assumes windows are opened as signalled; follow-through is unverified.",
                    "Comfort, rain, wind, gust and open-time bounds apply as hard interlocks.",
                ],
                "notes": "Dashboard signal only. No window is controlled automatically.",
            },
            "evidence": [
                f"Airflow policy outcome: {outcome.outcome}",
                f"Forecast horizon: {len(weather)} hours, outdoor {min(w.outdoor_temp_c for w in weather):.1f} to {max(w.outdoor_temp_c for w in weather):.1f} °C",
                f"Room start temperature {start_temp:.1f} °C against cooling target {float(comfort_cool):.1f} °C",
            ],
            "policy": policy_view,
            "target_label": f"{name} windows",
        }
    ]
