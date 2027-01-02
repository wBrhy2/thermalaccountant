"""Physical house map: floors, drawn areas, connections and placements.

HA-free substrate for the map layer.  A house owns a tile preset (1 ft or
0.5 m), a set of floors, and vertical links between floors.  Each floor owns
areas drawn as grid cells, edges on cell borders, and device/sensor placements.
An area is one thermal node: its ``area_id`` is the Home Assistant area id the
room and zone graph already use.

All stored geometry is metric.  Grid coordinates stay integer cells and the
tile preset gives them physical size.  Heights are metres.  The map stores
measurements for openings and doors (width, height, window sill, and depth on
vertical links) so flow models can use opening areas; absent values fall back
to documented defaults in :func:`effective_edge_dimensions` and
:func:`effective_link_dimensions`.

The map never owns thermal parameters or learned conductances.  Interior edges
may reference a ThermalAccountant boundary id and sensor, keeping those
settings where they already live.
"""

from __future__ import annotations

import copy
import math
import re
from typing import Any

MAP_SCHEMA_VERSION = 1

TILE_1FT = "1ft"
TILE_HALF_M = "0.5m"
TILE_PRESETS: dict[str, float] = {TILE_1FT: 0.3048, TILE_HALF_M: 0.5}
TILE_MODES: dict[str, str] = {TILE_1FT: "imperial", TILE_HALF_M: "metric"}
MODE_TILES: dict[str, str] = {mode: tile for tile, mode in TILE_MODES.items()}

DEFAULT_TILE = TILE_HALF_M
MAX_GRID_COORD = 10_000
MAX_FLOORS = 20
MAX_AREAS_PER_FLOOR = 500
MAX_EDGES_PER_FLOOR = 10_000
MAX_PLACEMENTS_PER_FLOOR = 10_000
MAX_LINKS = 2_000

MIN_HEIGHT_M = 0.1
MAX_HEIGHT_M = 100.0
METRIC_HEIGHT_STEP_M = 0.5
MIN_MEASURE_M = 0.01
MAX_WIDTH_M = 100.0
MAX_HEIGHT_MEASURE_M = 30.0
MAX_SILL_M = 30.0
MAX_DEPTH_M = 100.0

EDGE_KINDS = ("opening", "door", "window", "wall")
DOOR_PANEL_LAYOUTS = ("single", "side_by_side", "2x2_stacked")
LINK_KINDS = ("opening",)
PLACEMENT_KINDS = ("entity", "object")
OPENING_TYPES = (
    "casement",
    "awning",
    "hopper",
    "slider",
    "tilt_turn",
    "double_hung",
    "door",
    "patio_door",
    "louvre",
    "fixed",
    "unknown",
)
# Seen from inside the room: hinge side for hinged windows, travel direction
# for sliders and hung sashes, and top/bottom for awning/hopper windows.
OPENING_SIDES = ("left", "right", "up", "down")

DOOR_DEFAULT_HEIGHT_M = 2.03
WINDOW_DEFAULT_HEIGHT_M = 1.2
WINDOW_DEFAULT_SILL_M = 0.9
MIN_R_VALUE = 0.01
MAX_R_VALUE = 1000.0
DEFAULT_R_VALUES = {
    "wall": 2.0,
    "window": 0.35,
    "door": 0.7,
    "opening": 2.0,
}
WALL_SCOPES = ("interior", "exterior")
DEFAULT_WALL_DEFAULTS = {
    "interior": {"preset": "custom", "r_value": 2.0, "hollow": False},
    "exterior": {"preset": "custom", "r_value": 2.0},
}

# Nominal conductance of an unbound map opening/door per square metre of flow
# area. A doorway (~1.9 m2) lands near the room-boundary defaults in const
# (60 W/K opening, 80 W/K door). Learned room boundaries keep their own
# conductance; these only seed edges the map declares on its own. Windows are
# exterior elements and never become interior boundaries.
MAP_OPENING_G_WK_PER_M2 = 35.0
MAP_DOOR_G_WK_PER_M2 = 45.0

DEFAULT_AREA_COLOR = "#4c8dff"
ENTITY_ID_RE = re.compile(r"^[a-z_]+\.[a-z0-9_]+$")
COLOR_RE = re.compile(r"^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$")

_EPS = 1e-9


class HouseMapError(ValueError):
    """A house map payload failed validation."""


class RevisionConflict(HouseMapError):
    """A map save arrived against a stale revision."""

    def __init__(self, current_revision: int) -> None:
        super().__init__(f"map revision conflict (current {current_revision})")
        self.current_revision = current_revision


def empty_map(tile: str = DEFAULT_TILE) -> dict[str, Any]:
    """Return a new empty house map."""
    if tile not in TILE_PRESETS:
        raise HouseMapError(f"unknown tile preset '{tile}'")
    return {
        "schema": MAP_SCHEMA_VERSION,
        "revision": 0,
        "tile": tile,
        "north_angle_deg": 0.0,
        "north_calibrated": False,
        "wall_defaults": copy.deepcopy(DEFAULT_WALL_DEFAULTS),
        "floors": [],
        "links": [],
    }


def tile_m(tile: str) -> float:
    """Metres per grid cell for a tile preset."""
    try:
        return TILE_PRESETS[tile]
    except KeyError as err:
        raise HouseMapError(f"unknown tile preset '{tile}'") from err


def unit_mode(tile: str) -> str:
    """'imperial' for the 1 ft tile, 'metric' for the 0.5 m tile."""
    return TILE_MODES[tile]


def ceil_metric_height(height_m: float, step: float = METRIC_HEIGHT_STEP_M) -> float:
    """Round a height up to the next metric step, safely against float noise."""
    steps = math.ceil((height_m - _EPS) / step)
    return round(max(steps, 1) * step, 6)


def _fail(message: str) -> None:
    raise HouseMapError(message)


def _as_str(value: Any, field: str) -> str:
    if not isinstance(value, str):
        _fail(f"{field} must be a string")
    return value.strip()


def _as_int(value: Any, field: str) -> int:
    if isinstance(value, bool) or not isinstance(value, int):
        _fail(f"{field} must be an integer")
    return value


def _as_number(value: Any, field: str) -> float:
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        _fail(f"{field} must be a number")
    number = float(value)
    if not math.isfinite(number):
        _fail(f"{field} must be finite")
    return number


def _as_bool(value: Any, field: str) -> bool:
    if not isinstance(value, bool):
        _fail(f"{field} must be true or false")
    return value


def _optional_fraction(container: dict[str, Any], key: str, field: str) -> None:
    if key not in container or container[key] is None:
        container.pop(key, None)
        return
    value = _as_number(container[key], field)
    if value < 0.0 or value > 1.0:
        _fail(f"{field} out of range")
    container[key] = value


