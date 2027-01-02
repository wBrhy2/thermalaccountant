"""Build the airflow network from the house map and equipment inputs.

Geometry only.  Live opening states, weather and equipment flows arrive at
simulation time.  Anything the map does not state is left as missing on the
path and reported with a stable reason instead of being replaced by a default
that changes the meaning of a forecast.
"""

from __future__ import annotations

from collections.abc import Iterable
from typing import Any

from ..control.house_map import (
    connection_groups,
    edge_cells,
    link_footprint_dimensions,
    tile_m,
    validate_map,
)
from . import reasons
from .models import (
    AirflowNetwork,
    FanSpec,
    InfiltrationPath,
    MechanicalVentilation,
    OpeningPath,
    ZoneGeometry,
)
from .wind import facade_bearing_deg

WINDOW_KINDS = ("window",)
DOOR_KINDS = ("door",)


def _group_segments(floor: dict[str, Any]) -> dict[str, list[dict[str, Any]]]:
    groups: dict[str, list[dict[str, Any]]] = {}
    for group in connection_groups(floor):
        key = str(group[0].get("connection_id") or group[0]["id"])
        groups.setdefault(key, []).extend(group)
    return groups


def _area_cells(floor: dict[str, Any]) -> dict[tuple[int, int], str]:
    return {(x, y): area["area_id"] for area in floor["areas"] for x, y in area["cells"]}


def _outward_vector(edge: dict[str, Any], cells: dict[tuple[int, int], str]) -> tuple[str, float, float] | None:
    """Return (inside area, dx, dy) from the area side to the outside cell."""
    first, second = edge_cells((edge["x1"], edge["y1"], edge["x2"], edge["y2"]))
    a, b = cells.get(first), cells.get(second)
    if (a is None) == (b is None):
        return None
    if a is not None:
        inside = first
        outside = second
        area_id = a
    else:
        inside = second
        outside = first
        area_id = b
    return area_id, float(outside[0] - inside[0]), float(outside[1] - inside[1])


def _inside_pair(edge: dict[str, Any], cells: dict[tuple[int, int], str]) -> tuple[str, str] | None:
    first, second = edge_cells((edge["x1"], edge["y1"], edge["x2"], edge["y2"]))
    a, b = cells.get(first), cells.get(second)
    if a is None or b is None or a == b:
        return None
    return (a, b) if a < b else (b, a)


def _flow_fields(edge: dict[str, Any]) -> dict[str, Any]:
    return {
        "operable": edge.get("operable"),
        "opening_type": edge.get("opening_type"),
        "opening_side": edge.get("opening_side"),
        "max_open_fraction": edge.get("max_open_fraction"),
        "assumed_open_fraction": edge.get("assumed_open_fraction"),
        "default_state": edge.get("default_state"),
        "shelter_factor": edge.get("shelter_factor"),
        "discharge_coefficient": edge.get("discharge_coefficient"),
        "sensor_entity": str(edge.get("sensor_entity") or ""),
        "boundary_id": str(edge.get("boundary_id") or ""),
    }


