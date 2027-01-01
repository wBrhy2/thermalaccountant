"""Candidate generation and transparent first-order forecasts.

The engine is Home Assistant free.  It turns observed room statistics and the
house map into immutable proposal snapshots.  A forecast is always an annual
range with its assumptions attached; a candidate is omitted when the evidence
cannot support even a bounded estimate.
"""

from __future__ import annotations

import math
from typing import Any

MIN_HEAT_TARGET_K = 18.0
MAX_COOL_TARGET_K = 27.0
SETPOINT_STEP_K = 1.0
SETPOINT_SAVING_CAP = 0.5
FORECAST_DAYS = 14

# Glazing tiers matching the map presets, ordered by R-value.
GLAZING_TIERS = (0.35, 0.45, 0.5, 0.6, 0.78, 0.9)


def _f(value: Any, default: float = 0.0) -> float:
    if isinstance(value, bool):
        return default
    try:
        number = float(value)
    except (TypeError, ValueError):
        return default
    return number if math.isfinite(number) else default


def _range(base: float, low_factor: float, high_factor: float, unit: str = "kWh") -> dict[str, Any]:
    low = max(0.0, round(base * low_factor, 1))
    high = max(0.0, round(base * high_factor, 1))
    return {"low": low, "base": round(max(0.0, base), 1), "high": high, "unit": unit}


def _completed(rows: list[dict[str, Any]], today: str) -> list[dict[str, Any]]:
    return [row for row in rows if isinstance(row, dict) and str(row.get("day", "")) < today]


def _confidence(days: int) -> str:
    if days >= 10:
        return "medium"
    return "low"


def _setpoint_forecasts(room: dict[str, Any], today: str) -> list[dict[str, Any]]:
    area_id = str(room.get("area_id") or "")
    if not area_id:
        return []
    rows = _completed(list(room.get("stats") or []), today)[-FORECAST_DAYS:]
    if not rows:
        return []
    name = str(room.get("name") or area_id)
    target_heat = room.get("target_heat")
    target_cool = room.get("target_cool")
    out: list[dict[str, Any]] = []

    if isinstance(target_heat, (int, float)) and target_heat - SETPOINT_STEP_K >= MIN_HEAT_TARGET_K:
        total_saved = 0.0
        for row in rows:
            hours = _f(row.get("heat_hours"))
            delta_h = _f(row.get("heat_delta_h"))
            energy = max(0.0, _f(row.get("heating_wh"))) / 1000.0
            if hours <= 0 or delta_h <= 0 or energy <= 0:
                continue
            mean_delta = max(delta_h / hours, 2.0)
            fraction = min(SETPOINT_STEP_K / mean_delta, SETPOINT_SAVING_CAP)
            total_saved += energy * fraction
        if total_saved > 0:
            annual = total_saved / len(rows) * 365.0
            proposed = round(float(target_heat) - SETPOINT_STEP_K, 1)
            out.append(
                {
                    "id": f"setpoint:{area_id}:heat:{SETPOINT_STEP_K:.1f}",
                    "kind": "setpoint",
                    "category": "operation",
                    "room_id": area_id,
                    "room_name": name,
                    "title": f"Lower {name} heating target to {proposed} °C",
                    "summary": (
                        f"Run {name} {SETPOINT_STEP_K:.1f} °C cooler while heating. "
                        f"Observed conditioning from the last {len(rows)} days suggests "
                        f"about {annual:.0f} kWh of delivered heat per year."
                    ),
                    "action": {
                        "type": "setpoint",
                        "side": "heat",
                        "from_k": float(target_heat),
                        "to_k": proposed,
                        "delta_k": -SETPOINT_STEP_K,
                    },
                    "forecast": {
                        "period": "year",
                        "energy": _range(annual, 0.6, 1.4),
                        "confidence": _confidence(len(rows)),
                        "assumptions": [
                            "Uses delivered heating measured by the room energy ledger.",
                            "Assumes the lower target applies whenever that room heats.",
                            "Comfort and condensation limits were not simulated in this estimate.",
                        ],
                        "notes": f"Guard: target stays at or above {MIN_HEAT_TARGET_K:.0f} °C.",
                    },
                    "evidence": [
                        f"{total_saved / len(rows):.1f} kWh/day modelled saving over {len(rows)} complete days",
                        f"Delivered heating in the window: {sum(_f(r.get('heating_wh')) for r in rows) / 1000:.1f} kWh",
                    ],
                    "policy": None,
                    "target_label": name,
                }
            )

    if isinstance(target_cool, (int, float)) and target_cool + SETPOINT_STEP_K <= MAX_COOL_TARGET_K:
        total_saved = 0.0
        for row in rows:
            hours = _f(row.get("cool_hours"))
            delta_h = _f(row.get("cool_delta_h"))
            energy = max(0.0, _f(row.get("cooling_wh"))) / 1000.0
            if hours <= 0 or delta_h <= 0 or energy <= 0:
                continue
            mean_delta = max(delta_h / hours, 2.0)
            fraction = min(SETPOINT_STEP_K / mean_delta, SETPOINT_SAVING_CAP)
            total_saved += energy * fraction
        if total_saved > 0:
            annual = total_saved / len(rows) * 365.0
            proposed = round(float(target_cool) + SETPOINT_STEP_K, 1)
            out.append(
                {
                    "id": f"setpoint:{area_id}:cool:{SETPOINT_STEP_K:.1f}",
                    "kind": "setpoint",
                    "category": "operation",
                    "room_id": area_id,
                    "room_name": name,
                    "title": f"Raise {name} cooling target to {proposed} °C",
                    "summary": (
                        f"Run {name} {SETPOINT_STEP_K:.1f} °C warmer while cooling. "
                        f"Observed conditioning from the last {len(rows)} days suggests "
                        f"about {annual:.0f} kWh of delivered cooling per year."
                    ),
                    "action": {
                        "type": "setpoint",
                        "side": "cool",
                        "from_k": float(target_cool),
                        "to_k": proposed,
                        "delta_k": SETPOINT_STEP_K,
                    },
                    "forecast": {
                        "period": "year",
                        "energy": _range(annual, 0.6, 1.4),
                        "confidence": _confidence(len(rows)),
                        "assumptions": [
                            "Uses delivered cooling measured by the room energy ledger.",
                            "Assumes the higher target applies whenever that room cools.",
                            "Comfort and humidity limits were not simulated in this estimate.",
                        ],
                        "notes": f"Guard: target stays at or below {MAX_COOL_TARGET_K:.0f} °C.",
                    },
                    "evidence": [
                        f"{total_saved / len(rows):.1f} kWh/day modelled saving over {len(rows)} complete days",
                        f"Delivered cooling in the window: {sum(_f(r.get('cooling_wh')) for r in rows) / 1000:.1f} kWh",
                    ],
                    "policy": None,
                    "target_label": name,
                }
            )
    return out