def _optional_flow_fields(obj: dict[str, Any], raw: dict[str, Any], field: str) -> None:
    """Backward-compatible optional airflow metadata on edges and links."""
    if raw.get("operable") is not None:
        obj["operable"] = _as_bool(raw["operable"], f"{field}.operable")
    if raw.get("opening_type") is not None:
        opening_type = _as_str(raw["opening_type"], f"{field}.opening_type")
        if opening_type not in OPENING_TYPES:
            _fail(f"{field}.opening_type must be one of {', '.join(OPENING_TYPES)}")
        obj["opening_type"] = opening_type
    if raw.get("opening_side") is not None:
        opening_side = _as_str(raw["opening_side"], f"{field}.opening_side")
        if opening_side not in OPENING_SIDES:
            _fail(f"{field}.opening_side must be one of {', '.join(OPENING_SIDES)}")
        obj["opening_side"] = opening_side
    for key in ("max_open_fraction", "assumed_open_fraction", "shelter_factor", "discharge_coefficient"):
        if raw.get(key) is not None:
            value = _as_number(raw[key], f"{field}.{key}")
            if value < 0.0 or value > 1.0:
                _fail(f"{field}.{key} out of range")
            obj[key] = value


def _coord(value: Any, field: str) -> int:
    coord = _as_int(value, field)
    if coord < 0 or coord > MAX_GRID_COORD:
        _fail(f"{field} out of range")
    return coord


def _optional_measure(container: dict[str, Any], key: str, minimum: float, maximum: float, field: str) -> None:
    if key not in container or container[key] is None:
        container.pop(key, None)
        return
    value = _as_number(container[key], field)
    if value < minimum or value > maximum:
        _fail(f"{field} out of range")
    container[key] = value


def _optional_str(container: dict[str, Any], key: str, field: str) -> None:
    if key not in container or container[key] is None:
        container.pop(key, None)
        return
    value = _as_str(container[key], field)
    if not value:
        container.pop(key, None)
        return
    container[key] = value


def _validate_wall_defaults(raw: Any) -> dict[str, Any]:
    """Building-wide wall construction defaults, per interior/exterior scope."""
    if raw is None:
        return copy.deepcopy(DEFAULT_WALL_DEFAULTS)
    if not isinstance(raw, dict):
        _fail("wall_defaults must be an object")
    out: dict[str, Any] = {}
    for scope in WALL_SCOPES:
        base = DEFAULT_WALL_DEFAULTS[scope]
        entry_raw = raw.get(scope)
        if entry_raw is None:
            entry_raw = {}
        if not isinstance(entry_raw, dict):
            _fail(f"wall_defaults.{scope} must be an object")
        entry: dict[str, Any] = {}
        preset_raw = entry_raw.get("preset", base.get("preset"))
        if preset_raw is None:
            preset = str(base.get("preset", "custom"))
        else:
            preset = _as_str(preset_raw, f"wall_defaults.{scope}.preset")
        if not preset:
            _fail(f"wall_defaults.{scope}.preset must not be empty")
        entry["preset"] = preset
        r_raw = entry_raw.get("r_value", base["r_value"])
        r_value = _as_number(r_raw, f"wall_defaults.{scope}.r_value")
        if r_value < MIN_R_VALUE or r_value > MAX_R_VALUE:
            _fail(f"wall_defaults.{scope}.r_value out of range")
        entry["r_value"] = r_value
        if scope == "interior":
            entry["hollow"] = _as_bool(
                entry_raw.get("hollow", base.get("hollow", False)),
                "wall_defaults.interior.hollow",
            )
        elif entry_raw.get("hollow") is not None:
            _fail("wall_defaults.exterior.hollow is only valid for interior walls")
        out[scope] = entry
    return out


def wall_default_r_value(map_data: Any, *, interior: bool) -> float:
    """Building default R rating for an interior or exterior wall run."""
    defaults = map_data.get("wall_defaults") if isinstance(map_data, dict) else None
    if not isinstance(defaults, dict):
        return float(DEFAULT_R_VALUES["wall"])
    scope = "interior" if interior else "exterior"
    entry = defaults.get(scope)
    if not isinstance(entry, dict):
        return float(DEFAULT_WALL_DEFAULTS[scope]["r_value"])
    try:
        return float(entry.get("r_value", DEFAULT_WALL_DEFAULTS[scope]["r_value"]))
    except (TypeError, ValueError):
        return float(DEFAULT_WALL_DEFAULTS[scope]["r_value"])


def wall_default_hollow(map_data: Any, *, interior: bool = True) -> bool:
    """Building default hollow flag for an interior wall run."""
    if not interior or not isinstance(map_data, dict):
        return False
    defaults = map_data.get("wall_defaults")
    if not isinstance(defaults, dict):
        return bool(DEFAULT_WALL_DEFAULTS["interior"]["hollow"])
    entry = defaults.get("interior")
    if not isinstance(entry, dict):
        return bool(DEFAULT_WALL_DEFAULTS["interior"]["hollow"])
    return bool(entry.get("hollow", DEFAULT_WALL_DEFAULTS["interior"]["hollow"]))


def _validate_measurements(obj: dict[str, Any], field: str, vertical: bool = False) -> None:
    _optional_measure(obj, "width_m", MIN_MEASURE_M, MAX_WIDTH_M, f"{field}.width_m")
    _optional_measure(obj, "height_m", MIN_MEASURE_M, MAX_HEIGHT_MEASURE_M, f"{field}.height_m")
    if vertical:
        _optional_measure(obj, "depth_m", MIN_MEASURE_M, MAX_DEPTH_M, f"{field}.depth_m")
    else:
        if obj.get("sill_m") is not None:
            if obj.get("kind") != "window":
                _fail(f"{field}.sill_m is only valid on a window")
            _optional_measure(obj, "sill_m", 0.0, MAX_SILL_M, f"{field}.sill_m")
        else:
            obj.pop("sill_m", None)


def _validate_cells(raw: Any, field: str) -> list[list[int]]:
    if not isinstance(raw, list) or not raw:
        _fail(f"{field} must be a non-empty list of cells")
    cells: list[list[int]] = []
    seen: set[tuple[int, int]] = set()
    for index, cell in enumerate(raw):
        if not isinstance(cell, (list, tuple)) or len(cell) != 2:
            _fail(f"{field}[{index}] must be [x, y]")
        x = _coord(cell[0], f"{field}[{index}][0]")
        y = _coord(cell[1], f"{field}[{index}][1]")
        point = (x, y)
        if point in seen:
            _fail(f"{field} contains duplicate cell ({x}, {y})")
        seen.add(point)
        cells.append([x, y])
    cells.sort()
    return cells


def _canonical_edge(x1: int, y1: int, x2: int, y2: int) -> tuple[int, int, int, int]:
    if (x1, y1) > (x2, y2):
        x1, y1, x2, y2 = x2, y2, x1, y1
    return x1, y1, x2, y2


def edge_cells(key: tuple[int, int, int, int]) -> tuple[tuple[int, int], tuple[int, int]]:
    """The two cells on either side of a unit grid border (may be out of bounds)."""
    x1, y1, x2, y2 = key
    if y1 == y2:
        return (x1, y1 - 1), (x1, y1)
    return (x1 - 1, y1), (x1, y1)


