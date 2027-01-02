"""Live advice for reversible manual actions.

The rules are pure functions of room configuration, live temperatures, the
house map and weather.  They never send notifications or touch state.  A rule
returns one entry per actionable key:

- ``start``: suggest the manual action now;
- ``stop``: the action is active and should be finished now;
- ``hold``: the action is active and no change is needed.
"""

from __future__ import annotations

import math
from typing import Any

from ..control.house_map import (
    connection_groups,
    describe_map,
    edge_cells,
    validate_map,
)

WINDOW_MAX_INDOOR_OFFSET_K = 0.5
WINDOW_EMERGENCY_OFFSET_K = 4.0
WINDOW_MIN_OUTDOOR_C = 5.0
WINDOW_MAX_OUTDOOR_C = 32.0
WINDOW_MAX_WIND_MS = 8.0
WINDOW_HYSTERESIS_K = 1.0
WINDOW_MIN_OPEN_MINUTES = 15.0
WINDOW_MAX_OPEN_MINUTES = 180.0
WINDOW_START_COOLDOWN_S = 3600
WINDOW_CLOSE_RETRY_S = 1800
WINDOW_MAX_ACTIVE_S = (WINDOW_MAX_OPEN_MINUTES + 120.0) * 60.0

FAN_MIN_DIFF_K = 1.5
FAN_STOP_DIFF_K = 0.5
FAN_MAX_ACTIVE_MINUTES = 120.0
FAN_START_COOLDOWN_S = 7200
FAN_CLOSE_RETRY_S = 1800
FAN_MAX_ACTIVE_S = 180.0 * 60.0


def _num(value: Any) -> float | None:
    if isinstance(value, bool):
        return None
    try:
        number = float(value)
    except (TypeError, ValueError):
        return None
    return number if math.isfinite(number) else None


def operable_window_rooms(map_data: Any) -> set[str]:
    """Area ids that own at least one operable exterior window on the map."""
    if not map_data:
        return set()
    try:
        data = validate_map(map_data)
    except Exception:  # noqa: BLE001
        return set()
    rooms: set[str] = set()
    for floor in data["floors"]:
        cells = {
            (int(x), int(y)): str(area["area_id"]) for area in floor.get("areas", []) for x, y in area.get("cells", [])
        }
        for group in connection_groups(floor):
            first = group[0]
            if first.get("kind") != "window" or first.get("operable") is not True:
                continue
            for edge in group:
                first_cell, second_cell = edge_cells((edge["x1"], edge["y1"], edge["x2"], edge["y2"]))
                first_area = cells.get(first_cell)
                second_area = cells.get(second_cell)
                if (first_area is None) == (second_area is None):
                    continue
                if first_area is not None:
                    rooms.add(first_area)
                elif second_area is not None:
                    rooms.add(second_area)
    return rooms


def interior_door_pairs(map_data: Any) -> list[tuple[str, str]]:
    """Sorted room pairs linked by a mapped interior door or opening."""
    if not map_data:
        return []
    try:
        derived = describe_map(map_data)
    except Exception:  # noqa: BLE001
        return []
    pairs: set[tuple[str, str]] = set()
    for floor in derived.get("floors", []):
        for connection in floor.get("connections", []):
            if not any(edge.get("kind") in ("door", "opening") for edge in connection.get("edges", [])):
                continue
            areas = [str(area) for area in connection.get("areas", [])]
            if len(areas) != 2 or areas[0] == areas[1]:
                continue
            first, second = sorted(areas)
            pairs.add((first, second))
    return sorted(pairs)


def _room_name(room: dict[str, Any], area_id: str) -> str:
    return str(room.get("display_name") or room.get("name") or area_id)


def _room_temp(room: dict[str, Any]) -> float | None:
    return _num(room.get("current_temp"))