def _next_glazing_tier(current: float) -> float | None:
    for tier in GLAZING_TIERS:
        if tier > current + 0.02:
            return tier
    return None


def _glazing_forecasts(room: dict[str, Any], windows: list[dict[str, Any]], today: str) -> list[dict[str, Any]]:
    area_id = str(room.get("area_id") or "")
    rows = _completed(list(room.get("stats") or []), today)[-FORECAST_DAYS:]
    if not area_id or not rows:
        return []
    mean_daily_loss = sum(abs(_f(row.get("envelope_wh"))) for row in rows) / len(rows) / 1000.0
    if mean_daily_loss <= 0.01:
        return []
    out: list[dict[str, Any]] = []
    for window in windows:
        if str(window.get("room_id") or "") != area_id:
            continue
        current = _f(window.get("r_value"))
        target = _next_glazing_tier(current)
        share = _f(window.get("ua_share"))
        if target is None or current <= 0 or share <= 0:
            continue
        reduction = share * (1.0 - current / target)
        annual = mean_daily_loss * 365.0 * reduction
        if annual <= 0.1:
            continue
        label = str(window.get("name") or "window")
        out.append(
            {
                "id": f"glazing:{window.get('id')}:r{target:.2f}",
                "kind": "glazing",
                "category": "envelope",
                "room_id": area_id,
                "room_name": str(room.get("name") or area_id),
                "title": f"Improve {label} glazing to R-{target:.2f}",
                "summary": (
                    f"Upgrade this window from R-{current:.2f} to R-{target:.2f}. "
                    f"It carries about {share * 100:.0f}% of the mapped exterior heat flow "
                    f"for {room.get('name') or area_id}; the modelled reduction is {annual:.0f} kWh/year."
                ),
                "action": {
                    "type": "glazing",
                    "window_id": str(window.get("id") or ""),
                    "room_id": area_id,
                    "ua_share": share,
                    "from_r": current,
                    "to_r": target,
                },
                "forecast": {
                    "period": "year",
                    "energy": _range(annual, 0.6, 1.25),
                    "confidence": "low",
                    "assumptions": [
                        "Uses the mapped window area and R-value against the room's modelled envelope loss.",
                        "Assumes the whole window is replaced and the map R-value is representative.",
                        "Solar gain, daylight, frame effects and installed cost are not modelled.",
                    ],
                    "notes": "Estimated envelope heat flow avoided, not a metered bill reduction.",
                },
                "evidence": [
                    f"Window area { _f(window.get('area_m2')):.2f} m² at R-{current:.2f}",
                    f"{share * 100:.0f}% of the room's mapped exterior UA",
                    f"Recent modelled envelope flow averages {mean_daily_loss:.1f} kWh/day",
                ],
                "policy": None,
                "target_label": label,
            }
        )
    return out