def edge_is_interior(edge: dict[str, Any], cell_areas: dict[tuple[int, int], str]) -> bool:
    """True when both sides of an edge belong to drawn areas."""
    first, second = edge_cells((edge["x1"], edge["y1"], edge["x2"], edge["y2"]))
    return cell_areas.get(first) is not None and cell_areas.get(second) is not None


def cell_border_keys(x: int, y: int) -> tuple[tuple[int, int, int, int], ...]:
    """The four unit border segments of a cell, canonicalized."""
    return (
        _canonical_edge(x, y, x + 1, y),
        _canonical_edge(x + 1, y, x + 1, y + 1),
        _canonical_edge(x, y + 1, x + 1, y + 1),
        _canonical_edge(x, y, x, y + 1),
    )


def _validate_edge(
    raw: Any, field: str, cell_areas: dict[tuple[int, int], str]
) -> tuple[dict[str, Any], tuple[int, int, int, int]]:
    if not isinstance(raw, dict):
        _fail(f"{field} must be an object")
    edge_id = _as_str(raw.get("id"), f"{field}.id")
    if not edge_id:
        _fail(f"{field}.id must not be empty")
    x1 = _as_int(raw.get("x1"), f"{field}.x1")
    y1 = _as_int(raw.get("y1"), f"{field}.y1")
    x2 = _as_int(raw.get("x2"), f"{field}.x2")
    y2 = _as_int(raw.get("y2"), f"{field}.y2")
    for coord, name in ((x1, "x1"), (y1, "y1"), (x2, "x2"), (y2, "y2")):
        if coord < -MAX_GRID_COORD or coord > MAX_GRID_COORD + 1:
            _fail(f"{field}.{name} out of range")
    key = _canonical_edge(x1, y1, x2, y2)
    if abs(key[0] - key[2]) + abs(key[1] - key[3]) != 1:
        _fail(f"{field} must be a unit grid border segment")
    kind = _as_str(raw.get("kind"), f"{field}.kind")
    if kind not in EDGE_KINDS:
        _fail(f"{field}.kind must be one of {', '.join(EDGE_KINDS)}")
    first, second = edge_cells(key)
    first_area = cell_areas.get(first)
    second_area = cell_areas.get(second)
    if first_area is None and second_area is None:
        _fail(f"{field} does not touch a drawn area")
    if first_area is not None and first_area == second_area:
        _fail(f"{field} lies inside one area")
    interior_border = first_area is not None and second_area is not None
    edge: dict[str, Any] = {
        "id": edge_id,
        "x1": key[0],
        "y1": key[1],
        "x2": key[2],
        "y2": key[3],
        "kind": kind,
    }
    for key_name in ("label", "sensor_entity", "boundary_id", "connection_id", "preset", "panel_layout"):
        if key_name in raw:
            edge[key_name] = raw[key_name]
        _optional_str(edge, key_name, f"{field}.{key_name}")
    if edge.get("sensor_entity") and not ENTITY_ID_RE.match(edge["sensor_entity"]):
        _fail(f"{field}.sensor_entity is not an entity id")
    if edge.get("panel_layout") and edge["panel_layout"] not in DOOR_PANEL_LAYOUTS:
        _fail(f"{field}.panel_layout must be one of {', '.join(DOOR_PANEL_LAYOUTS)}")
    if raw.get("panel_count") is not None:
        panel_count = _as_int(raw["panel_count"], f"{field}.panel_count")
        if panel_count < 1 or panel_count > 8:
            _fail(f"{field}.panel_count out of range")
        edge["panel_count"] = panel_count
    for key_name in ("width_m", "height_m", "sill_m"):
        if key_name in raw:
            edge[key_name] = raw[key_name]
    if raw.get("r_value") is not None:
        r_value = _as_number(raw["r_value"], f"{field}.r_value")
        if r_value < MIN_R_VALUE or r_value > MAX_R_VALUE:
            _fail(f"{field}.r_value out of range")
        edge["r_value"] = r_value
    if raw.get("hollow") is not None:
        hollow = _as_bool(raw["hollow"], f"{field}.hollow")
        if kind != "wall":
            _fail(f"{field}.hollow is only valid on a wall")
        if not interior_border:
            _fail(f"{field}.hollow is only valid on an interior wall")
        edge["hollow"] = hollow
    if raw.get("default_state") is not None:
        default_state = _as_str(raw["default_state"], f"{field}.default_state")
        if default_state not in ("open", "closed"):
            _fail(f"{field}.default_state must be open or closed")
        edge["default_state"] = default_state
    _optional_flow_fields(edge, raw, field)
    _validate_measurements(edge, field)
    return edge, key


def _edge_pair(edge: dict[str, Any], cell_areas: dict[tuple[int, int], str]) -> tuple[str | None, str | None]:
    first, second = edge_cells((edge["x1"], edge["y1"], edge["x2"], edge["y2"]))
    a, b = cell_areas.get(first), cell_areas.get(second)
    return tuple(sorted((a, b), key=lambda value: value or ""))  # type: ignore[return-value]


def _edge_signature(edge: dict[str, Any], cell_areas: dict[tuple[int, int], str]) -> tuple[Any, ...]:
    return (
        *_edge_pair(edge, cell_areas),
        edge.get("kind"),
        edge.get("label"),
        edge.get("sensor_entity"),
        edge.get("boundary_id"),
        edge.get("width_m"),
        edge.get("height_m"),
        edge.get("sill_m"),
        edge.get("r_value"),
        edge.get("hollow"),
        edge.get("preset"),
        edge.get("panel_count"),
        edge.get("panel_layout"),
        edge.get("default_state"),
        edge.get("operable"),
        edge.get("opening_type"),
        edge.get("opening_side"),
        edge.get("max_open_fraction"),
        edge.get("assumed_open_fraction"),
        edge.get("shelter_factor"),
        edge.get("discharge_coefficient"),
    )


def _assign_connection_ids(edges: list[dict[str, Any]], cell_areas: dict[tuple[int, int], str]) -> None:
    """Give legacy segments a shared connection id, and validate explicit groups."""
    explicit: dict[str, tuple[Any, ...]] = {}
    used: set[str] = set()
    for edge in edges:
        cid = edge.get("connection_id")
        if not cid:
            continue
        sig = _edge_signature(edge, cell_areas)
        if cid in explicit and explicit[cid] != sig:
            _fail(f"connection '{cid}' mixes different edge settings or room pairs")
        explicit[cid] = sig
        used.add(cid)

    ungrouped = [edge for edge in edges if not edge.get("connection_id")]
    point_map: dict[tuple[int, int], list[int]] = {}
    for index, edge in enumerate(ungrouped):
        for point in ((edge["x1"], edge["y1"]), (edge["x2"], edge["y2"])):
            point_map.setdefault(point, []).append(index)
    seen: set[int] = set()
    for start in range(len(ungrouped)):
        if start in seen:
            continue
        first = ungrouped[start]
        sig = _edge_signature(first, cell_areas)
        stack = [start]
        group: list[int] = []
        seen.add(start)
        while stack:
            current = stack.pop()
            group.append(current)
            edge = ungrouped[current]
            for point in ((edge["x1"], edge["y1"]), (edge["x2"], edge["y2"])):
                for other in point_map.get(point, []):
                    if other in seen:
                        continue
                    if _edge_signature(ungrouped[other], cell_areas) != sig:
                        continue
                    seen.add(other)
                    stack.append(other)
        base = f"conn:{min(ungrouped[i]['id'] for i in group)}"
        cid = base
        n = 1
        while cid in used:
            n += 1
            cid = f"{base}:{n}"
        used.add(cid)
        for index in group:
            ungrouped[index]["connection_id"] = cid


