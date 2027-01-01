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
    C_REF_WH_PER_K_DEFAULT,
    INT_DT_REF_K,
    INTERIOR_CLOSED_FACTOR_DEFAULT,
    INTERIOR_DOOR_DEFAULT_STATE,
    INTERIOR_G_DOOR_WK_DEFAULT,
    INTERIOR_G_OPENING_WK_DEFAULT,
    INTERIOR_G_WK_MAX,
    MAX_SENSOR_STALENESS,
    MODE_COOLING,
    MODE_HEATING,
    TRAJECTORY_DAMP_ALPHA,
    ZONE_C_WH_PER_K_DEFAULT,
)
from .house_map import map_boundaries
from .thermal_model import interior_regressor

_LOGGER = logging.getLogger(__name__)

KIND_OPENING = "opening"
KIND_DOOR = "door"
STATE_OPEN = "open"
STATE_CLOSED = "closed"
STATE_UNKNOWN = "unknown"

# The two-zone exchange model moves air proportional to sqrt(|ΔT|): every
# doorway - open or leaking - exchanges heat ~ΔT^1.5, driven by the gap airflow
# rather than panel conduction. Opaque wall links stay linear (explicit flow
# override). INT_DT_REF_K (const) normalizes the power-law regressor so a g_e
# means the same numeric range in either law.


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
        # Gap/airflow exchange dominates both doorway states (open volume flow,
        # closed leak flow), so both follow the two-zone power law. Linear is
        # for conductive links (an opaque wall) and stays available as an
        # explicit override - but note a LINEAR channel against a nearly
        # constant neighbor is collinear with alpha, and the ladder then has to
        # earn its keep hard to keep that channel meaningful.
        return "power_law"

    def channels(self) -> list[tuple[str, float, str]]:
        """Model channels this edge contributes: ``(channel_id, nominal W/K, law)``.

        An opening is one channel, always active. A door contributes two: the
        open state at full nominal (a big vertical opening, power law) and the
        closed leak (g * factor). Only the channel matching the live
        state gets neighbor temps, so the unobserved state trains nothing and
        simply carries its nominal when it returns (plan M4).
        """
        if self.kind != KIND_DOOR:
            return [(self.edge_id, self.g_nominal_wk, self.flow_law())]
        if self.flow == "auto":
            open_law = closed_law = "power_law"  # gap airflow dominates both states
        else:
            open_law = closed_law = self.flow
        return [
            (f"{self.edge_id}:o", self.g_nominal_wk, open_law),
            (f"{self.edge_id}:c", self.g_nominal_wk * self.closed_factor, closed_law),
        ]

    @property
    def active_channel(self) -> str:
        if self.kind != KIND_DOOR:
            return self.edge_id
        return f"{self.edge_id}:{'o' if self.state == STATE_OPEN else 'c'}"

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
        # Learned effective conductance per (node, edge) for diagnostics and
        # the map visualizer; nominal declarations stay in Boundary itself.
        self._diag_gains: dict[tuple[str, str], float] = {}

    # ------------------------------------------------------------- structure

    def rebuild(
        self,
        rooms: dict[str, dict[str, Any]],
        zones: dict[str, dict[str, Any]],
        room_temps: dict[str, float | None],
        house_map: dict[str, Any] | None = None,
    ) -> None:
        """Rebuild the edge set from room declarations with mirror fallback.

        Every declaration adds one edge touching both sides; a room that declares
        nothing toward a neighbor automatically gets that neighbor's edge mirrored
        into its adjacency (same physical edge, edited only from the declaring
        side). Zone dicts are storage rows; live temp estimates survive rebuilds.

        ``house_map`` (control/house_map.py) adds the map's own unbound interior
        edges and vertical links as synthesized boundaries from measured flow
        areas. A pair a room already declares keeps the room declaration - its
        learned conductance wins, and bound map edges carry the same boundary.
        """
        old_zone_temps = {zid: z.temp for zid, z in self._zones.items()}
        self._edges = {}
        self._by_node = {}
        self._diag_gains = {}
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
        # Map-synthesized boundaries join after the room dedup: a pair a room
        # declares keeps the room edge (learned conductance wins), while an
        # opening and a door the map draws between the same pair stay separate
        # channels - map_boundaries already aggregated each group into one.
        if house_map:
            declared_pairs = {frozenset(pair) for pair in declared_targets}
            try:
                synthetics = map_boundaries(house_map)
            except Exception:  # noqa: BLE001 - a broken map must not kill the graph cycle
                _LOGGER.debug("House map boundaries unavailable", exc_info=True)
                synthetics = []
            for raw in synthetics:
                pair = frozenset({raw["source_area_id"], raw["target_area_id"]})
                if pair in declared_pairs:
                    continue
                edge = Boundary(
                    edge_id=str(raw["edge_id"]),
                    source_area_id=str(raw["source_area_id"]),
                    target_id=str(raw["target_area_id"]),
                    target_is_zone=False,
                    kind=str(raw["kind"]),
                    sensor_entity=str(raw.get("sensor_entity") or ""),
                    g_nominal_wk=float(raw.get("g_nominal_wk") or 0.0),
                    default_state=str(raw.get("default_state") or INTERIOR_DOOR_DEFAULT_STATE),
                )
                self._edges[edge.edge_id] = edge
                self._link(edge.source_area_id, edge.edge_id)
                self._link(edge.target_id, edge.edge_id)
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

    def set_diagnostic_gains(self, gains: dict[tuple[str, str], float]) -> None:
        """Set learned effective W/K per (node, edge_id) for diagnostics."""
        self._diag_gains = dict(gains)

    def _diag_g_wk(self, node_id: str, edge: Boundary) -> float:
        return self._diag_gains.get((node_id, edge.edge_id), edge.current_g_wk())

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
                        "g_wk": round(self._diag_g_wk(zid, edge), 1),
                        "flow": edge.flow_law(),
                        "flux_w": self._flux_w(zid, edge),
                        "channels": [
                            {"id": ch, "g_wk": round(g, 1), "law": law, "active": ch == edge.active_channel}
                            for ch, g, law in edge.channels()
                        ],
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
                    "g_wk": round(self._diag_g_wk(area_id, edge), 1),
                    "flow": edge.flow_law(),
                    "channels": [
                        {"id": ch, "g_wk": round(g, 1), "law": law, "active": ch == edge.active_channel}
                        for ch, g, law in edge.channels()
                    ],
                    "mirrored": edge.source_area_id != area_id,
                    "flux_w": self._flux_w(area_id, edge),
                }
                for edge in self.boundaries(area_id)
            ]
        return {"zones": zones, "rooms": rooms}

    def _flux_w(self, node_id: str, edge: Boundary) -> float | None:
        """Heat flow into ``node_id`` across this edge right now (W).

        Positive gains heat from the other side, negative loses it. None while
        either side has no temperature to judge from.
        """
        t_self = self._zone_temps_for(node_id)
        t_other = self._zone_temps_for(edge.other(node_id))
        if t_self is None or t_other is None:
            return None
        g_eff = self._diag_gains.get((node_id, edge.edge_id))
        if g_eff is None:
            return round(edge.exchange_w(t_self, t_other), 1)
        return round(g_eff * interior_regressor(t_other - t_self, edge.flow_law()), 1)