def scan_opportunities(
    rooms: list[dict[str, Any]],
    windows: list[dict[str, Any]],
    now: float,
) -> list[dict[str, Any]]:
    """Return proposals supported by the supplied room evidence and map."""
    import time

    today = time.strftime("%Y-%m-%d", time.localtime(now))
    out: list[dict[str, Any]] = []
    for room in rooms:
        room_items = [
            *_setpoint_forecasts(room, today),
            *_glazing_forecasts(room, windows, today),
            *_schedule_forecasts(room, today),
            *_shading_forecasts(room, windows, today),
            *_ventilation_forecasts(room, today),
            *_fan_forecasts(room, today),
            *_draft_forecasts(room, today),
        ]
        for item in room_items:
            item["evidence"] = [line for line in item.get("evidence", []) if line]
        out.extend(room_items)
    return out


def _schedule_forecasts(room: dict[str, Any], today: str) -> list[dict[str, Any]]:
    area_id = str(room.get("area_id") or "")
    if not area_id or room.get("has_schedule"):
        return []
    rows = _completed(list(room.get("stats") or []), today)[-FORECAST_DAYS:]
    if not rows:
        return []
    name = str(room.get("name") or area_id)
    out: list[dict[str, Any]] = []
    comfort_heat = room.get("comfort_heat")
    eco_heat = room.get("eco_heat")
    if (
        isinstance(comfort_heat, (int, float))
        and isinstance(eco_heat, (int, float))
        and comfort_heat - eco_heat >= 1.0
    ):
        total_saved = 0.0
        for row in rows:
            hours = _f(row.get("heat_hours"))
            delta_h = _f(row.get("heat_delta_h"))
            energy = max(0.0, _f(row.get("heating_wh"))) / 1000.0
            if hours <= 0 or delta_h <= 0 or energy <= 0:
                continue
            mean_delta = max(delta_h / hours, 2.0)
            fraction = min((float(comfort_heat) - float(eco_heat)) / mean_delta, SETPOINT_SAVING_CAP)
            # Seven setback hours of a 24 hour day, then a cautious half factor
            # because the room may not have been occupied or heated then.
            total_saved += energy * fraction * (7.0 / 24.0) * 0.5
        if total_saved > 0:
            annual = total_saved / len(rows) * 365.0
            out.append(
                {
                    "id": f"schedule:{area_id}:heat:night",
                    "kind": "schedule",
                    "category": "operation",
                    "room_id": area_id,
                    "room_name": name,
                    "title": f"Set back {name} heating overnight",
                    "summary": (
                        f"Use the eco target {float(eco_heat):.1f} °C instead of {float(comfort_heat):.1f} °C "
                        f"between 23:00 and 06:00. Based on recent heating, this could save about "
                        f"{annual:.0f} kWh of delivered heat per year."
                    ),
                    "action": {
                        "type": "schedule",
                        "side": "heat",
                        "from_k": float(comfort_heat),
                        "to_k": float(eco_heat),
                        "start_hour": 23,
                        "end_hour": 6,
                    },
                    "forecast": {
                        "period": "year",
                        "energy": _range(annual, 0.45, 1.5),
                        "confidence": "low",
                        "assumptions": [
                            "Assumes the room can use the eco target overnight without comfort complaints.",
                            "Assumes the setback lasts seven hours and the schedule is followed.",
                            "Assumes half of the proportional heating reduction is realized.",
                        ],
                        "notes": "No occupancy model was used.",
                    },
                    "evidence": [
                        f"Recent heating: {sum(_f(r.get('heating_wh')) for r in rows) / 1000:.1f} kWh over {len(rows)} days",
                        f"No schedule is configured for {name}",
                    ],
                    "policy": {
                        "type": "schedule",
                        "bounds": {"start_hour": 23, "end_hour": 6, "target_k": float(eco_heat)},
                    },
                    "target_label": name,
                }
            )
    comfort_cool = room.get("comfort_cool")
    eco_cool = room.get("eco_cool")
    if (
        isinstance(comfort_cool, (int, float))
        and isinstance(eco_cool, (int, float))
        and eco_cool - comfort_cool >= 1.0
    ):
        total_saved = 0.0
        for row in rows:
            hours = _f(row.get("cool_hours"))
            delta_h = _f(row.get("cool_delta_h"))
            energy = max(0.0, _f(row.get("cooling_wh"))) / 1000.0
            if hours <= 0 or delta_h <= 0 or energy <= 0:
                continue
            mean_delta = max(delta_h / hours, 2.0)
            fraction = min((float(eco_cool) - float(comfort_cool)) / mean_delta, SETPOINT_SAVING_CAP)
            total_saved += energy * fraction * (7.0 / 24.0) * 0.5
        if total_saved > 0:
            annual = total_saved / len(rows) * 365.0
            out.append(
                {
                    "id": f"schedule:{area_id}:cool:night",
                    "kind": "schedule",
                    "category": "operation",
                    "room_id": area_id,
                    "room_name": name,
                    "title": f"Relax {name} cooling overnight",
                    "summary": (
                        f"Use the eco target {float(eco_cool):.1f} °C instead of {float(comfort_cool):.1f} °C "
                        f"between 23:00 and 06:00. Based on recent cooling, this could save about "
                        f"{annual:.0f} kWh of delivered cooling per year."
                    ),
                    "action": {
                        "type": "schedule",
                        "side": "cool",
                        "from_k": float(comfort_cool),
                        "to_k": float(eco_cool),
                        "start_hour": 23,
                        "end_hour": 6,
                    },
                    "forecast": {
                        "period": "year",
                        "energy": _range(annual, 0.45, 1.5),
                        "confidence": "low",
                        "assumptions": [
                            "Assumes overnight comfort allows the eco target.",
                            "Assumes the setback lasts seven hours and the schedule is followed.",
                            "Assumes half of the proportional cooling reduction is realized.",
                        ],
                        "notes": "No occupancy model was used.",
                    },
                    "evidence": [
                        f"Recent cooling: {sum(_f(r.get('cooling_wh')) for r in rows) / 1000:.1f} kWh over {len(rows)} days",
                        f"No schedule is configured for {name}",
                    ],
                    "policy": {
                        "type": "schedule",
                        "bounds": {"start_hour": 23, "end_hour": 6, "target_k": float(eco_cool)},
                    },
                    "target_label": name,
                }
            )
    return out