def validate_map(data: Any) -> dict[str, Any]:
    """Validate and normalize a house map payload, returning a clean copy."""
    if not isinstance(data, dict):
        _fail("map must be an object")
    schema = data.get("schema", MAP_SCHEMA_VERSION)
    if schema != MAP_SCHEMA_VERSION:
        _fail(f"unsupported map schema {schema}")
    revision = _as_int(data.get("revision", 0), "revision")
    if revision < 0:
        _fail("revision must be non-negative")
    tile = _as_str(data.get("tile", DEFAULT_TILE), "tile")
    if tile not in TILE_PRESETS:
        _fail(f"tile must be one of {', '.join(TILE_PRESETS)}")
    north_angle = _as_number(data.get("north_angle_deg", 0.0), "north_angle_deg")
    north_angle = round(north_angle % 360.0, 6)
    north_calibrated = _as_bool(data.get("north_calibrated", False), "north_calibrated")
    wall_defaults = _validate_wall_defaults(data.get("wall_defaults"))

    raw_floors = data.get("floors", [])
    if not isinstance(raw_floors, list):
        _fail("floors must be a list")
    if len(raw_floors) > MAX_FLOORS:
        _fail("too many floors")

    floors: list[dict[str, Any]] = []
    floor_ids: set[str] = set()
    area_ids: set[str] = set()
    edge_ids: set[str] = set()
    placement_ids: set[str] = set()
    floor_scoped: dict[str, dict[str, Any]] = {}

    for floor_index, raw_floor in enumerate(raw_floors):
        field = f"floors[{floor_index}]"
        if not isinstance(raw_floor, dict):
            _fail(f"{field} must be an object")
        floor_id = _as_str(raw_floor.get("id"), f"{field}.id")
        if not floor_id:
            _fail(f"{field}.id must not be empty")
        if floor_id in floor_ids:
            _fail(f"duplicate floor id '{floor_id}'")
        floor_ids.add(floor_id)
        name = _as_str(raw_floor.get("name", ""), f"{field}.name")
        level = _as_int(raw_floor.get("level", 0), f"{field}.level")
        floor: dict[str, Any] = {"id": floor_id, "name": name, "level": level}
        if raw_floor.get("elevation_m") is not None:
            elevation = _as_number(raw_floor["elevation_m"], f"{field}.elevation_m")
            if elevation < -500.0 or elevation > 1000.0:
                _fail(f"{field}.elevation_m out of range")
            floor["elevation_m"] = elevation
        if raw_floor.get("ha_floor_id") is not None:
            ha_floor_id = _as_str(raw_floor["ha_floor_id"], f"{field}.ha_floor_id")
            if ha_floor_id:
                floor["ha_floor_id"] = ha_floor_id

        raw_areas = raw_floor.get("areas", [])
        if not isinstance(raw_areas, list):
            _fail(f"{field}.areas must be a list")
        if len(raw_areas) > MAX_AREAS_PER_FLOOR:
            _fail(f"{field} has too many areas")
        areas: list[dict[str, Any]] = []
        cell_areas: dict[tuple[int, int], str] = {}
        for area_index, raw_area in enumerate(raw_areas):
            area_field = f"{field}.areas[{area_index}]"
            if not isinstance(raw_area, dict):
                _fail(f"{area_field} must be an object")
            area_id = _as_str(raw_area.get("area_id"), f"{area_field}.area_id")
            if not area_id:
                _fail(f"{area_field}.area_id must not be empty")
            if area_id in area_ids:
                _fail(f"area '{area_id}' appears more than once in the map")
            area_ids.add(area_id)
            area_name = _as_str(raw_area.get("name", area_id), f"{area_field}.name")
            color = _as_str(raw_area.get("color", DEFAULT_AREA_COLOR), f"{area_field}.color")
            if not COLOR_RE.match(color):
                _fail(f"{area_field}.color must be a hex color")
            height = _as_number(raw_area.get("height_m"), f"{area_field}.height_m")
            if height < MIN_HEIGHT_M or height > MAX_HEIGHT_M:
                _fail(f"{area_field}.height_m out of range")
            cells = _validate_cells(raw_area.get("cells"), f"{area_field}.cells")
            for x, y in cells:
                if (x, y) in cell_areas:
                    _fail(f"{area_field} overlaps area '{cell_areas[(x, y)]}' at ({x}, {y})")
                cell_areas[(x, y)] = area_id
            areas.append(
                {
                    "area_id": area_id,
                    "name": area_name,
                    "color": color,
                    "height_m": height,
                    "cells": cells,
                }
            )
        floor["areas"] = areas

        raw_edges = raw_floor.get("edges", [])
        if not isinstance(raw_edges, list):
            _fail(f"{field}.edges must be a list")
        if len(raw_edges) > MAX_EDGES_PER_FLOOR:
            _fail(f"{field} has too many edges")
        edges: list[dict[str, Any]] = []
        edge_geometry: dict[tuple[int, int, int, int], list[str]] = {}
        for edge_index, raw_edge in enumerate(raw_edges):
            edge_field = f"{field}.edges[{edge_index}]"
            edge, key = _validate_edge(raw_edge, edge_field, cell_areas)
            if edge["id"] in edge_ids:
                _fail(f"duplicate edge id '{edge['id']}'")
            edge_ids.add(edge["id"])
            existing = edge_geometry.setdefault(key, [])
            if existing:
                # A wall run may carry one window or door run on the same border.
                compatible = len(existing) == 1 and ((existing[0] == "wall") != (edge["kind"] == "wall"))
                if not compatible:
                    _fail(f"duplicate edge geometry at {edge_field}")
            existing.append(edge["kind"])
            edges.append(edge)
        _assign_connection_ids(edges, cell_areas)
        floor["edges"] = edges

        raw_placements = raw_floor.get("placements", [])
        if not isinstance(raw_placements, list):
            _fail(f"{field}.placements must be a list")
        if len(raw_placements) > MAX_PLACEMENTS_PER_FLOOR:
            _fail(f"{field} has too many placements")
        placements: list[dict[str, Any]] = []
        for placement_index, raw_placement in enumerate(raw_placements):
            placement_field = f"{field}.placements[{placement_index}]"
            if not isinstance(raw_placement, dict):
                _fail(f"{placement_field} must be an object")
            placement_id = _as_str(raw_placement.get("id"), f"{placement_field}.id")
            if not placement_id:
                _fail(f"{placement_field}.id must not be empty")
            if placement_id in placement_ids:
                _fail(f"duplicate placement id '{placement_id}'")
            placement_ids.add(placement_id)
            area_id = _as_str(raw_placement.get("area_id"), f"{placement_field}.area_id")
            if area_id not in {a["area_id"] for a in areas}:
                _fail(f"{placement_field}.area_id '{area_id}' is not on this floor")
            x = _coord(raw_placement.get("x"), f"{placement_field}.x")
            y = _coord(raw_placement.get("y"), f"{placement_field}.y")
            if cell_areas.get((x, y)) != area_id:
                _fail(f"{placement_field} cell ({x}, {y}) is not inside area '{area_id}'")
            kind = _as_str(raw_placement.get("kind", "entity"), f"{placement_field}.kind")
            if kind not in PLACEMENT_KINDS:
                _fail(f"{placement_field}.kind must be one of {', '.join(PLACEMENT_KINDS)}")
            placement: dict[str, Any] = {
                "id": placement_id,
                "area_id": area_id,
                "x": x,
                "y": y,
                "kind": kind,
            }
            if kind == "entity":
                entity_id = _as_str(raw_placement.get("entity_id"), f"{placement_field}.entity_id")
                if not ENTITY_ID_RE.match(entity_id):
                    _fail(f"{placement_field}.entity_id is not an entity id")
                placement["entity_id"] = entity_id
            else:
                label = _as_str(raw_placement.get("label", ""), f"{placement_field}.label")
                if not label:
                    _fail(f"{placement_field}.label must not be empty for an object")
                placement["label"] = label
            if "icon" in raw_placement:
                placement["icon"] = raw_placement["icon"]
            _optional_str(placement, "icon", f"{placement_field}.icon")
            if raw_placement.get("color") is not None:
                color = _as_str(raw_placement["color"], f"{placement_field}.color")
                if not COLOR_RE.match(color):
                    _fail(f"{placement_field}.color must be a hex color")
                placement["color"] = color
            placements.append(placement)
        floor["placements"] = placements
        floors.append(floor)
        floor_scoped[floor_id] = {"areas": {a["area_id"]: a for a in areas}, "cell_areas": cell_areas}

    raw_links = data.get("links", [])
    if not isinstance(raw_links, list):
        _fail("links must be a list")
    if len(raw_links) > MAX_LINKS:
        _fail("too many vertical links")
    links: list[dict[str, Any]] = []
    link_ids: set[str] = set()
    footprint_cells: dict[str, dict[tuple[int, int], str]] = {}
    for link_index, raw_link in enumerate(raw_links):
        field = f"links[{link_index}]"
        if not isinstance(raw_link, dict):
            _fail(f"{field} must be an object")
        link_id = _as_str(raw_link.get("id"), f"{field}.id")
        if not link_id:
            _fail(f"{field}.id must not be empty")
        if link_id in link_ids:
            _fail(f"duplicate link id '{link_id}'")
        link_ids.add(link_id)
        kind = _as_str(raw_link.get("kind", "opening"), f"{field}.kind")
        if kind not in LINK_KINDS:
            _fail(f"{field}.kind must be one of {', '.join(LINK_KINDS)}")
        link: dict[str, Any] = {"id": link_id, "kind": kind}
        raw_ends: dict[str, dict[str, Any]] = {}
        for end in ("from", "to"):
            raw_end = raw_link.get(end)
            if not isinstance(raw_end, dict):
                _fail(f"{field}.{end} must be an object")
            floor_id = _as_str(raw_end.get("floor_id"), f"{field}.{end}.floor_id")
            if floor_id not in floor_scoped:
                _fail(f"{field}.{end}.floor_id '{floor_id}' does not exist")
            area_id = _as_str(raw_end.get("area_id"), f"{field}.{end}.area_id")
            if raw_end.get("cells") is not None:
                cells = _validate_cells(raw_end["cells"], f"{field}.{end}.cells")
            else:
                # Older opening links stored one anchor cell; keep them as a
                # one-cell footprint. Door links are rejected above by kind.
                x = _coord(raw_end.get("x"), f"{field}.{end}.x")
                y = _coord(raw_end.get("y"), f"{field}.{end}.y")
                cells = [[x, y]]
            raw_ends[end] = {"floor_id": floor_id, "area_id": area_id, "cells": cells}
        if raw_ends["from"]["floor_id"] == raw_ends["to"]["floor_id"]:
            _fail(f"{field} must connect two different floors")
        for end, parsed in raw_ends.items():
            floor_id = parsed["floor_id"]
            area_id = parsed["area_id"]
            scoped = floor_scoped[floor_id]
            if area_id not in scoped["areas"]:
                _fail(f"{field}.{end}.area_id '{area_id}' is not on floor '{floor_id}'")
            touches_area = False
            floor_footprints = footprint_cells.setdefault(floor_id, {})
            for x, y in parsed["cells"]:
                owner = scoped["cell_areas"].get((x, y))
                if owner is None:
                    _fail(f"{field}.{end} cell ({x}, {y}) is not inside a drawn area")
                if owner == area_id:
                    touches_area = True
                if (x, y) in floor_footprints:
                    _fail(f"{field}.{end} overlaps vertical link '{floor_footprints[(x, y)]}' at ({x}, {y})")
                floor_footprints[(x, y)] = link_id
            if not touches_area:
                _fail(f"{field}.{end} footprint does not touch area '{area_id}'")
            link[end] = parsed
        for key_name in ("label", "sensor_entity", "boundary_id"):
            if key_name in raw_link:
                link[key_name] = raw_link[key_name]
            _optional_str(link, key_name, f"{field}.{key_name}")
        if link.get("sensor_entity") and not ENTITY_ID_RE.match(link["sensor_entity"]):
            _fail(f"{field}.sensor_entity is not an entity id")
        if raw_link.get("default_state") is not None:
            default_state = _as_str(raw_link["default_state"], f"{field}.default_state")
            if default_state not in ("open", "closed"):
                _fail(f"{field}.default_state must be open or closed")
            link["default_state"] = default_state
        for key_name in ("width_m", "height_m", "depth_m"):
            if key_name in raw_link:
                link[key_name] = raw_link[key_name]
        _optional_flow_fields(link, raw_link, field)
        _validate_measurements(link, field, vertical=True)
        links.append(link)

    return {
        "schema": MAP_SCHEMA_VERSION,
        "revision": revision,
        "tile": tile,
        "north_angle_deg": north_angle,
        "north_calibrated": north_calibrated,
        "wall_defaults": wall_defaults,
        "floors": floors,
        "links": links,
    }


