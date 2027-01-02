"""Shared data access for manual action helper entities."""

from __future__ import annotations

from typing import Any

from .manager import ManualActionManager, _empty_summary, action_room_ids


def _manager(coordinator: Any) -> ManualActionManager | None:
    manager = getattr(coordinator, "_manual_actions", None)
    return manager if isinstance(manager, ManualActionManager) else None


def room_summary(coordinator: Any, area_id: str) -> dict[str, Any]:
    manager = _manager(coordinator)
    if manager is None:
        return _empty_summary(area_id)
    return manager.summary_for_room(area_id)


def key_summary(coordinator: Any, key: str) -> dict[str, Any]:
    manager = _manager(coordinator)
    if manager is None:
        return _empty_summary()
    return manager.summary_for_key(key)


def fan_pairs(coordinator: Any) -> set[tuple[str, str]]:
    """Mapped and active doorway-fan pairs, tolerant of lightweight test doubles."""
    method = getattr(coordinator, "manual_action_fan_pairs", None)
    pairs: set[tuple[str, str]] = set()
    if callable(method):
        try:
            raw = method()
            if isinstance(raw, set):
                pairs.update(raw)
            else:
                for pair in raw:
                    if isinstance(pair, (list, tuple)) and len(pair) == 2:
                        first, second = sorted((str(pair[0]), str(pair[1])))
                        if first and second and first != second:
                            pairs.add((first, second))
            return pairs
        except Exception:  # noqa: BLE001
            pass
    manager = _manager(coordinator)
    if manager is None:
        return pairs
    store = getattr(getattr(coordinator, "hass", None), "data", {}).get("thermalaccountant", {}).get("store")
    try:
        from ..manual_actions.rules import interior_door_pairs

        if store is not None:
            pairs.update(interior_door_pairs(store.get_map()))
    except Exception:  # noqa: BLE001
        pass
    for key in manager.keys():
        rooms = action_room_ids(key)
        if key.startswith("fan:") and len(rooms) == 2:
            first, second = sorted(rooms)
            pairs.add((first, second))
    return pairs


def summary_attributes(summary: dict[str, Any]) -> dict[str, Any]:
    """Attributes exposed by the state helper entities (the state itself is the sensor value)."""
    return {
        "state": summary.get("state", "idle"),
        "actions": summary.get("actions", []),
        "kind": summary.get("kind", ""),
        "title": summary.get("title", ""),
        "message": summary.get("message", ""),
        "prompt_id": summary.get("prompt_id"),
        "session_id": summary.get("session_id"),
        "action_label": summary.get("action_label", ""),
        "dismiss_label": summary.get("dismiss_label", ""),
        "started_at": summary.get("started_at"),
        "action_key": summary.get("action_key", ""),
        "room_ids": summary.get("room_ids", []),
        "hold_climate": bool(summary.get("hold_climate", False)),
    }