def _shading_forecasts(room: dict[str, Any], windows: list[dict[str, Any]], today: str) -> list[dict[str, Any]]:
    area_id = str(room.get("area_id") or "")
    rows = _completed(list(room.get("stats") or []), today)[-FORECAST_DAYS:]
    if not area_id or not rows:
        return []
    room_windows = [w for w in windows if str(w.get("room_id") or "") == area_id]
    if not room_windows:
        return []
    total_saved = 0.0
    cooling_days = 0
    for row in rows:
        cooling = max(0.0, _f(row.get("cooling_wh"))) / 1000.0
        solar = max(0.0, _f(row.get("solar_wh"))) / 1000.0
        if cooling <= 0 or solar <= 0:
            continue
        cooling_days += 1
        total_saved += min(solar * 0.3, cooling * 0.5)
    if total_saved <= 0:
        return []
    annual = total_saved / len(rows) * 365.0
    name = str(room.get("name") or area_id)
    has_covers = bool(room.get("covers"))
    auto = bool(room.get("covers_auto"))
    if has_covers and auto:
        return []
    action_mode = "automate_covers" if has_covers else "add_shading"
    title = (
        f"Shade {name} windows when cooling"
        if has_covers
        else f"Add solar shading to {name} windows"
    )
    summary = (
        f"Use covers or exterior shading to block solar gain while {name} is cooling. "
        f"Recent solar gain and cooling suggest about {annual:.0f} kWh of cooling load could be avoided."
        if has_covers
        else f"Add blinds, awnings or reflective shading to {name} windows. Recent solar gain and cooling "
        f"suggest about {annual:.0f} kWh of cooling load could be avoided."
    )
    directions = sorted({str(w.get("cardinal") or "") for w in room_windows if w.get("cardinal")})
    return [
        {
            "id": f"shading:{area_id}",
            "kind": "shading",
            "category": "operation" if has_covers else "envelope",
            "room_id": area_id,
            "room_name": name,
            "title": title,
            "summary": summary,
            "action": {"type": "shading", "mode": action_mode, "orientations": directions},
            "forecast": {
                "period": "year",
                "energy": _range(annual, 0.4, 1.6),
                "confidence": "low",
                "assumptions": [
                    "Uses modelled solar gain on days with observed cooling.",
                    "Assumes covers or shading block 30% of that solar gain, capped at half the cooling energy.",
                    "Does not model daylight loss, winter solar benefit or cover operation.",
                ],
                "notes": "Cooling-energy reduction only; no cost is assumed.",
            },
            "evidence": [
                f"Window orientations: {', '.join(directions) if directions else 'not calibrated'}",
                f"{cooling_days} of {len(rows)} days had both cooling and solar gain",
                "No automatic cover control is active for this room" if not auto else "",
            ],
            "policy": {
                "type": "shading",
                "bounds": {"close_when_cooling": True, "orientations": directions},
            },
            "target_label": name,
        }
    ]