# --------------------------------------------------------------------------- #
# Derived geometry and measurements
# --------------------------------------------------------------------------- #


def effective_edge_dimensions(edge: dict[str, Any], tile: float, area_height_m: float) -> dict[str, float]:
    """Physical dimensions of an in-floor edge for flow/area modelling."""
    return effective_connection_dimensions([edge], tile, area_height_m)


def effective_connection_dimensions(
    edges: list[dict[str, Any]],
    tile: float,
    area_height_m: float,
    default_wall_r_value: float | None = None,
) -> dict[str, float]:
    """Physical dimensions of one logical connection run for modelling."""
    if not edges:
        _fail("connection must have at least one segment")
    edge = edges[0]
    kind = edge.get("kind", "opening")
    width = float(edge.get("width_m", tile * len(edges)))
    if kind in ("opening", "wall"):
        height = float(edge.get("height_m", area_height_m))
    elif kind == "door":
        height = float(edge.get("height_m", min(DOOR_DEFAULT_HEIGHT_M, area_height_m)))
    else:
        height = float(edge.get("height_m", min(WINDOW_DEFAULT_HEIGHT_M, area_height_m)))
    result: dict[str, float] = {
        "width_m": round(width, 6),
        "height_m": round(height, 6),
        "flow_area_m2": round(width * height, 6),
    }
    if kind == "window":
        sill_default = min(WINDOW_DEFAULT_SILL_M, max(0.0, area_height_m - height))
        result["sill_m"] = round(float(edge.get("sill_m", sill_default)), 6)
    r_value = edge.get("r_value")
    if r_value is None:
        r_value = (
            default_wall_r_value
            if kind == "wall" and default_wall_r_value is not None
            else DEFAULT_R_VALUES.get(kind, 2.0)
        )
    result["r_value"] = round(float(r_value), 6)
    return result


