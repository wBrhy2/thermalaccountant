"""Map-derived names and window facts for efficiency proposals.

Cardinality is presentation, not identity.  It is derived from geometry and a
calibrated north angle.  Labels and stable ids survive a north recalibration.
"""

from __future__ import annotations

from typing import Any

from ..airflow.wind import facade_bearing_deg
from ..control.house_map import (
    DEFAULT_R_VALUES,
    WINDOW_DEFAULT_HEIGHT_M,
    connection_groups,
    edge_cells,
    tile_m,
    validate_map,
    wall_default_r_value,
)

CARDINALS = (
    "north",
    "north-east",
    "east",
    "south-east",
    "south",
    "south-west",
    "west",
    "north-west",
)


def cardinal_name(bearing_deg: float) -> str:
    """Eight-point compass name for a facade bearing in degrees."""
    index = int(((bearing_deg % 360.0) + 22.5) // 45.0) % 8
    return CARDINALS[index]


def _area_cells(floor: dict[str, Any]) -> dict[tuple[int, int], str]:
    cells: dict[tuple[int, int], str] = {}
    for area in floor.get("areas", []):
        for x, y in area.get("cells", []):
            cells[(int(x), int(y))] = str(area["area_id"])
    return cells


def _exterior_segment(
    edge: dict[str, Any], cells: dict[tuple[int, int], str]
) -> tuple[str, int, int] | None:
    first, second = edge_cells((edge["x1"], edge["y1"], edge["x2"], edge["y2"]))
    first_area = cells.get(first)
    second_area = cells.get(second)
    if first_area is not None and second_area is None:
        return first_area, second[0] - first[0], second[1] - first[1]
    if second_area is not None and first_area is None:
        return second_area, first[0] - second[0], first[1] - second[1]
    return None


def _run_display_names(
    *,
    area_id: str,
    room_name: str,
    kind: str,
    label: str,
    bearings: list[float],
    north_calibrated: bool,
) -> tuple[str, str]:
    """Return (cardinal text, display name) for one logical run."""
    if label:
        return ("", label)
    if north_calibrated and bearings:
        names: list[str] = []
        for bearing in bearings:
            name = cardinal_name(bearing)
            if name not in names:
                names.append(name)
        cardinals = " and ".join(names)
        return (cardinals, f"{room_name} {cardinals} {kind}")
    return ("", f"{room_name} {kind}")


def exterior_runs(map_data: Any) -> list[dict[str, Any]]:
    """Exterior runs with derived cardinality, area, R-value and stable id."""
    data = validate_map(map_data)
    tile = tile_m(data["tile"])
    north = float(data.get("north_angle_deg", 0.0))
    north_calibrated = bool(data.get("north_calibrated", False))
    heights = {
        (floor["id"], area["area_id"]): float(area.get("height_m", 2.5))
        for floor in data["floors"]
        for area in floor.get("areas", [])
    }
    room_names = {
        area["area_id"]: str(area.get("name") or area["area_id"])
        for floor in data["floors"]
        for area in floor.get("areas", [])
    }
    runs: list[dict[str, Any]] = []
    for floor in data["floors"]:
        cells = _area_cells(floor)
        for group in connection_groups(floor):
            by_room_face: dict[tuple[str, float], list[tuple[dict[str, Any], list[float]]]] = {}
            order: list[tuple[str, float]] = []
            for edge in group:
                exterior = _exterior_segment(edge, cells)
                if exterior is None:
                    continue
                area_id, dx, dy = exterior
                bearing = facade_bearing_deg(dx, dy, north) if north_calibrated else 0.0
                key = (area_id, round(bearing, 1))
                if key not in by_room_face:
                    by_room_face[key] = []
                    order.append(key)
                by_room_face[key].append((edge, [dx, dy]))
            if not by_room_face:
                continue
            first_edge = group[0]
            kind = str(first_edge.get("kind") or "opening")
            explicit_width = first_edge.get("width_m")
            total_segments = len(group)
            label = str(first_edge.get("label") or "").strip()
            for key in order:
                area_id, rounded_bearing = key
                face_edges = [pair[0] for pair in by_room_face[key]]
                first_face = face_edges[0]
                width = (
                    float(explicit_width) * len(face_edges) / total_segments
                    if explicit_width is not None
                    else tile * len(face_edges)
                )
                height = first_face.get("height_m")
                if height is None:
                    height = min(WINDOW_DEFAULT_HEIGHT_M if kind == "window" else 2.5, heights.get((floor["id"], area_id), 2.5))
                height = float(height)
                if first_face.get("r_value") is not None:
                    r_value = float(first_face["r_value"])
                elif kind == "wall":
                    r_value = wall_default_r_value(data, interior=False)
                else:
                    r_value = float(DEFAULT_R_VALUES.get(kind, 2.0))
                bearings = [rounded_bearing] if north_calibrated else []
                cardinal, display = _run_display_names(
                    area_id=area_id,
                    room_name=room_names.get(area_id, area_id),
                    kind=kind,
                    label=label,
                    bearings=bearings,
                    north_calibrated=north_calibrated,
                )
                face_key = f"{rounded_bearing:.0f}" if north_calibrated else f"{int(by_room_face[key][0][1][0])}x{int(by_room_face[key][0][1][1])}"
                run_id = str(first_edge.get("connection_id") or first_edge.get("id") or "")
                runs.append(
                    {
                        "id": f"{run_id}:{area_id}:{face_key}",
                        "connection_id": run_id,
                        "room_id": area_id,
                        "room_name": room_names.get(area_id, area_id),
                        "kind": kind,
                        "label": label,
                        "cardinal": cardinal,
                        "name": display,
                        "area_m2": round(width * height, 3),
                        "r_value": r_value,
                        "ua_wk": round(width * height / max(r_value, 0.01), 4),
                    }
                )
    return runs


def window_facts(map_data: Any) -> list[dict[str, Any]]:
    """Window runs with each room's mapped exterior UA share attached."""
    runs = exterior_runs(map_data)
    total_ua: dict[str, float] = {}
    for run in runs:
        total_ua[run["room_id"]] = total_ua.get(run["room_id"], 0.0) + float(run["ua_wk"])
    windows: list[dict[str, Any]] = []
    counts: dict[tuple[str, str], int] = {}
    for run in runs:
        if run["kind"] != "window":
            continue
        base = run["name"]
        count = counts.get((run["room_id"], base), 0) + 1
        counts[(run["room_id"], base)] = count
        name = base if count == 1 else f"{base} {count}"
        ua_total = total_ua.get(run["room_id"], 0.0)
        windows.append(
            {
                **run,
                "name": name,
                "ua_share": run["ua_wk"] / ua_total if ua_total > 0 else 0.0,
            }
        )
    return windows