def _has_sensor(edges: dict[str, Boundary], eid: str) -> int:
    edge = edges.get(eid)
    return 1 if edge is not None and edge.sensor_entity else 0


def damp_trajectories(
    prev: dict[str, list[float]], new: dict[str, list[float]], alpha: float = TRAJECTORY_DAMP_ALPHA
) -> dict[str, list[float]]:
    """EMA-blend fresh horizon trajectories against the ones in use.

    Coupled receding-horizon planners fed each other's plans verbatim trade
    oscillations (a room's new plan shifts a neighbor's trajectory, which
    flips the first room's plan back). Blending each node's series toward its
    previous damped version adds the hysteresis the loop needs; series whose
    length changed (plan horizon moved) restart unblended.
    """
    damped: dict[str, list[float]] = {}
    for node, vals in new.items():
        old = prev.get(node)
        if old is not None and len(old) == len(vals):
            damped[node] = [o + alpha * (v - o) for o, v in zip(old, vals, strict=False)]
        else:
            damped[node] = list(vals)
    return damped


def integrate_horizon(
    graph: ZoneGraph,
    room_models: dict[str, dict],
    node_c_ref: dict[str, float],
    blocks: int,
    dt_h: float,
    outdoor: float | None,
) -> dict[str, list[float]]:
    """Integrate the coupled zone temperatures over the plan horizon.

    The hierarchical RHC layer (plan §C): every room runs its last planned
    actions through its serving model's rates (K/h: ``q_heat``/``q_cool`` and
    ``alpha`` from the RC view), every edge couples at its NOMINAL conductance
    (the learned channels belong to the owning room's own rollout, not to the
    disturbance forecast). Hallway nodes are pure states of the graph. Euler
    steps at the plan dt: cheap, and accurate enough for neighbor forecasts.

    Returns node id -> temperature series of ``blocks + 1`` entries, seeded at
    the node's current (or estimated) temperature.
    """
    adjacency: dict[str, list[tuple[str, float, str]]] = {}
    for edge in graph.edges().values():
        g = edge.current_g_wk()
        if g <= 0.0:
            continue
        other = edge.other(edge.source_area_id)
        law = edge.flow_law()
        adjacency.setdefault(edge.source_area_id, []).append((other, g, law))
        adjacency.setdefault(other, []).append((edge.source_area_id, g, law))

    zones = graph.zones()
    nodes = set(room_models) | set(zones) | {n for rows in adjacency.values() for n, _g, _l in rows}
    temps: dict[str, float] = {}
    for node in nodes:
        if node in room_models and isinstance(room_models[node].get("t"), (int, float)):
            temps[node] = float(room_models[node]["t"])
        elif node in zones and zones[node].temp is not None:
            temps[node] = zones[node].temp
        elif outdoor is not None:
            temps[node] = outdoor
        else:
            temps[node] = 20.0

    series: dict[str, list[float]] = {n: [temps[n]] for n in temps}
    for b in range(blocks):
        prev = temps
        nxt: dict[str, float] = {}
        for area, model in room_models.items():
            if area not in prev:
                continue
            actions = model.get("actions") or []
            action = actions[b] if b < len(actions) else None
            drive = 0.0
            if action == MODE_HEATING:
                drive += float(model.get("q_heat", 0.0))
            elif action == MODE_COOLING:
                drive -= float(model.get("q_cool", 0.0))
            t = prev[area]
            if outdoor is not None:
                drive += float(model.get("alpha", 0.0)) * (outdoor - t)
            c_ref = float(node_c_ref.get(area) or C_REF_WH_PER_K_DEFAULT) or C_REF_WH_PER_K_DEFAULT
            for other, g, law in adjacency.get(area, []):
                t_other = prev.get(other)
                if t_other is not None:
                    drive += (g / c_ref) * interior_regressor(t_other - t, law)
            nxt[area] = max(0.0, min(50.0, t + dt_h * drive))
        for zid, zone in zones.items():
            t = prev.get(zid, zone.temp if zone.temp is not None else (outdoor or 20.0))
            c = float(zone.c_wh_per_k or node_c_ref.get(zid) or ZONE_C_WH_PER_K_DEFAULT) or ZONE_C_WH_PER_K_DEFAULT
            drive = 0.0
            if outdoor is not None and zone.alpha_out_wk > 0:
                drive += (zone.alpha_out_wk / c) * (outdoor - t)
            for other, g, law in adjacency.get(zid, []):
                t_other = prev.get(other)
                if t_other is not None:
                    drive += (g / c) * interior_regressor(t_other - t, law)
            nxt[zid] = max(0.0, min(50.0, t + dt_h * drive))
        temps = nxt
        for node, t in temps.items():
            series.setdefault(node, [t]).append(t)
    return series