def connection_groups(floor: dict[str, Any]) -> list[list[dict[str, Any]]]:
    """Edges grouped into logical click-run connections, preserving order."""
    groups: dict[str, list[dict[str, Any]]] = {}
    for edge in floor.get("edges", []):
        cid = str(edge.get("connection_id") or edge["id"])
        groups.setdefault(cid, []).append(edge)
    return list(groups.values())


def sync_map_room_boundaries(
    map_data: Any, rooms: dict[str, dict[str, Any]]
) -> tuple[dict[str, Any], dict[str, list[dict[str, Any]]]]:
    """Link interior map connections to room boundaries and create missing ones.

    Returns the updated map and a map of area_id -> updated interior_boundaries
    for rooms that changed. Map-owned boundaries use ids prefixed ``map_`` and
    are removed when their map connection disappears.
    """
    normalized = validate_map(map_data)
    tile = tile_m(normalized["tile"])
    result_rooms = {aid: copy.deepcopy(room) for aid, room in rooms.items()}
    changed: set[str] = set()
    active_ids: set[str] = set()
    heights = {
        (floor["id"], area["area_id"]): area["height_m"] for floor in normalized["floors"] for area in floor["areas"]
    }
    for floor in normalized["floors"]:
        cell_areas = {(x, y): area["area_id"] for area in floor["areas"] for x, y in area["cells"]}
        for group in connection_groups(floor):
            first_edge = group[0]
            if first_edge["kind"] not in ("opening", "door"):
                continue
            first, second = edge_cells((first_edge["x1"], first_edge["y1"], first_edge["x2"], first_edge["y2"]))
            a, b = cell_areas.get(first), cell_areas.get(second)
            if a is None or b is None or a == b or a not in result_rooms or b not in result_rooms:
                continue
            found: tuple[str, dict[str, Any]] | None = None
            for owner, other in ((a, b), (b, a)):
                for boundary in result_rooms[owner].get("interior_boundaries") or []:
                    if isinstance(boundary, dict) and boundary.get("neighbor_area_id") == other:
                        found = (owner, boundary)
                        break
                if found:
                    break
            if found is None:
                owner, other = sorted((a, b))[0], sorted((a, b))[1]
                cid = str(first_edge.get("connection_id") or first_edge["id"])
                bid = f"map_{cid}"
                eff = effective_connection_dimensions(
                    group,
                    tile,
                    min(heights[(floor["id"], a)], heights[(floor["id"], b)]),
                )
                boundary = {
                    "id": bid,
                    "neighbor_area_id": other,
                    "kind": first_edge["kind"],
                    "sensor_entity": first_edge.get("sensor_entity", ""),
                    "g_nominal_wk": edge_conductance_wk(first_edge["kind"], eff["flow_area_m2"]),
                    "closed_factor": 0.12,
                    "flow": "auto",
                    "default_state": "closed",
                    "label": first_edge.get("label", ""),
                }
                result_rooms[owner].setdefault("interior_boundaries", []).append(boundary)
                changed.add(owner)
                found = (owner, boundary)
            owner, boundary = found
            bid = str(boundary.get("id") or "")
            if not bid:
                bid = f"map_{first_edge.get('connection_id') or first_edge['id']}"
                boundary["id"] = bid
                changed.add(owner)
            if boundary.get("kind") in ("opening", "door"):
                for segment in group:
                    segment["kind"] = boundary["kind"]
            if not boundary.get("sensor_entity") and first_edge.get("sensor_entity"):
                boundary["sensor_entity"] = first_edge["sensor_entity"]
                changed.add(owner)
            for segment in group:
                segment["boundary_id"] = bid
                if boundary.get("sensor_entity"):
                    segment["sensor_entity"] = boundary["sensor_entity"]
            active_ids.add(bid)
    for owner, room in result_rooms.items():
        boundaries = room.get("interior_boundaries")
        if not boundaries:
            continue
        kept = [
            boundary
            for boundary in boundaries
            if not (
                isinstance(boundary, dict)
                and str(boundary.get("id", "")).startswith("map_")
                and boundary.get("id") not in active_ids
            )
        ]
        if len(kept) != len(boundaries):
            room["interior_boundaries"] = kept
            changed.add(owner)
    return validate_map(normalized), {
        area_id: result_rooms[area_id].get("interior_boundaries", []) for area_id in changed
    }


def effective_link_dimensions(
    link: dict[str, Any],
    tile: float,
    from_height_m: float,
    to_height_m: float,
) -> dict[str, float]:
    """Physical dimensions of an inter-floor link for flow/area modelling."""
    width, depth = link_footprint_dimensions(link, tile)
    width = float(link.get("width_m", width))
    depth = float(link.get("depth_m", depth))
    height = float(link.get("height_m", min(from_height_m, to_height_m)))
    return {
        "width_m": round(width, 6),
        "depth_m": round(depth, 6),
        "height_m": round(height, 6),
        "plan_area_m2": round(width * depth, 6),
        "flow_area_m2": round(width * height, 6),
    }


def link_footprint_dimensions(link: dict[str, Any], tile: float) -> tuple[float, float]:
    """Bounding width and depth of a vertical link footprint, in metres."""
    cells: list[list[int]] = []
    for end_name in ("from", "to"):
        end = link.get(end_name)
        if isinstance(end, dict) and end.get("cells"):
            cells = end["cells"]
            break
    if not cells:
        return tile, tile
    xs = [cell[0] for cell in cells]
    ys = [cell[1] for cell in cells]
    return (max(xs) - min(xs) + 1) * tile, (max(ys) - min(ys) + 1) * tile


def edge_conductance_wk(kind: str, flow_area_m2: float, r_value: float | None = None) -> float:
    """Nominal W/K of an unbound map edge from its flow area.

    Openings and doors exchange air and use a fixed conductance per square
    metre; interior walls conduct through their R rating (U = 1 / R). Windows
    are always exterior and return 0.
    """
    if kind == "wall":
        if not r_value or r_value <= 0:
            return 0.0
        return round(flow_area_m2 / float(r_value), 6)
    coeff = {"opening": MAP_OPENING_G_WK_PER_M2, "door": MAP_DOOR_G_WK_PER_M2}.get(kind)
    if coeff is None:
        return 0.0
    return round(coeff * flow_area_m2, 6)