def network_from_map(
    map_data: dict[str, Any],
    *,
    infiltration: Iterable[InfiltrationPath] | None = None,
    mechanicals: Iterable[MechanicalVentilation] | None = None,
    fans: Iterable[FanSpec] | None = None,
) -> AirflowNetwork:
    """Build zone geometry and opening paths from a validated house map."""
    data = validate_map(map_data)
    tile = tile_m(data["tile"])
    north_angle = float(data.get("north_angle_deg", 0.0))
    north_calibrated = bool(data.get("north_calibrated", False))

    zones: dict[str, ZoneGeometry] = {}
    floor_by_area: dict[str, dict[str, Any]] = {}
    floor_reasons: list[str] = []
    for floor in data["floors"]:
        elevation = floor.get("elevation_m")
        for area in floor["areas"]:
            floor_area = len(area["cells"]) * tile * tile
            height = float(area["height_m"])
            volume = floor_area * height
            elevation_known = elevation is not None
            z_floor = float(elevation) if elevation_known else None
            z_ref = (z_floor if z_floor is not None else 0.0) + height / 2.0
            zones[area["area_id"]] = ZoneGeometry(
                area_id=area["area_id"],
                name=area.get("name", area["area_id"]),
                floor_id=floor["id"],
                floor_level=int(floor.get("level", 0)),
                floor_area_m2=floor_area,
                height_m=height,
                volume_m3=volume,
                z_floor_m=z_floor,
                z_ref_m=z_ref,
                elevation_known=elevation_known,
            )
            floor_by_area[area["area_id"]] = floor
            if not elevation_known:
                floor_reasons.append(reasons.MISSING_FLOOR_ELEVATION)

    paths: list[OpeningPath] = []
    seen_path_ids: set[str] = set()

    def _unique(base: str) -> str:
        path_id = base
        n = 1
        while path_id in seen_path_ids:
            n += 1
            path_id = f"{base}:{n}"
        seen_path_ids.add(path_id)
        return path_id

    for floor in data["floors"]:
        cells = _area_cells(floor)
        groups = _group_segments(floor)
        for connection_id, group in groups.items():
            usable = [edge for edge in group if edge.get("kind") in ("window", "door", "opening")]
            if not usable:
                continue
            first = usable[0]
            kind = first.get("kind")
            total_segments = len(usable)
            explicit_width = first.get("width_m")
            total_width = float(explicit_width) if explicit_width is not None else tile * total_segments
            height = first.get("height_m")
            fields = _flow_fields(first)

            if kind == "window":
                # Exterior only. Split a bending run by outward facade.
                by_face: dict[Any, list[dict[str, Any]]] = {}
                for edge in usable:
                    outward = _outward_vector(edge, cells)
                    if outward is None:
                        continue
                    area_id, dx, dy = outward
                    bearing = facade_bearing_deg(dx, dy, north_angle) if north_calibrated else None
                    key = (area_id, round(bearing, 6) if bearing is not None else (dx, dy))
                    by_face.setdefault(key, []).append(edge)
                for (area_id, _face), face_edges in by_face.items():
                    first_face = face_edges[0]
                    outward = _outward_vector(first_face, cells)
                    assert outward is not None
                    _, dx, dy = outward
                    bearing = facade_bearing_deg(dx, dy, north_angle) if north_calibrated else None
                    width = (
                        total_width * len(face_edges) / total_segments
                        if explicit_width is not None
                        else tile * len(face_edges)
                    )
                    zone = zones.get(area_id)
                    z_floor = zone.z_floor_m if zone and zone.elevation_known else 0.0
                    sill = first_face.get("sill_m")
                    path = OpeningPath(
                        path_id=_unique(f"ext:{connection_id}:{area_id}:{round(bearing or 0, 1)}"),
                        kind="exterior_window",
                        zone_a=area_id,
                        zone_b=None,
                        width_m=width,
                        height_m=float(height) if height is not None else None,
                        sill_m=float(sill) if sill is not None else None,
                        building_element="window",
                        facade_bearing_deg=bearing,
                        **fields,
                    )
                    path.z_port_low_a = (
                        z_floor + path.sill_m if path.sill_m is not None and path.height_m is not None else None
                    )
                    path.z_port_high_a = (
                        path.z_port_low_a + path.height_m
                        if path.z_port_low_a is not None and path.height_m is not None
                        else None
                    )
                    if height is None or sill is None:
                        path.geometry_available = False
                        path.geometry_reasons.append(reasons.MISSING_OPENING_DIMENSIONS)
                    paths.append(path)
                continue

            if kind == "door":
                # An exterior door can share a run with an interior door only in
                # malformed maps; classify per segment.
                ext_edges = []
                int_edges = []
                for edge in usable:
                    if _outward_vector(edge, cells) is not None:
                        ext_edges.append(edge)
                    else:
                        int_edges.append(edge)
                for edge_set, is_exterior in ((ext_edges, True), (int_edges, False)):
                    if not edge_set:
                        continue
                    first_part = edge_set[0]
                    part_fields = _flow_fields(first_part)
                    width = (
                        total_width * len(edge_set) / total_segments
                        if explicit_width is not None
                        else tile * len(edge_set)
                    )
                    if is_exterior:
                        by_face: dict[Any, list[dict[str, Any]]] = {}
                        for edge in edge_set:
                            outward = _outward_vector(edge, cells)
                            if outward is None:
                                continue
                            area_id, dx, dy = outward
                            bearing = facade_bearing_deg(dx, dy, north_angle) if north_calibrated else None
                            by_face.setdefault(
                                (area_id, round(bearing, 6) if bearing is not None else (dx, dy)), []
                            ).append(edge)
                        for (area_id, _face), face_edges in by_face.items():
                            fe = face_edges[0]
                            outward = _outward_vector(fe, cells)
                            assert outward is not None
                            _, dx, dy = outward
                            bearing = facade_bearing_deg(dx, dy, north_angle) if north_calibrated else None
                            w = (
                                total_width * len(face_edges) / total_segments
                                if explicit_width is not None
                                else tile * len(face_edges)
                            )
                            zone = zones.get(area_id)
                            z_floor = zone.z_floor_m if zone and zone.elevation_known else 0.0
                            path = OpeningPath(
                                path_id=_unique(f"extdoor:{connection_id}:{area_id}:{round(bearing or 0, 1)}"),
                                kind="exterior_door",
                                zone_a=area_id,
                                zone_b=None,
                                width_m=w,
                                height_m=float(height) if height is not None else None,
                                sill_m=0.0,
                                building_element="door",
                                facade_bearing_deg=bearing,
                                **part_fields,
                            )
                            if path.height_m is not None:
                                path.z_port_low_a = z_floor
                                path.z_port_high_a = z_floor + path.height_m
                            else:
                                path.geometry_available = False
                                path.geometry_reasons.append(reasons.MISSING_OPENING_DIMENSIONS)
                            paths.append(path)
                    else:
                        pair = _inside_pair(first_part, cells)
                        if pair is None:
                            continue
                        a, b = pair
                        path = OpeningPath(
                            path_id=_unique(f"intdoor:{connection_id}:{a}:{b}"),
                            kind="interior_door",
                            zone_a=a,
                            zone_b=b,
                            width_m=width,
                            height_m=float(height) if height is not None else None,
                            sill_m=0.0,
                            building_element="door",
                            **part_fields,
                        )
                        if path.height_m is None:
                            path.geometry_available = False
                            path.geometry_reasons.append(reasons.MISSING_OPENING_DIMENSIONS)
                        paths.append(path)
                continue

            # Interior opening, always open.
            pair = _inside_pair(first, cells)
            if pair is None:
                continue
            a, b = pair
            area_height = min(zones[a].height_m, zones[b].height_m)
            opening_height = float(height) if height is not None else area_height
            path = OpeningPath(
                path_id=_unique(f"intopen:{connection_id}:{a}:{b}"),
                kind="interior_opening",
                zone_a=a,
                zone_b=b,
                width_m=total_width,
                height_m=opening_height,
                sill_m=0.0,
                building_element="opening",
                **fields,
            )
            paths.append(path)

    # Vertical links between floors.
    for link in data.get("links", []):
        kind = link.get("kind", "opening")
        from_end = link["from"]
        to_end = link["to"]
        a = from_end["area_id"]
        b = to_end["area_id"]
        if a not in zones or b not in zones:
            continue
        footprint_width, footprint_depth = link_footprint_dimensions(link, tile)
        width = link.get("width_m", footprint_width)
        depth = link.get("depth_m", footprint_depth)
        height = link.get("height_m")
        z_a = zones[a].z_floor_m
        z_b = zones[b].z_floor_m
        path = OpeningPath(
            path_id=_unique(f"link:{link['id']}"),
            kind="vertical_link",
            zone_a=a,
            zone_b=b,
            width_m=float(width) if width is not None else None,
            height_m=float(height) if height is not None else None,
            depth_m=float(depth) if depth is not None else None,
            sill_m=0.0,
            building_element=kind,
            z_link_m=(0.5 * (z_a + z_b)) if z_a is not None and z_b is not None else None,
            **_flow_fields(link),
        )
        if width is None or depth is None:
            path.geometry_available = False
            path.geometry_reasons.append(reasons.MISSING_OPENING_DIMENSIONS)
        if z_a is None or z_b is None or path.z_link_m is None:
            path.geometry_available = False
            path.geometry_reasons.append(reasons.MISSING_FLOOR_ELEVATION)
        paths.append(path)

    return AirflowNetwork(
        zones=zones,
        paths=paths,
        north_calibrated=north_calibrated,
        north_angle_deg=north_angle,
        floor_elevations_known=all(z.elevation_known for z in zones.values()),
        infiltration=list(infiltration or []),
        mechanicals=list(mechanicals or []),
        fans=list(fans or []),
        map_reasons=sorted(set(floor_reasons)),
    )
