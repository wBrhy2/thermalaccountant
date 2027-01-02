"""Merge the interactive ThermalAccountant cards into a storage Lovelace config."""

from __future__ import annotations

import copy
from typing import Any

CARD_VIEW_PATH = "thermalaccountant-manual-actions"
CARD_VIEW_TITLE = "ThermalAccountant"
MAP_CARD_TYPE = "custom:thermalaccountant-map-card"
ROOM_CARD_TYPE = "custom:thermalaccountant-room-card"


def merge_dashboard_cards(config: Any, area_ids: list[str]) -> tuple[dict[str, Any], bool]:
    """Return a dashboard config that has a ThermalAccountant view with map and room cards.

    Cards already in that view are kept. The map card and one room card per current
    room are ensured; stale or duplicate ThermalAccountant cards in that view are
    removed. Other views and cards elsewhere are untouched.
    """
    original = copy.deepcopy(config) if isinstance(config, dict) else None
    merged: dict[str, Any] = copy.deepcopy(config) if isinstance(config, dict) else {"views": []}
    views = merged.setdefault("views", [])
    if not isinstance(views, list):
        views = merged["views"] = []
    view = next(
        (item for item in views if isinstance(item, dict) and item.get("path") == CARD_VIEW_PATH),
        None,
    )
    if view is None:
        view = {
            "title": CARD_VIEW_TITLE,
            "path": CARD_VIEW_PATH,
            "icon": "mdi:home-thermometer",
            "cards": [],
        }
        views.append(view)
    cards = view.setdefault("cards", [])
    if not isinstance(cards, list):
        cards = view["cards"] = []

    area_set = set(area_ids)
    kept_other: list[Any] = []
    existing_map: dict[str, Any] | None = None
    existing_rooms: dict[str, dict[str, Any]] = {}
    for card in cards:
        if not isinstance(card, dict):
            kept_other.append(card)
            continue
        card_type = card.get("type")
        if card_type == MAP_CARD_TYPE:
            if existing_map is None:
                existing_map = card
            continue
        if card_type == ROOM_CARD_TYPE:
            area = card.get("area")
            if isinstance(area, str) and area in area_set and area not in existing_rooms:
                existing_rooms[area] = card
            continue
        kept_other.append(card)

    new_cards: list[Any] = [existing_map or {"type": MAP_CARD_TYPE, "title": "House map"}]
    for area_id in area_ids:
        new_cards.append(existing_rooms.get(area_id) or {"type": ROOM_CARD_TYPE, "area": area_id})
    new_cards.extend(kept_other)
    view["cards"] = new_cards
    changed = merged != original
    return merged, changed