def map_boundaries(data: Any) -> list[dict[str, Any]]:
    """Unbound interior edges and vertical links as zone-graph declarations.

    Edges carrying a ``boundary_id`` are skipped: they mirror a room boundary
    that keeps its learned conductance. Windows never become interior
    boundaries. Segments between the same pair of areas with the same kind,
    sensor and default state aggregate into one declaration, so a doorway
    drawn over two cells is one opening, not two. Each row is feedable
    straight into ``ZoneGraph.rebuild`` via its ``house_map`` argument.
    """
    normalized = validate_map(data)
    tile = tile_m(normalized["tile"])
    heights: dict[tuple[str, str], float] = {
        (floor["id"], area["area_id"]): area["height_m"] for floor in normalized["floors"] for area in floor["areas"]
    }
    groups: dict[tuple[str, str, str, str, str], dict[str, Any]] = {}

    def _add(
        source: str,
        target: str,
        kind: str,
        sensor: str,
        default_state: str,
        g: float,
        flow: str = "auto",
    ) -> None:
        if g <= 0:
            return
        a, b = sorted((source, target))
        key = (a, b, kind, sensor, default_state)
        row = groups.get(key)
        if row is None:
            groups[key] = {
                "source_area_id": a,
                "target_area_id": b,
                "kind": kind,
                "sensor_entity": sensor,
                "default_state": default_state,
                "flow": flow,
                "g_nominal_wk": round(g, 6),
            }
        else:
            row["g_nominal_wk"] = round(row["g_nominal_wk"] + g, 6)

    interior_wall_r = wall_default_r_value(normalized, interior=True)
    for floor in normalized["floors"]:
        cell_areas = {(x, y): area["area_id"] for area in floor["areas"] for x, y in area["cells"]}
        for group in connection_groups(floor):
            edge = group[0]
            if edge["kind"] == "window" or edge.get("boundary_id"):
                continue
            first, second = edge_cells((edge["x1"], edge["y1"], edge["x2"], edge["y2"]))
            a, b = cell_areas.get(first), cell_areas.get(second)
            if a is None or b is None or a == b:
                continue
            eff = effective_connection_dimensions(
                group,
                tile,
                min(heights[(floor["id"], a)], heights[(floor["id"], b)]),
                default_wall_r_value=interior_wall_r,
            )
            _add(
                a,
                b,
                edge["kind"],
                edge.get("sensor_entity", ""),
                "",
                edge_conductance_wk(edge["kind"], eff["flow_area_m2"], eff["r_value"]),
                flow="linear" if edge["kind"] == "wall" else "auto",
            )

    for link in normalized["links"]:
        if link.get("boundary_id"):
            continue
        from_end, to_end = link["from"], link["to"]
        eff = effective_link_dimensions(
            link,
            tile,
            heights[(from_end["floor_id"], from_end["area_id"])],
            heights[(to_end["floor_id"], to_end["area_id"])],
        )
        _add(
            from_end["area_id"],
            to_end["area_id"],
            link["kind"],
            link.get("sensor_entity", ""),
            link.get("default_state", ""),
            edge_conductance_wk(link["kind"], eff["flow_area_m2"]),
        )

    rows = list(groups.values())
    counters: dict[tuple[str, str, str], int] = {}
    for row in rows:
        base = f"map:{row['source_area_id']}:{row['target_area_id']}:{row['kind']}"
        n = counters.get(base, 0)
        counters[base] = n + 1
        row["edge_id"] = base if n == 0 else f"{base}:{n}"
    return rows


def _floor_lookup(
    data: dict[str, Any],
) -> tuple[dict[str, dict[str, Any]], dict[tuple[str, int, int], str]]:
    areas: dict[str, dict[str, Any]] = {}
    cell_areas: dict[tuple[str, int, int], str] = {}
    for floor in data["floors"]:
        for area in floor["areas"]:
            areas[area["area_id"]] = area
            for x, y in area["cells"]:
                cell_areas[(floor["id"], x, y)] = area["area_id"]
    return areas, cell_areas


