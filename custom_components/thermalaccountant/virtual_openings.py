"""Persisted virtual window and door states for openings without sensors.

These are HA-visible, controllable opening states.  TA's own logic reads them
like real openings (window pause, zone graph door exchange) and user
automations can read or drive them through the switch entities.  The state is
stored in TA's settings so it survives restarts.
"""

from __future__ import annotations

from typing import Any

from .control.house_map import map_boundaries

VIRTUAL_OPEN_STATE = "open"
VIRTUAL_CLOSED_STATE = "closed"


def window_key(area_id: str) -> str:
    return f"window:{area_id}"


def door_key(first: str, second: str) -> str:
    a, b = sorted((str(first), str(second)))
    return f"door:{a}:{b}"


def mapped_virtual_door_pairs(map_data: Any) -> list[tuple[str, str]]:
    """Mapped interior door/opening pairs with no physical door sensor on the map."""
    if not map_data:
        return []
    try:
        rows = map_boundaries(map_data)
    except Exception:  # noqa: BLE001
        return []
    pairs: set[tuple[str, str]] = set()
    for row in rows:
        if row.get("kind") not in ("door", "opening"):
            continue
        if row.get("sensor_entity"):
            continue
        first = str(row.get("source_area_id") or "")
        second = str(row.get("target_area_id") or "")
        if not first or not second or first == second:
            continue
        a, b = sorted((first, second))
        pairs.add((a, b))
    return sorted(pairs)


def _f(value: Any, default: float = 0.0) -> float:
    if isinstance(value, bool):
        return default
    try:
        return float(value)
    except (TypeError, ValueError):
        return default


class VirtualOpeningManager:
    """Persisted state for virtual windows and virtual interior doors."""

    def __init__(self) -> None:
        self._openings: dict[str, dict[str, Any]] = {}
        self.dirty = False

    def load_state(self, state: Any) -> None:
        if not isinstance(state, dict):
            return
        openings = state.get("openings")
        if not isinstance(openings, dict):
            return
        self._openings = {}
        for key, raw in openings.items():
            if not isinstance(key, str) or not isinstance(raw, dict):
                continue
            kind = str(raw.get("kind") or ("window" if key.startswith("window:") else "door"))
            state_value = str(raw.get("state") or VIRTUAL_CLOSED_STATE)
            if state_value not in (VIRTUAL_OPEN_STATE, VIRTUAL_CLOSED_STATE):
                state_value = VIRTUAL_CLOSED_STATE
            entry = {
                "kind": kind,
                "state": state_value,
                "source": str(raw.get("source") or ""),
                "updated_at": _f(raw.get("updated_at")),
            }
            room_ids = raw.get("room_ids")
            if isinstance(room_ids, list) and room_ids:
                entry["room_ids"] = [str(room) for room in room_ids]
            self._openings[key] = entry

    def to_dict(self) -> dict[str, Any]:
        return {"version": 1, "openings": self._openings}

    def _set(self, key: str, kind: str, state: str, source: str, now: float, room_ids: list[str]) -> None:
        previous = self._openings.get(key) or {}
        entry = {
            "kind": kind,
            "state": state,
            "source": str(source or ""),
            "updated_at": now,
        }
        if room_ids:
            entry["room_ids"] = sorted(set(room_ids))
        if previous != entry:
            self._openings[key] = entry
            self.dirty = True

    def set_window_open(self, area_id: str, is_open: bool, *, source: str = "", now: float = 0.0) -> None:
        self._set(
            window_key(area_id),
            "window",
            VIRTUAL_OPEN_STATE if is_open else VIRTUAL_CLOSED_STATE,
            source,
            now,
            [area_id],
        )

    def set_door_open(self, first: str, second: str, is_open: bool, *, source: str = "", now: float = 0.0) -> None:
        a, b = sorted((str(first), str(second)))
        self._set(
            door_key(a, b),
            "door",
            VIRTUAL_OPEN_STATE if is_open else VIRTUAL_CLOSED_STATE,
            source,
            now,
            [a, b],
        )

    def window_open(self, area_id: str) -> bool:
        entry = self._openings.get(window_key(area_id))
        return bool(entry and entry.get("state") == VIRTUAL_OPEN_STATE)

    def window_source(self, area_id: str) -> str:
        entry = self._openings.get(window_key(area_id))
        return str(entry.get("source") or "") if entry else ""

    def has_door(self, first: str, second: str) -> bool:
        return door_key(first, second) in self._openings

    def door_open(self, first: str, second: str) -> bool | None:
        entry = self._openings.get(door_key(first, second))
        if entry is None:
            return None
        return bool(entry.get("state") == VIRTUAL_OPEN_STATE)

    def door_state(self, first: str, second: str) -> str | None:
        entry = self._openings.get(door_key(first, second))
        if entry is None:
            return None
        return VIRTUAL_OPEN_STATE if entry.get("state") == VIRTUAL_OPEN_STATE else VIRTUAL_CLOSED_STATE

    def opening(self, key: str) -> dict[str, Any] | None:
        entry = self._openings.get(key)
        return dict(entry) if entry is not None else None

    def remove_room(self, area_id: str) -> list[str]:
        """Remove virtual states for a deleted room; returns removed keys."""
        removed = []
        for key, entry in list(self._openings.items()):
            rooms = entry.get("room_ids") or []
            if area_id in rooms or key == window_key(area_id) or (key.startswith("door:") and f":{area_id}" in key):
                removed.append(key)
                del self._openings[key]
        if removed:
            self.dirty = True
        return removed

    def close_session_window(self, area_id: str, session_id: str, *, now: float = 0.0) -> None:
        """Close a virtual window only when this manual-action session owns it."""
        if not session_id:
            return
        if self.window_open(area_id) and self.window_source(area_id) == f"manual_action:{session_id}":
            self.set_window_open(area_id, False, source="", now=now)

    def ensure_session_window(self, area_id: str, session_id: str, *, now: float = 0.0) -> None:
        """Make sure a restored window session still owns an open virtual window."""
        if not session_id:
            return
        if not self.window_open(area_id):
            self.set_window_open(area_id, True, source=f"manual_action:{session_id}", now=now)
