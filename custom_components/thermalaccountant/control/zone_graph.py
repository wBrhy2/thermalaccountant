"""Zone graph: interior boundaries between rooms and virtual zones.

Part of the multizone thermal model (Settings -> room -> Interior boundaries):
each room can declare boundaries toward other rooms or toward virtual zones
(hallways: storage-only areas with no sensors and no devices). A boundary is
either a passive ``opening`` (a doorless connection, always exchanging) or a
``door`` with a binary sensor that says whether it stands open.

Conductance lives in W/K and stays nominal here: the learned adjustment
channels arrive with model complexity level 4 (M3), and the RHC rollout consumes
the trajectories (M4). This module is the substrate: the edge set with mirror
fallback, door state tracking and virtual zone temperature estimates. A
boundary declared on one side is applied to both sides; the other side does not
declare it back (saving one that would duplicate a mirror is rejected in
websocket_api).

The class is deliberately HA-free (callers pass state getters and dicts) so the
coordinator can hand it live data and tests can feed it fixtures.
"""

from __future__ import annotations

import logging
import math
import time
from collections.abc import Callable
from dataclasses import dataclass, field
from typing import Any

from ..const import (
    INTERIOR_CLOSED_FACTOR_DEFAULT,
    INTERIOR_DOOR_DEFAULT_STATE,
    INTERIOR_G_DOOR_WK_DEFAULT,
    INTERIOR_G_OPENING_WK_DEFAULT,
    INTERIOR_G_WK_MAX,
    MAX_SENSOR_STALENESS,
    ZONE_C_WH_PER_K_DEFAULT,
)

_LOGGER = logging.getLogger(__name__)

KIND_OPENING = "opening"
KIND_DOOR = "door"
STATE_OPEN = "open"
STATE_CLOSED = "closed"
STATE_UNKNOWN = "unknown"

# The two-zone exchange model moves air proportional to sqrt(|ΔT|): an opening
# (and an open door) exchanges heat ~ΔT^1.5. Opaque walls and closed door leaks
# stay linear. ΔT_ref normalizes the power-law regressor so a g_e means the same
# numeric range in either law.
INT_DT_REF_K = 5.0


@dataclass
class Boundary:
    """One declared interior boundary, seen from its declaring side."""

    edge_id: str  # "<declaring_area>:<local id>"
    source_area_id: str
    target_id: str  # room area_id or virtual zone id
    target_is_zone: bool
    kind: str = KIND_OPENING
    sensor_entity: str = ""
    g_nominal_wk: float = 0.0
    closed_factor: float = INTERIOR_CLOSED_FACTOR_DEFAULT
    flow: str = "auto"  # auto | linear | power_law
    default_state: str = INTERIOR_DOOR_DEFAULT_STATE  # doors without a readable sensor
    state: str = STATE_OPEN  # current door state; openings always open
    _state_set_at: float = field(default=0.0, repr=False)

    def __post_init__(self) -> None:
        if not self.g_nominal_wk:
            self.g_nominal_wk = (
                INTERIOR_G_DOOR_WK_DEFAULT if self.kind == KIND_DOOR else INTERIOR_G_OPENING_WK_DEFAULT
            )
        self.g_nominal_wk = min(max(float(self.g_nominal_wk), 0.0), INTERIOR_G_WK_MAX)
        if self.kind == KIND_OPENING:
            self.state = STATE_OPEN

    def other(self, node: str) -> str:
        """The side of this edge opposite the viewing node."""
        return self.target_id if node == self.source_area_id else self.source_area_id

    @property
    def other_side(self) -> str:
        """The target as seen from the declaring side."""
        return self.target_id

    def current_g_wk(self) -> float:
        if self.kind == KIND_DOOR and self.state == STATE_CLOSED:
            return self.g_nominal_wk * self.closed_factor
        return self.g_nominal_wk

    def flow_law(self) -> str:
        if self.flow != "auto":
            return self.flow
        return "power_law" if (self.kind == KIND_OPENING or self.state == STATE_OPEN) else "linear"

    def exchange_w(self, t_source: float, t_other: float) -> float:
        """Heat flow W from source to other across this boundary (signed, can be negative)."""
        delta = t_source - t_other
        g = self.current_g_wk()
        if self.flow_law() == "power_law":
            return -g * delta * math.sqrt(abs(delta) / INT_DT_REF_K)
        return -g * delta


@dataclass
class ZoneNode:
    """A stored virtual zone (hallway): no sensors, no devices, never controlled."""

    zone_id: str
    name: str
    c_wh_per_k: float = ZONE_C_WH_PER_K_DEFAULT
    alpha_out_wk: float = 0.0  # exterior wall loss, optional (plan O2)
    temp: float | None = None
    _last_update: float = field(default=0.0, repr=False)