def describe_map(data: Any) -> dict[str, Any]:
    """Return derived geometry: areas, volumes, adjacency and exterior runs."""
    normalized = validate_map(data)
    tile = tile_m(normalized["tile"])
    cell_area = tile * tile
    areas_by_id, _ = _floor_lookup(normalized)
    area_by_floor: dict[str, dict[str, dict[str, Any]]] = {}
    floor_cell_areas: dict[str, dict[tuple[int, int], str]] = {}
    for floor in normalized["floors"]:
        area_by_floor[floor["id"]] = {a["area_id"]: a for a in floor["areas"]}
        floor_cell_areas[floor["id"]] = {(x, y): area["area_id"] for area in floor["areas"] for x, y in area["cells"]}

    link_floor_heights = {
        (floor["id"], area["area_id"]): area["height_m"] for floor in normalized["floors"] for area in floor["areas"]
    }

    result_floors: list[dict[str, Any]] = []
    house_area = 0.0
    house_volume = 0.0
    for floor in normalized["floors"]:
        cells = floor_cell_areas[floor["id"]]
        area_stats: dict[str, dict[str, float]] = {
            area["area_id"]: {
                "cell_count": float(len(area["cells"])),
                "floor_area_m2": len(area["cells"]) * cell_area,
                "volume_m3": len(area["cells"]) * cell_area * area["height_m"],
                "perimeter_m": 0.0,
                "exterior_perimeter_m": 0.0,
            }
            for area in floor["areas"]
        }
        pair_lengths: dict[tuple[str, str], float] = {}
        pair_edges: dict[tuple[str, str], list[dict[str, Any]]] = {}
        exterior_edges: dict[str, list[dict[str, Any]]] = {a["area_id"]: [] for a in floor["areas"]}
        border_keys: set[tuple[int, int, int, int]] = set()
        for x, y in cells:
            border_keys.update(cell_border_keys(x, y))
        for key in sorted(border_keys):
            first, second = edge_cells(key)
            first_area = cells.get(first)
            second_area = cells.get(second)
            if first_area is not None and second_area is not None:
                if first_area == second_area:
                    continue
                pair = tuple(sorted((first_area, second_area)))
                area_stats[first_area]["perimeter_m"] += tile
                area_stats[second_area]["perimeter_m"] += tile
                pair_lengths[pair] = pair_lengths.get(pair, 0.0) + tile
                continue
            owner = first_area or second_area
            if owner is None:
                continue
            area_stats[owner]["perimeter_m"] += tile
            area_stats[owner]["exterior_perimeter_m"] += tile

        interior_wall_r = wall_default_r_value(normalized, interior=True)
        exterior_wall_r = wall_default_r_value(normalized, interior=False)
        for group in connection_groups(floor):
            edge = group[0]
            first, second = edge_cells((edge["x1"], edge["y1"], edge["x2"], edge["y2"]))
            first_area = cells.get(first)
            second_area = cells.get(second)
            if first_area is not None and second_area is not None and first_area != second_area:
                pair = tuple(sorted((first_area, second_area)))
                eff = effective_connection_dimensions(
                    group,
                    tile,
                    min(
                        area_by_floor[floor["id"]][first_area]["height_m"],
                        area_by_floor[floor["id"]][second_area]["height_m"],
                    ),
                    default_wall_r_value=interior_wall_r,
                )
                pair_edges.setdefault(pair, []).append(
                    {
                        "id": edge["id"],
                        "connection_id": edge.get("connection_id"),
                        "kind": edge["kind"],
                        "length_m": round(tile * len(group), 6),
                        "geometry": [edge["x1"], edge["y1"], edge["x2"], edge["y2"]],
                        "effective": eff,
                        "g_nominal_wk": edge_conductance_wk(
                            edge["kind"], eff["flow_area_m2"], eff["r_value"]
                        ),
                    }
                )
                continue
            owner = first_area or second_area
            if owner is None or (first_area is not None and second_area is not None):
                continue
            eff = effective_connection_dimensions(
                group,
                tile,
                area_by_floor[floor["id"]][owner]["height_m"],
                default_wall_r_value=exterior_wall_r,
            )
            exterior_edges[owner].append(
                {
                    "id": edge["id"],
                    "connection_id": edge.get("connection_id"),
                    "kind": edge["kind"],
                    "length_m": round(tile * len(group), 6),
                    "geometry": [edge["x1"], edge["y1"], edge["x2"], edge["y2"]],
                    "effective": eff,
                }
            )

        connections = [
            {
                "areas": list(pair),
                "border_length_m": round(length, 6),
                "edges": pair_edges.get(pair, []),
            }
            for pair, length in sorted(pair_lengths.items())
        ]
        floor_area = sum(stat["floor_area_m2"] for stat in area_stats.values())
        floor_volume = sum(stat["volume_m3"] for stat in area_stats.values())
        house_area += floor_area
        house_volume += floor_volume
        result_floors.append(
            {
                "id": floor["id"],
                "name": floor["name"],
                "level": floor["level"],
                "floor_area_m2": floor_area,
                "volume_m3": floor_volume,
                "areas": {
                    area_id: {
                        "floor_area_m2": stats["floor_area_m2"],
                        "volume_m3": stats["volume_m3"],
                        "perimeter_m": stats["perimeter_m"],
                        "exterior_perimeter_m": stats["exterior_perimeter_m"],
                        "exterior_edges": exterior_edges[area_id],
                    }
                    for area_id, stats in area_stats.items()
                },
                "connections": connections,
            }
        )

    links_out: list[dict[str, Any]] = []
    for link in normalized["links"]:
        from_end, to_end = link["from"], link["to"]
        eff = effective_link_dimensions(
            link,
            tile,
            link_floor_heights[(from_end["floor_id"], from_end["area_id"])],
            link_floor_heights[(to_end["floor_id"], to_end["area_id"])],
        )
        links_out.append(
            {
                "id": link["id"],
                "kind": link["kind"],
                "from": from_end,
                "to": to_end,
                "effective": eff,
                "g_nominal_wk": edge_conductance_wk(link["kind"], eff["flow_area_m2"]),
            }
        )

    return {
        "tile": normalized["tile"],
        "tile_m": tile,
        "unit_mode": unit_mode(normalized["tile"]),
        "floor_area_m2": round(house_area, 6),
        "volume_m3": round(house_volume, 6),
        "floors": result_floors,
        "links": links_out,
    }


# --------------------------------------------------------------------------- #
# Save and tile/unit mode conversion
# --------------------------------------------------------------------------- #


def convert_tile_preset(data: dict[str, Any], new_tile: str) -> tuple[dict[str, Any], list[dict[str, Any]]]:
    """Apply a tile preset change; return the new map and changed area heights.

    Cells keep their grid coordinates, so the physical footprint changes with
    the tile preset.  Heights are stored in metres and stay untouched when
    entering imperial mode.  Entering metric mode rounds every area height up
    to the next 0.5 m step, matching the metric-mode grid resolution.
    """
    normalized = validate_map(data)
    if new_tile not in TILE_PRESETS:
        raise HouseMapError(f"unknown tile preset '{new_tile}'")
    result = copy.deepcopy(normalized)
    changed: list[dict[str, Any]] = []
    if new_tile == TILE_HALF_M:
        for floor in result["floors"]:
            for area in floor["areas"]:
                old_height = float(area["height_m"])
                new_height = ceil_metric_height(old_height)
                if abs(new_height - old_height) > _EPS:
                    changed.append(
                        {
                            "floor_id": floor["id"],
                            "area_id": area["area_id"],
                            "old_height_m": old_height,
                            "new_height_m": new_height,
                        }
                    )
                    area["height_m"] = new_height
    result["tile"] = new_tile
    return validate_map(result), changed


def apply_map_save(
    current: dict[str, Any] | None,
    incoming: dict[str, Any],
    expected_revision: int,
) -> tuple[dict[str, Any], list[dict[str, Any]]]:
    """Apply a full map save with optimistic concurrency and mode conversion."""
    current_map = validate_map(current if current is not None else empty_map())
    if expected_revision != current_map["revision"]:
        raise RevisionConflict(current_map["revision"])
    candidate = copy.deepcopy(incoming)
    candidate["revision"] = current_map["revision"]
    candidate["schema"] = MAP_SCHEMA_VERSION
    normalized = validate_map(candidate)
    changed: list[dict[str, Any]] = []
    if normalized["tile"] != current_map["tile"]:
        normalized, changed = convert_tile_preset(normalized, normalized["tile"])
    normalized["revision"] = current_map["revision"] + 1
    return validate_map(normalized), changed


def heat_source_overlay(data: Any, sources: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Place reported heat sources on the shared map without recalculating them."""
    normalized = validate_map(data)
    areas: dict[str, dict[str, Any]] = {}
    for floor in normalized["floors"]:
        for area in floor["areas"]:
            cells = area.get("cells") or []
            if not cells:
                continue
            areas[area["area_id"]] = {
                "floor_id": floor["id"],
                "x": sum(float(cell[0]) for cell in cells) / len(cells),
                "y": sum(float(cell[1]) for cell in cells) / len(cells),
            }
    out: list[dict[str, Any]] = []
    for source in sources:
        if not isinstance(source, dict):
            continue
        area_id = str(source.get("area_id") or "")
        position = areas.get(area_id)
        if position is None:
            continue
        out.append(
            {
                "source_id": source.get("source_id"),
                "name": source.get("name"),
                "category": source.get("category"),
                "model": source.get("model"),
                "area_id": area_id,
                "floor_id": position["floor_id"],
                "x": position["x"],
                "y": position["y"],
                "status": source.get("status"),
                "missing": source.get("missing") or [],
                "zone_gain_w": source.get("zone_gain_w"),
                "fields": source.get("fields") or {},
            }
        )
    return out