def _window_entry(
    *,
    key: str,
    room_id: str,
    room_name: str,
    state: str,
    title: str = "",
    message: str = "",
    action_label: str = "",
    reason: str = "",
    details: dict[str, Any] | None = None,
) -> dict[str, Any]:
    return {
        "key": key,
        "kind": "window",
        "room_id": room_id,
        "room_name": room_name,
        "state": state,
        "hold_climate": True,
        "title": title,
        "message": message,
        "action_label": action_label,
        "dismiss_label": "Dismiss",
        "reason": reason,
        "start_cooldown_s": WINDOW_START_COOLDOWN_S,
        "close_retry_s": WINDOW_CLOSE_RETRY_S,
        "max_active_s": WINDOW_MAX_ACTIVE_S,
        "details": details or {},
    }


def _window_stop_reason(
    *,
    temp: float | None,
    outdoor: float | None,
    wind: float | None,
    precipitating: bool,
    comfort_heat: float | None,
    comfort_cool: float,
    elapsed_s: float,
) -> str | None:
    if temp is None:
        return "the room temperature is no longer available"
    if outdoor is None:
        return "the outdoor temperature is no longer available"
    if precipitating:
        return "it is raining"
    if wind is not None and wind > WINDOW_MAX_WIND_MS:
        return "the wind picked up"
    if outdoor < WINDOW_MIN_OUTDOOR_C:
        return "it is too cold outside"
    if outdoor > WINDOW_MAX_OUTDOOR_C:
        return "it is too hot outside"
    min_indoor = max(16.0, comfort_heat if comfort_heat is not None else 16.0)
    if temp < min_indoor:
        return "the room is too cold"
    if temp > comfort_cool + WINDOW_EMERGENCY_OFFSET_K:
        return "the room is too hot"
    if elapsed_s >= WINDOW_MAX_OPEN_MINUTES * 60.0:
        return f"the windows have been open for {int(round(elapsed_s / 60.0))} minutes"
    max_indoor = comfort_cool - WINDOW_MAX_INDOOR_OFFSET_K
    if elapsed_s >= WINDOW_MIN_OPEN_MINUTES * 60.0 and temp <= max_indoor:
        return "the room has reached its cooling target"
    if elapsed_s >= WINDOW_MIN_OPEN_MINUTES * 60.0 and temp - outdoor <= WINDOW_HYSTERESIS_K:
        return "outside is no longer cooler than the room"
    return None