class ZoneGraph:
    """Adjacency over rooms + virtual zones, door states and zone temp estimates."""

    def __init__(self) -> None:
        self._edges: dict[str, Boundary] = {}
        self._by_node: dict[str, list[str]] = {}  # node id -> edge ids touching it
        self._zones: dict[str, ZoneNode] = {}
        self._room_temps: dict[str, float] = {}  # last known resolved temps
        self._unavailable_since: dict[str, float] = {}  # door sensor eid -> dropout start

    # ------------------------------------------------------------- structure

    def rebuild(
        self,
        rooms: dict[str, dict[str, Any]],
        zones: dict[str, dict[str, Any]],
        room_temps: dict[str, float | None],
    ) -> None:
        """Rebuild the edge set from room declarations with mirror fallback.

        Every declaration adds one edge touching both sides; a room that declares
        nothing toward a neighbor automatically gets that neighbor's edge mirrored
        into its adjacency (same physical edge, edited only from the declaring
        side). Zone dicts are storage rows; live temp estimates survive rebuilds.
        """
        old_zone_temps = {zid: z.temp for zid, z in self._zones.items()}
        self._edges = {}
        self._by_node = {}
        declared_targets: set[tuple[str, str]] = set()
        for area_id, room in rooms.items():
            for raw in room.get("interior_boundaries") or []:
                if not isinstance(raw, dict):
                    continue
                target = str(raw.get("neighbor_zone_id") or raw.get("neighbor_area_id") or "")
                if not target:
                    continue
                is_zone = bool(raw.get("neighbor_zone_id"))
                declared_targets.add((area_id, target))
                edge = Boundary(
                    edge_id=f"{area_id}:{raw.get('id') or target}",
                    source_area_id=area_id,
                    target_id=target,
                    target_is_zone=is_zone,
                    kind=str(raw.get("kind") or KIND_OPENING),
                    sensor_entity=str(raw.get("sensor_entity") or ""),
                    g_nominal_wk=float(raw.get("g_nominal_wk") or 0.0),
                    closed_factor=float(raw.get("closed_factor") or INTERIOR_CLOSED_FACTOR_DEFAULT),
                    flow=str(raw.get("flow") or "auto"),
                    default_state=str(raw.get("default_state") or INTERIOR_DOOR_DEFAULT_STATE),
                )
                self._edges[edge.edge_id] = edge
                self._link(area_id, edge.edge_id)
                self._link(edge.other_side, edge.edge_id)
        # Two declarations for one physical edge would double its conductance:
        # keep the one whose side has the door sensor, drop the duplicate.
        seen_pairs: dict[frozenset, str] = {}
        for eid, edge in list(self._edges.items()):
            pair = frozenset({edge.source_area_id, edge.target_id})
            if pair not in seen_pairs:
                seen_pairs[pair] = eid
                continue
            kept = seen_pairs[pair]
            drop = eid if _has_sensor(self._edges, eid) < _has_sensor(self._edges, kept) else kept
            if drop == kept:
                seen_pairs[pair] = eid
            _LOGGER.info("Duplicate interior boundary between %s: dropping %s", "+".join(sorted(pair)), drop)
            self._edges.pop(drop, None)
            for eids in self._by_node.values():
                if drop in eids:
                    eids.remove(drop)
        zones_now: dict[str, ZoneNode] = {}
        for zid, raw in zones.items():
            node = ZoneNode(
                zone_id=zid,
                name=str(raw.get("name") or zid),
                c_wh_per_k=float(raw.get("c_wh_per_k") or ZONE_C_WH_PER_K_DEFAULT),
                alpha_out_wk=float(raw.get("alpha_out_wk") or 0.0),
                temp=old_zone_temps.get(zid),
            )
            zones_now[zid] = node
            if zid not in self._by_node:
                self._by_node[zid] = []
        self._zones = zones_now
        self._room_temps = {a: t for a, t in room_temps.items() if isinstance(t, (int, float))}
        # Zones with no edge at all are inert; warn once per rebuild.
        for zid in self._zones:
            if not self._by_node.get(zid):
                _LOGGER.debug("Virtual zone %s has no interior boundaries and no effect", zid)

    def _link(self, node: str, eid: str) -> None:
        self._by_node.setdefault(node, [])
        if eid not in self._by_node[node]:
            self._by_node[node].append(eid)

    # ------------------------------------------------------------ door state

    def update_door_states(self, get_state: Callable[[str], Any], now: float | None = None) -> None:
        """Refresh every door edge's state from its binary sensor.

        Same dropout doctrine as the window pause: a sensor that briefly
        disappeared keeps its last state; after MAX_SENSOR_STALENESS of
        continuous dropout (or with nothing known yet) the edge falls back to
        its declared default state.
        """
        now = now if now is not None else time.time()
        for edge in self._edges.values():
            if edge.kind != KIND_DOOR:
                continue
            eid = edge.sensor_entity
            if not eid:
                edge.state = edge.default_state
                continue
            state = get_state(eid)
            raw = getattr(state, "state", state)
            if raw in ("on", "open", True, 1, "true"):
                edge.state = STATE_OPEN
                self._unavailable_since.pop(eid, None)
            elif raw in ("off", "closed", False, 0, "false"):
                edge.state = STATE_CLOSED
                self._unavailable_since.pop(eid, None)
            else:  # unavailable / unknown / None
                since = self._unavailable_since.setdefault(eid, now)
                if now - since > MAX_SENSOR_STALENESS:
                    edge.state = edge.default_state
                # else: keep last known state (edge.state), unresolved for now

    # ------------------------------------------------------- zone estimation

    def update_temps(
        self,
        room_temps: dict[str, float | None],
        outdoor_temp: float | None,
        now: float | None = None,
    ) -> None:
        """Integrate virtual zone temperatures toward their neighbor blend.

        Quasi-steady for M2: the zone has no source of its own, so it drifts
        toward the conductance-weighted mean of its neighbors (outdoor counts
        through alpha_out_wk), with a lag set by its capacitance. Room nodes are
        anchored by their sensors and never estimated here.
        """
        now = now if now is not None else time.time()
        self._room_temps = {a: t for a, t in room_temps.items() if isinstance(t, (int, float))}
        for zone in self._zones.values():
            weighted: list[tuple[float, float]] = []  # (g, temp)
            for eid in self._by_node.get(zone.zone_id, []):
                edge = self._edges.get(eid)
                if edge is None:
                    continue
                other = edge.other(zone.zone_id)
                temp = self._zone_temps_for(other)
                g = edge.current_g_wk()
                if temp is not None and g > 0:
                    weighted.append((g, temp))
            if zone.alpha_out_wk > 0 and outdoor_temp is not None:
                weighted.append((zone.alpha_out_wk, outdoor_temp))
            if not weighted:
                continue
            total_g = sum(g for g, _t in weighted)
            blend = sum(g * t for g, t in weighted) / total_g
            dt = max(0.0, now - zone._last_update) if zone._last_update else 0.0
            zone._last_update = now
            if zone.temp is None:
                zone.temp = blend
                continue
            tau_s = zone.c_wh_per_k * 3600.0 / total_g  # Wh/K -> J/K over W/K
            alpha = 1.0 - math.exp(-dt / tau_s) if dt > 0 else 0.0
            zone.temp = zone.temp + alpha * (blend - zone.temp)

    def _zone_temps_for(self, node: str) -> float | None:
        if node in self._zones:
            return self._zones[node].temp
        return self._room_temps.get(node)

    # ---------------------------------------------------------------- getters

    def boundaries(self, area_id: str) -> list[Boundary]:
        """Edges touching a node, seen from it (mirrored included)."""
        out: list[Boundary] = []
        for eid in self._by_node.get(area_id, []):
            edge = self._edges.get(eid)
            if edge is not None:
                out.append(edge)
        return out

    def neighbor_temps(self, area_id: str) -> dict[str, float | None]:
        """edge_id -> neighbor temperature (room sensor view or zone estimate)."""
        return {edge.edge_id: self._zone_temps_for(edge.other(area_id)) for edge in self.boundaries(area_id)}

    def zones(self) -> dict[str, ZoneNode]:
        return self._zones

    def edges(self) -> dict[str, Boundary]:
        return dict(self._edges)

    def would_mirror(self, source_area_id: str, target_id: str) -> str | None:
        """The edge id when the target already declares the pair (a mirror exists)."""
        for eid in self._by_node.get(source_area_id, []):
            edge = self._edges.get(eid)
            if edge is not None and edge.source_area_id == target_id:
                return eid
        return None

    # ------------------------------------------------------------ diagnostics

    def for_diagnostics(self) -> dict[str, Any]:
        zones: dict[str, Any] = {}
        for zid, zone in self._zones.items():
            zones[zid] = {
                "name": zone.name,
                "temp": round(zone.temp, 2) if zone.temp is not None else None,
                "c_wh_per_k": zone.c_wh_per_k,
                "alpha_out_wk": zone.alpha_out_wk,
                "boundaries": [
                    {
                        "edge_id": edge.edge_id,
                        "other": edge.other(zid),
                        "kind": edge.kind,
                        "state": edge.state,
                        "g_wk": round(edge.current_g_wk(), 1),
                        "flow": edge.flow_law(),
                        "declared_by": edge.source_area_id,
                    }
                    for edge in self.boundaries(zid)
                ],
            }
        rooms: dict[str, Any] = {}
        for area_id in self._by_node:
            if area_id in self._zones or not self.boundaries(area_id):
                continue
            rooms[area_id] = [
                {
                    "edge_id": edge.edge_id,
                    "other": edge.other(area_id),
                    "kind": edge.kind,
                    "state": edge.state,
                    "g_wk": round(edge.current_g_wk(), 1),
                    "flow": edge.flow_law(),
                    "mirrored": edge.source_area_id != area_id,
                    "flux_w": None,
                }
                for edge in self.boundaries(area_id)
            ]
        return {"zones": zones, "rooms": rooms}


def _has_sensor(edges: dict[str, Boundary], eid: str) -> int:
    edge = edges.get(eid)
    return 1 if edge is not None and edge.sensor_entity else 0
