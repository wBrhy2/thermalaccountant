"""Flow-aware coupling for estimated (unmeasured) zone-graph nodes.

The thermal model's interior boundary conductance handles local exchange.  An
open path can additionally carry net through-flow between rooms, driven by
wind, stack pressure, fans or ventilation.  This module runs the existing
airflow pressure/transport step on the house map for the rooms whose
temperatures are known or estimated, converts the resulting port mass flows
into equivalent W/K conductances, and returns them for the zone graph.

Only paths touching an estimated node are returned, so measured-to-measured
channels keep their existing thermal behaviour.  An open airflow path replaces
the edge's nominal (or active door-state) conductance rather than adding to it,
which is represented as a delta on top of the nominal.
"""

from __future__ import annotations

import logging
import math
import time
from dataclasses import dataclass, field
from typing import Any

from ..airflow.engine import simulate
from ..airflow.geometry import network_from_map
from ..airflow.models import (
    CP_AIR_J_KG_K,
    AirflowNetwork,
    InfiltrationPath,
    OpeningState,
    ScenarioConfig,
    WeatherStep,
    ZoneState,
)

_LOGGER = logging.getLogger(__name__)


@dataclass
class FlowCoupling:
    """Airflow-derived effective conductance changes for estimated nodes."""

    edge_deltas_wk: dict[str, float] = field(default_factory=dict)
    out_gains_wk: dict[str, float] = field(default_factory=dict)
    active: bool = False
    reasons: list[str] = field(default_factory=list)
    path_count: int = 0
    applied_edges: int = 0


def _finite_number(value: Any) -> float | None:
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        return None
    v = float(value)
    return v if math.isfinite(v) else None


def _state_text(state: Any) -> Any:
    return getattr(state, "state", state)


def _opening_state(raw: Any, source: str = "sensor") -> OpeningState | None:
    text = _state_text(raw)
    if isinstance(text, bool):
        return OpeningState(state="open" if text else "closed", source=source)
    if isinstance(text, (int, float)) and not isinstance(text, bool):
        if text in (0, 1):
            return OpeningState(state="open" if int(text) == 1 else "closed", source=source)
        return None
    if not isinstance(text, str):
        return None
    low = text.strip().lower()
    if low in ("on", "open", "true", "1"):
        return OpeningState(state="open", source=source)
    if low in ("off", "closed", "false", "0"):
        return OpeningState(state="closed", fraction=0.0, source=source)
    return None


def _edge_lookup(graph: Any) -> dict[str, Any]:
    """Boundary id -> boundary, from the graph's ``<area>:<id>`` edge ids."""
    out: dict[str, Any] = {}
    for edge in graph.edges().values():
        out[edge.edge_id] = edge
        prefix = f"{edge.source_area_id}:"
        if edge.edge_id.startswith(prefix):
            out[edge.edge_id[len(prefix) :]] = edge
    return out


def _edge_for_path(path: Any, graph: Any, by_id: dict[str, Any]) -> Any | None:
    bid = str(getattr(path, "boundary_id", "") or "")
    if bid:
        edge = by_id.get(bid)
        if edge is not None:
            return edge
    if path.zone_b is None:
        return None
    pair = frozenset({path.zone_a, path.zone_b})
    kind = (
        "door"
        if path.kind == "interior_door"
        else "opening"
        if path.kind in ("interior_opening", "vertical_link")
        else ""
    )
    if not kind:
        return None
    matches = [
        edge
        for edge in graph.edges().values()
        if frozenset({edge.source_area_id, edge.target_id}) == pair and edge.kind == kind
    ]
    if not matches:
        return None
    return sorted(matches, key=lambda e: e.edge_id)[0]


def _path_masses(pf: Any, a: str, b: str | None) -> tuple[float, float, float, float]:
    """Total port masses a->b, b->a, a->outdoor, outdoor->a (kg/s)."""
    m_ab = m_ba = m_out = m_in = 0.0
    for port in getattr(pf, "ports", None) or []:
        mass = _finite_number(getattr(port, "mass_flow_kg_s", None))
        if mass is None or mass <= 0.0:
            continue
        src = getattr(port, "from_zone", None)
        dst = getattr(port, "to_zone", None)
        if b is not None:
            if src == a and dst == b:
                m_ab += mass
            elif src == b and dst == a:
                m_ba += mass
        else:
            if src == a and dst is None:
                m_out += mass
            elif src is None and dst == a:
                m_in += mass
    if not (getattr(pf, "ports", None) or []):
        signed = _finite_number(getattr(pf, "mass_flow_kg_s", None))
        if signed is not None:
            if b is not None:
                if signed >= 0:
                    m_ab += abs(signed)
                else:
                    m_ba += abs(signed)
            else:
                if signed >= 0:
                    m_out += abs(signed)
                else:
                    m_in += abs(signed)
    return m_ab, m_ba, m_out, m_in


