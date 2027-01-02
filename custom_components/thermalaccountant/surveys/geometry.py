"""Survey elements and measurement plans derived from the house map.

The map is a plan view.  It gives a run's width, height and sill, not an
exterior elevation, so a survey plan is an inside-face schematic.  The obverse
pass is drawn mirrored and asks the user to match the same physical reference.
"""

from __future__ import annotations

import math
from typing import Any

from ..control.house_map import (
    HouseMapError,
    connection_groups,
    edge_cells,
    effective_connection_dimensions,
    tile_m,
    validate_map,
    wall_default_r_value,
)

SURVEY_KINDS = ("wall", "window", "door")
_CARDINALS = ("north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west")


def _cardinal(bearing: float | None) -> str | None:
    if bearing is None:
        return None
    index = int(((bearing % 360) + 22.5) // 45) % 8
    return _CARDINALS[index]


def _group_key(edge: dict[str, Any]) -> str:
    connection_id = edge.get("connection_id")
    return str(connection_id) if connection_id else f"edge:{edge['id']}"


def _owner_and_outward(
    edge: dict[str, Any],
    floor_cells: dict[tuple[int, int], str],
    tile: float,
) -> tuple[str | None, tuple[float, float], bool]:
    """Return the owning area, an outward unit vector and whether the whole border is exterior."""
    first, second = edge_cells((edge["x1"], edge["y1"], edge["x2"], edge["y2"]))
    first_area, second_area = floor_cells.get(first), floor_cells.get(second)
    if first_area is None and second_area is None:
        return None, (0.0, 0.0), False
    if first_area is not None and second_area is not None:
        return None, (0.0, 0.0), False
    owner_cell = first if first_area is not None else second
    owner = first_area or second_area
    cx, cy = owner_cell[0] + 0.5, owner_cell[1] + 0.5
    mx, my = (edge["x1"] + edge["x2"]) / 2.0, (edge["y1"] + edge["y2"]) / 2.0
    dx, dy = mx - cx, my - cy
    length = math.hypot(dx, dy) or 1.0
    return owner, (dx / length, dy / length), True


def _bearing(dx: float, dy: float, north_angle: float) -> float:
    """Compass bearing of an outward map vector, 0 = north, clockwise."""
    screen = math.degrees(math.atan2(dx, -dy))
    return (screen - north_angle) % 360.0


def survey_elements(map_data: Any) -> list[dict[str, Any]]:
    """All exterior wall, window and door runs that can be surveyed."""
    try:
        normalized = validate_map(map_data)
    except HouseMapError:
        return []
    tile = tile_m(normalized["tile"])
    north_angle = float(normalized.get("north_angle_deg") or 0.0)
    north_calibrated = bool(normalized.get("north_calibrated"))
    elements: list[dict[str, Any]] = []

    for floor in normalized["floors"]:
        floor_cells = {(x, y): area["area_id"] for area in floor["areas"] for x, y in area["cells"]}
        areas = {area["area_id"]: area for area in floor["areas"]}
        groups = connection_groups(floor)
        by_key: dict[str, list[dict[str, Any]]] = {}
        for group in groups:
            key = _group_key(group[0])
            by_key.setdefault(key, []).extend(group)
        for key, group in by_key.items():
            kind = str(group[0].get("kind") or "")
            if kind not in SURVEY_KINDS:
                continue
            owners: set[str] = set()
            outward = [0.0, 0.0]
            exterior = True
            for segment in group:
                owner, vector, is_exterior = _owner_and_outward(segment, floor_cells, tile)
                if not is_exterior or owner is None:
                    exterior = False
                    break
                owners.add(owner)
                outward[0] += vector[0]
                outward[1] += vector[1]
            if not exterior or len(owners) != 1:
                continue
            owner = next(iter(owners))
            area = areas.get(owner)
            if area is None:
                continue
            width = round(tile * len(group), 6)
            eff = effective_connection_dimensions(
                group,
                tile,
                float(area.get("height_m", 2.5)),
                default_wall_r_value=wall_default_r_value(normalized, interior=False),
            )
            orientation = _bearing(outward[0], outward[1], north_angle) if north_calibrated else None
            label = str(group[0].get("label") or "").strip()
            kind_label = kind.capitalize()
            cardinal = _cardinal(orientation)
            fallback = f"{area.get('name') or owner} {cardinal + ' ' if cardinal else ''}{kind_label.lower()}"
            elements.append(
                {
                    "id": key,
                    "floor_id": floor["id"],
                    "room_id": owner,
                    "room_name": str(area.get("name") or owner),
                    "name": label or fallback,
                    "kind": kind,
                    "width_m": width,
                    "height_m": round(float(eff["height_m"]), 6),
                    "sill_m": round(float(eff.get("sill_m", 0.0)), 6) if kind == "window" else 0.0,
                    "area_m2": round(width * float(eff["height_m"]), 6),
                    "r_value": round(float(eff["r_value"]), 6),
                    "orientation_deg": round(orientation, 1) if orientation is not None else None,
                    "cardinal": cardinal,
                    "edge_ids": [str(edge["id"]) for edge in group],
                }
            )
    elements.sort(key=lambda row: (row["floor_id"], row["room_name"], row["kind"] != "window", row["name"]))
    return elements


def _label(row: int, col: int, rows: int, cols: int) -> str:
    vertical = {0: "low", 1: "middle", 2: "high"}.get(row if rows == 3 else row, "middle")
    horizontal = {0: "left", 1: "centre", 2: "right"}.get(col, "centre")
    if rows == 2:
        vertical = "lower" if row == 0 else "upper"
    return f"{horizontal} {vertical}"


def plan_points(kind: str, area_m2: float) -> list[dict[str, Any]]:
    """Measurement points in inside-face coordinates (u from left, v from floor)."""
    if kind == "window":
        return [
            {"id": "glass_centre", "u": 0.5, "v": 0.5, "zone": "glass", "label": "Centre glass"},
            {"id": "glass_left", "u": 0.18, "v": 0.5, "zone": "glass", "label": "Left glass edge"},
            {"id": "glass_right", "u": 0.82, "v": 0.5, "zone": "glass", "label": "Right glass edge"},
            {"id": "frame_left", "u": 0.04, "v": 0.5, "zone": "frame", "label": "Left frame"},
            {"id": "frame_right", "u": 0.96, "v": 0.5, "zone": "frame", "label": "Right frame"},
        ]
    cols = 3
    rows = 3 if area_m2 >= 12.0 else 2
    us = (0.2, 0.5, 0.8) if cols == 3 else (0.5,)
    vs = (0.2, 0.5, 0.8) if rows == 3 else (0.3, 0.7)
    points: list[dict[str, Any]] = []
    for row, v in enumerate(vs):
        for col, u in enumerate(us):
            points.append(
                {
                    "id": f"field_{row}_{col}",
                    "u": u,
                    "v": v,
                    "zone": "field",
                    "label": _label(row, col, rows, cols),
                }
            )
    return points


def apply_survey_r(
    map_data: dict[str, Any],
    *,
    element_id: str,
    edge_ids: list[str] | tuple[str, ...],
    r_value: float,
) -> int:
    """Write an accepted R to the element's edges and clear their old preset label."""
    wanted = {str(value) for value in edge_ids}
    changed = 0
    for floor in map_data.get("floors", []):
        for edge in floor.get("edges", []):
            if str(edge.get("id")) in wanted or (
                edge.get("connection_id") and str(edge.get("connection_id")) == element_id
            ):
                edge["r_value"] = round(float(r_value), 3)
                edge["preset"] = "custom"
                changed += 1
    return changed


def survey_plan(element: dict[str, Any]) -> dict[str, Any]:
    points = plan_points(str(element["kind"]), float(element["area_m2"]))
    return {
        "element": element,
        "points": points,
        "reference": (
            "Match the same height above the floor and the same distance from the same corner. "
            "On the outside the left and right swap."
            if element["kind"] != "window"
            else "Match the same pane, frame and corner. On the outside the left and right swap."
        ),
    }