def _ventilation_forecasts(room: dict[str, Any], today: str) -> list[dict[str, Any]]:
    area_id = str(room.get("area_id") or "")
    if not area_id or not room.get("ventilation_entity"):
        return []
    rows = _completed(list(room.get("stats") or []), today)[-FORECAST_DAYS:]
    if not rows:
        return []
    vent_hours = sum(_f(row.get("vent_hours")) for row in rows)
    if vent_hours <= 0:
        return []
    avg_daily = vent_hours / len(rows)
    target_daily = 6.0
    saved_hours = max(0.0, avg_daily - target_daily) * 365.0
    if saved_hours < 24.0:
        return []
    name = str(room.get("name") or area_id)
    has_co2 = bool(room.get("co2_sensor"))
    return [
        {
            "id": f"ventilation:{area_id}:demand",
            "kind": "ventilation",
            "category": "operation",
            "room_id": area_id,
            "room_name": name,
            "title": f"Run {name} ventilation on demand",
            "summary": (
                f"Ventilation has averaged {avg_daily:.1f} h/day. "
                + (
                    "Use the CO2 reading to run it only while air quality needs it. "
                    if has_co2
                    else "Add a CO2 sensor and run it only while air quality needs it. "
                )
                + f"Reducing to 6 h/day would avoid about {saved_hours:.0f} fan hours per year."
            ),
            "action": {"type": "ventilation", "mode": "demand_control"},
            "forecast": {
                "period": "year",
                "energy": _range(saved_hours, 0.7, 1.15, "h"),
                "confidence": "low",
                "assumptions": [
                    "Assumes ventilation can fall to six hours per day without breaching air-quality needs.",
                    "Fan power and airflow rate are unknown, so no kWh or cost saving is claimed.",
                    "Requires a CO2 sensor to verify air quality."
                    if not has_co2
                    else "CO2 control must use a conservative threshold and keep a minimum ventilation floor.",
                ],
                "notes": "Forecast is avoided fan runtime, not energy.",
            },
            "evidence": [
                f"Ventilation observed on for {vent_hours:.1f} hours over {len(rows)} days",
                f"CO2 sensor configured: {'yes' if has_co2 else 'no'}",
            ],
            "policy": {
                "type": "ventilation",
                "bounds": {
                    "run_on_co2_threshold": True,
                    "min_hours_per_day": 6,
                    "manual_override": True,
                },
            },
            "target_label": name,
        }
    ]