def compute_flow_coupling(
    map_data: Any,
    graph: Any,
    node_temps: dict[str, float],
    *,
    outdoor_temp_c: float | None,
    wind_kmh: float | None = None,
    state_getter: Any = None,
    now: float | None = None,
) -> FlowCoupling | None:
    """Return airflow conductance deltas for edges touching estimated nodes.

    ``node_temps`` is the current graph temperature map (measured rooms plus
    estimated nodes).  Only map zones with a present temperature enter the
    pressure solve; paths needing a missing zone are dropped.  Missing maps,
    missing outdoor temperature or a failed/non-converged solve return an
    inactive result and leave the thermal model on its nominal conductance.
    """
    if not map_data or outdoor_temp_c is None:
        return None
    outdoor = _finite_number(outdoor_temp_c)
    if outdoor is None:
        return None
    try:
        network = network_from_map(map_data)
    except Exception:  # noqa: BLE001 - a broken map leaves the thermal model intact
        _LOGGER.debug("Airflow network unavailable for zone flow", exc_info=True)
        return None

    temps = {
        str(zid): float(t)
        for zid, t in node_temps.items()
        if _finite_number(t) is not None and str(zid) in network.zones
    }
    if not temps:
        return None
    paths = [path for path in network.paths if path.zone_a in temps and (path.zone_b is None or path.zone_b in temps)]
    if not paths:
        return None
    filtered = AirflowNetwork(
        zones={zid: network.zones[zid] for zid in temps},
        paths=paths,
        north_calibrated=network.north_calibrated,
        north_angle_deg=network.north_angle_deg,
        floor_elevations_known=network.floor_elevations_known,
        infiltration=[InfiltrationPath(zid, 0.0, sealed=True) for zid in temps],
        mechanicals=[],
        fans=[],
        map_reasons=list(network.map_reasons),
    )

    estimated = graph.estimated_node_ids()
    by_id = _edge_lookup(graph)
    opening_states: dict[str, OpeningState] = {}
    for path in paths:
        edge = _edge_for_path(path, graph, by_id)
        if path.kind == "interior_door":
            if edge is not None:
                opening_states[path.path_id] = OpeningState(
                    state="open" if edge.state == "open" else "closed",
                    fraction=None,
                    source="sensor" if edge.sensor_entity else "assumed",
                )
            elif path.sensor_entity and state_getter is not None:
                parsed = _opening_state(state_getter(path.sensor_entity))
                if parsed is not None:
                    opening_states[path.path_id] = parsed
        elif path.kind in ("exterior_window", "exterior_door"):
            sensor = getattr(path, "sensor_entity", "")
            if sensor and state_getter is not None:
                parsed = _opening_state(state_getter(sensor))
                if parsed is not None:
                    opening_states[path.path_id] = parsed

    wind_ms: float | None = None
    wind = _finite_number(wind_kmh)
    if wind is not None and wind >= 0.0:
        wind_ms = wind / 3.6
    timestamp = float(now) if now is not None else time.time()
    weather = [
        WeatherStep(
            timestamp=timestamp,
            outdoor_temp_c=outdoor,
            wind_speed_ms=wind_ms,
            wind_direction_deg=None,
            reference_height_m=10.0,
            rain=False,
        )
    ]
    initial = {zid: ZoneState(area_id=zid, temp_c=temp) for zid, temp in temps.items()}
    scenario = ScenarioConfig(dt_s=60.0, conditioning=False, max_steps=1, uncertainty_samples=1)
    try:
        result = simulate(filtered, initial, weather, scenario, opening_states=opening_states)
    except Exception:  # noqa: BLE001
        _LOGGER.debug("Airflow simulation failed for zone flow", exc_info=True)
        return FlowCoupling(active=False, reasons=["airflow_error"])
    if not result.steps:
        reasons = list(getattr(result, "model_reasons", []) or [])
        return FlowCoupling(active=False, reasons=reasons)
    step = result.steps[0]
    if step.diagnostics.fallback or not step.diagnostics.converged:
        reason = step.diagnostics.reason or "solver_not_converged"
        return FlowCoupling(active=False, reasons=[reason])

    flow_g_by_edge: dict[str, float] = {}
    out_g_by_area: dict[str, float] = {}
    path_count = 0
    for path in paths:
        pf = next((p for p in step.paths if p.path_id == path.path_id), None)
        if pf is None or pf.status != "open":
            continue
        edge = _edge_for_path(path, graph, by_id)
        if path.kind in ("interior_door", "interior_opening", "vertical_link"):
            if path.zone_b is None or edge is None:
                continue
            if path.zone_a not in estimated and path.zone_b not in estimated:
                continue
            m_ab, m_ba, _mo, _mi = _path_masses(pf, path.zone_a, path.zone_b)
            mass = max(m_ab, m_ba)
            if mass <= 0.0:
                continue
            flow_g_by_edge[edge.edge_id] = flow_g_by_edge.get(edge.edge_id, 0.0) + mass * CP_AIR_J_KG_K
            path_count += 1
        elif path.kind in ("exterior_window", "exterior_door"):
            if path.zone_b is not None or path.zone_a not in estimated:
                continue
            _ab, _ba, m_out, m_in = _path_masses(pf, path.zone_a, None)
            mass = max(m_out, m_in)
            if mass <= 0.0:
                continue
            out_g_by_area[path.zone_a] = out_g_by_area.get(path.zone_a, 0.0) + mass * CP_AIR_J_KG_K
            path_count += 1

    edges = graph.edges()
    deltas: dict[str, float] = {}
    for edge_id, g_flow in flow_g_by_edge.items():
        edge = edges.get(edge_id)
        if edge is None or g_flow <= 0.0:
            continue
        # Open airflow path owns the exchange: replace the active nominal
        # channel instead of adding a second parallel term.
        deltas[edge_id] = g_flow - edge.current_g_wk()
    return FlowCoupling(
        edge_deltas_wk=deltas,
        out_gains_wk=out_g_by_area,
        active=bool(deltas or out_g_by_area),
        reasons=list(step.diagnostics.missing or []),
        path_count=path_count,
        applied_edges=len(deltas),
    )