def _window_advice(
    rooms: dict[str, dict[str, Any]],
    map_data: Any,
    *,
    outdoor_temp: Any,
    wind_ms: Any,
    precipitating: bool,
    sessions: dict[str, dict[str, Any]],
    now: float,
) -> list[dict[str, Any]]:
    owned = operable_window_rooms(map_data)
    session_keys = {key for key in sessions if key.startswith("window:")}
    keys = sorted({f"window:{area_id}" for area_id in owned} | session_keys)
    out: list[dict[str, Any]] = []
    outdoor = _num(outdoor_temp)
    wind = _num(wind_ms)
    for key in keys:
        area_id = key.split(":", 1)[1]
        room = rooms.get(area_id)
        session = sessions.get(key)
        if not isinstance(room, dict):
            if session is not None:
                out.append(
                    _window_entry(
                        key=key,
                        room_id=area_id,
                        room_name=area_id,
                        state="stop",
                        title="ThermalAccountant: close windows",
                        message="Close the windows: the room is no longer configured.",
                        action_label="Done, closed",
                        reason="the room is no longer configured",
                    )
                )
            continue
        name = _room_name(room, area_id)
        temp = _room_temp(room)
        comfort_cool = _num(room.get("comfort_cool"))
        comfort_heat = _num(room.get("comfort_heat", room.get("comfort_temp")))
        if comfort_cool is None:
            if session is not None:
                out.append(
                    _window_entry(
                        key=key,
                        room_id=area_id,
                        room_name=name,
                        state="stop",
                        title=f"ThermalAccountant: close {name} windows",
                        message=f"Close the {name} windows: the cooling target is no longer available.",
                        action_label="Done, closed",
                        reason="the cooling target is no longer available",
                    )
                )
            continue
        details = {
            "temp": round(temp, 2) if temp is not None else None,
            "outdoor": round(outdoor, 2) if outdoor is not None else None,
            "target": round(comfort_cool, 2),
        }
        if session is not None:
            started = _num(session.get("started_at")) or now
            elapsed = max(0.0, now - started)
            reason = _window_stop_reason(
                temp=temp,
                outdoor=outdoor,
                wind=wind,
                precipitating=precipitating,
                comfort_heat=comfort_heat,
                comfort_cool=comfort_cool,
                elapsed_s=elapsed,
            )
            if reason is None:
                out.append(
                    _window_entry(
                        key=key,
                        room_id=area_id,
                        room_name=name,
                        state="hold",
                        details=details,
                    )
                )
            else:
                out.append(
                    _window_entry(
                        key=key,
                        room_id=area_id,
                        room_name=name,
                        state="stop",
                        title=f"ThermalAccountant: close {name} windows",
                        message=f"Close the {name} windows: {reason}. Climate control resumes after you close them.",
                        action_label="Done, closed",
                        reason=reason,
                        details=details,
                    )
                )
            continue
        if room.get("window_sensors"):
            continue
        if temp is None or outdoor is None or precipitating:
            continue
        if wind is not None and wind > WINDOW_MAX_WIND_MS:
            continue
        if outdoor < WINDOW_MIN_OUTDOOR_C or outdoor > WINDOW_MAX_OUTDOOR_C:
            continue
        max_indoor = comfort_cool - WINDOW_MAX_INDOOR_OFFSET_K
        if temp <= max_indoor or temp - outdoor <= WINDOW_HYSTERESIS_K:
            continue
        out.append(
            _window_entry(
                key=key,
                room_id=area_id,
                room_name=name,
                state="start",
                title=f"ThermalAccountant: open {name} windows",
                message=(
                    f"{name} is {temp:.1f} °C, above its {comfort_cool:.1f} °C cooling target, "
                    f"and outside is {outdoor:.1f} °C. Open the {name} windows to cool the room "
                    "for free. Climate control pauses in this room while they stay open."
                ),
                action_label="Done, opened",
                details=details,
            )
        )
    return out


def _fan_entry(
    *,
    key: str,
    room_id: str,
    room_name: str,
    state: str,
    title: str = "",
    message: str = "",
    action_label: str = "",
    reason: str = "",
    details: dict[str, Any] | None = None,
) -> dict[str, Any]:
    return {
        "key": key,
        "kind": "fan",
        "room_id": room_id,
        "room_name": room_name,
        "state": state,
        "hold_climate": False,
        "title": title,
        "message": message,
        "action_label": action_label,
        "dismiss_label": "Dismiss",
        "reason": reason,
        "start_cooldown_s": FAN_START_COOLDOWN_S,
        "close_retry_s": FAN_CLOSE_RETRY_S,
        "max_active_s": FAN_MAX_ACTIVE_S,
        "details": details or {},
    }