def _fan_forecasts(room: dict[str, Any], today: str) -> list[dict[str, Any]]:
    area_id = str(room.get("area_id") or "")
    if not area_id:
        return []
    out: list[dict[str, Any]] = []
    for neighbor in room.get("neighbors") or []:
        other_id = str(neighbor.get("area_id") or "")
        if not other_id or area_id >= other_id:
            continue
        other_temp = neighbor.get("temp")
        temp = room.get("temp")
        if not isinstance(temp, (int, float)) or not isinstance(other_temp, (int, float)):
            continue
        difference = float(temp) - float(other_temp)
        if abs(difference) < 1.5:
            continue
        warmer = str(room.get("name") or area_id) if difference > 0 else str(neighbor.get("name") or other_id)
        cooler = str(neighbor.get("name") or other_id) if difference > 0 else str(room.get("name") or area_id)
        pair_id = "-".join(sorted((area_id, other_id)))
        out.append(
            {
                "id": f"fan:{pair_id}",
                "kind": "fan",
                "category": "operation",
                "room_id": area_id,
                "room_name": str(room.get("name") or area_id),
                "title": f"Try a doorway fan from {warmer} toward {cooler}",
                "summary": (
                    f"The mapped door connects rooms that differ by {abs(difference):.1f} °C. "
                    f"A fan in that doorway can mix the air and reduce the temperature difference. "
                    f"It redistributes heat rather than creating it, so no direct energy saving is claimed."
                ),
                "action": {
                    "type": "fan",
                    "from_room": area_id if difference > 0 else other_id,
                    "to_room": other_id if difference > 0 else area_id,
                    "direction": "warmer_to_cooler",
                },
                "forecast": {
                    "period": "year",
                    "energy": {"low": 0.0, "base": 0.0, "high": 0.0, "unit": "kWh"},
                    "confidence": "low",
                    "assumptions": [
                        f"Uses current readings: {float(temp):.1f} °C and {float(other_temp):.1f} °C.",
                        "A doorway fan shifts heat; it can raise heating use in the cooler room if that room is also heated.",
                        "No fan flow or comfort model is available.",
                    ],
                    "notes": "Comfort trial only. No energy saving is claimed.",
                },
                "evidence": [
                    f"Mapped interior door between {room.get('name') or area_id} and {neighbor.get('name') or other_id}",
                    f"Temperature difference {abs(difference):.1f} °C",
                ],
                "policy": {
                    "type": "fan",
                    "bounds": {"min_difference_k": 1.5, "direction": "warmer_to_cooler"},
                },
                "target_label": f"{warmer} to {cooler}",
            }
        )
    return out


def _draft_forecasts(room: dict[str, Any], today: str) -> list[dict[str, Any]]:
    area_id = str(room.get("area_id") or "")
    name = str(room.get("name") or area_id)
    out: list[dict[str, Any]] = []
    for index, evidence in enumerate(room.get("draft_evidence") or []):
        if not isinstance(evidence, dict):
            continue
        location = str(evidence.get("location") or "an exterior opening")
        confidence = str(evidence.get("confidence") or "low")
        saving = evidence.get("saving_kwh")
        base = float(saving) if isinstance(saving, (int, float)) else 0.0
        out.append(
            {
                "id": f"draft:{area_id}:{evidence.get('edge_id') or index}",
                "kind": "draft",
                "category": "envelope",
                "room_id": area_id,
                "room_name": name,
                "title": f"Investigate a possible draught at {location}",
                "summary": (
                    f"Evidence suggests air may be leaking at {location}, but this is not a diagnosis. "
                    f"Check the seal before paying for a repair. "
                    + (
                        f"If confirmed, the current model estimates about {base:.0f} kWh/year of heat loss avoided."
                        if base > 0
                        else "The model cannot size the saving until a leakage measurement is available."
                    )
                ),
                "action": {"type": "draft", "location": location, "edge_id": evidence.get("edge_id")},
                "forecast": {
                    "period": "year",
                    "energy": _range(base, 0.3, 1.8) if base > 0 else {"low": 0.0, "base": 0.0, "high": 0.0, "unit": "kWh"},
                    "confidence": confidence,
                    "assumptions": [
                        "A suspected draught is an investigation lead, not a diagnosis.",
                        "A blower-door test or local inspection is needed to confirm leakage.",
                    ],
                    "notes": "No savings are claimed without leak evidence.",
                },
                "evidence": list(evidence.get("reasons") or []) or ["Airflow model flagged a possible leakage path"],
                "policy": None,
                "target_label": location,
            }
        )
    return out