def _fan_advice(
    rooms: dict[str, dict[str, Any]],
    map_data: Any,
    *,
    sessions: dict[str, dict[str, Any]],
    now: float,
) -> list[dict[str, Any]]:
    pairs = {pair for pair in interior_door_pairs(map_data)}
    active_keys: dict[str, tuple[str, str]] = {}
    for key in sessions:
        if not key.startswith("fan:") or key not in sessions:
            continue
        parts = key.split(":")
        if len(parts) != 3:
            continue
        pair = tuple(sorted((parts[1], parts[2])))
        if len(pair) == 2 and pair[0] != pair[1]:
            active_keys[key] = (pair[0], pair[1])
            pairs.add((pair[0], pair[1]))
    out: list[dict[str, Any]] = []
    for first, second in sorted(pairs):
        key = f"fan:{first}:{second}"
        room_a = rooms.get(first)
        room_b = rooms.get(second)
        if not isinstance(room_a, dict) or not isinstance(room_b, dict):
            session = sessions.get(key)
            if session is not None:
                out.append(
                    _fan_entry(
                        key=key,
                        room_id=key,
                        room_name=key,
                        state="stop",
                        title="ThermalAccountant: turn off the doorway fan",
                        message="Turn off the doorway fan: a room is no longer configured.",
                        action_label="Done, turned off",
                        reason="a room is no longer configured",
                    )
                )
            continue
        name_a = _room_name(room_a, first)
        name_b = _room_name(room_b, second)
        temp_a = _room_temp(room_a)
        temp_b = _room_temp(room_b)
        session = sessions.get(key)
        if temp_a is not None and temp_b is not None:
            warmer_id, cooler_id = (first, second) if temp_a >= temp_b else (second, first)
            warmer = name_a if temp_a >= temp_b else name_b
            cooler = name_b if temp_a >= temp_b else name_a
            difference = abs(temp_a - temp_b)
        else:
            warmer_id, cooler_id = first, second
            warmer, cooler = name_a, name_b
            difference = 0.0
        warmer_temp = temp_a if warmer_id == first else temp_b
        cooler_temp = temp_b if warmer_id == first else temp_a
        details = {
            "from_room": warmer_id,
            "to_room": cooler_id,
            "warmer": warmer,
            "cooler": cooler,
            "difference_k": round(difference, 2) if difference else None,
            "temp_from": round(warmer_temp, 2) if warmer_temp is not None else None,
            "temp_to": round(cooler_temp, 2) if cooler_temp is not None else None,
        }
        room_name = f"{name_a} and {name_b}"
        if session is not None:
            started = _num(session.get("started_at")) or now
            elapsed = max(0.0, now - started)
            reason: str | None = None
            if temp_a is None or temp_b is None:
                reason = "a room temperature is no longer available"
            elif difference < FAN_STOP_DIFF_K:
                reason = "the rooms have evened out"
            elif elapsed >= FAN_MAX_ACTIVE_MINUTES * 60.0:
                reason = f"the fan has run for {int(round(elapsed / 60.0))} minutes"
            if reason is None:
                out.append(
                    _fan_entry(
                        key=key,
                        room_id=key,
                        room_name=room_name,
                        state="hold",
                        details=details,
                    )
                )
            else:
                out.append(
                    _fan_entry(
                        key=key,
                        room_id=key,
                        room_name=room_name,
                        state="stop",
                        title="ThermalAccountant: turn off the doorway fan",
                        message=f"Turn off the fan between {name_a} and {name_b}: {reason}.",
                        action_label="Done, turned off",
                        reason=reason,
                        details=details,
                    )
                )
            continue
        if temp_a is None or temp_b is None or difference < FAN_MIN_DIFF_K:
            continue
        out.append(
            _fan_entry(
                key=key,
                room_id=key,
                room_name=room_name,
                state="start",
                title=f"ThermalAccountant: try a doorway fan from {warmer} toward {cooler}",
                message=(
                    f"{warmer} is {difference:.1f} °C different from {cooler}. Put a fan in the "
                    f"doorway blowing from {warmer} toward {cooler}. Turn it off when the rooms "
                    "even out."
                ),
                action_label="Done, turned on",
                details=details,
            )
        )
    return out


def evaluate_manual_action_advice(
    rooms: dict[str, dict[str, Any]],
    map_data: Any,
    context: dict[str, Any],
    sessions: dict[str, dict[str, Any]],
    now: float,
) -> list[dict[str, Any]]:
    """Return advice for every window and doorway-fan manual action."""
    advice = _window_advice(
        rooms,
        map_data,
        outdoor_temp=context.get("outdoor_temperature"),
        wind_ms=context.get("wind_ms"),
        precipitating=bool(context.get("precipitating")),
        sessions=sessions,
        now=now,
    )
    advice.extend(_fan_advice(rooms, map_data, sessions=sessions, now=now))
    return advice
