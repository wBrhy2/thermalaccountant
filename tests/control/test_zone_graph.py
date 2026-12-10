"""Tests for the interior-boundary zone graph (control/zone_graph.py, M2)."""

from __future__ import annotations

import pytest

from custom_components.thermalaccountant.const import MAX_SENSOR_STALENESS
from custom_components.thermalaccountant.control.zone_graph import (
    STATE_CLOSED,
    STATE_OPEN,
    Boundary,
    ZoneGraph,
)


class FakeState:
    def __init__(self, state: str) -> None:
        self.state = state


def _rooms(*specs: tuple) -> dict:
    """specs: (area_id, [boundary dicts])"""
    return {area: {"interior_boundaries": list(boundaries)} for area, boundaries in specs}


def _opening(bid: str, target_area: str, g: float = 60.0) -> dict:
    return {"id": bid, "neighbor_area_id": target_area, "kind": "opening", "g_nominal_wk": g}


def _door(bid: str, target_area: str, sensor: str = "binary_sensor.door", g: float = 80.0) -> dict:
    return {"id": bid, "neighbor_area_id": target_area, "kind": "door", "sensor_entity": sensor, "g_nominal_wk": g}


def _zone_boundary(bid: str, zone_id: str, g: float = 60.0) -> dict:
    return {"id": bid, "neighbor_zone_id": zone_id, "kind": "opening", "g_nominal_wk": g}


def test_declaration_touches_both_sides():
    g = ZoneGraph()
    g.rebuild(_rooms(("kitchen", [_opening("o1", "dining")])), {}, {"kitchen": 21.0, "dining": 20.0})
    assert [e.other_side for e in g.boundaries("kitchen")] == ["dining"]
    assert [e.other("dining") for e in g.boundaries("dining")] == ["kitchen"]  # mirrored
    assert g.boundaries("dining")[0].source_area_id == "kitchen"


def test_two_sided_declaration_collapses_to_one_edge():
    rooms = _rooms(
        ("a", [_opening("x", "b", g=70.0)]),
        ("b", [_door("y", "a", sensor="binary_sensor.d")]),
    )
    g = ZoneGraph()
    g.rebuild(rooms, {}, {"a": 20.0, "b": 20.0})
    edges = g.edges()
    assert len(edges) == 1
    survivor = next(iter(edges.values()))
    assert survivor.sensor_entity == "binary_sensor.d"  # the side with the state wins
    assert len(g.boundaries("a")) == 1


def test_door_states_from_sensor_with_staleness():
    g = ZoneGraph()
    g.rebuild(_rooms(("liv", [_door("d", "hall")])), {}, {"liv": 21.0, "hall": 18.0})
    edge = g.boundaries("liv")[0]

    g.update_door_states(lambda eid: FakeState("on"))
    assert edge.state == STATE_OPEN
    g.update_door_states(lambda eid: FakeState("off"))
    assert edge.state == STATE_CLOSED

    # Brief dropout: keeps the last known state
    t0 = 1000.0
    g.update_door_states(lambda eid: FakeState("unavailable"), now=t0)
    assert edge.state == STATE_CLOSED
    # Beyond the grace window: falls back to the declared default (closed)
    g.update_door_states(lambda eid: None, now=t0 + MAX_SENSOR_STALENESS + 1)
    assert edge.state == STATE_CLOSED

    # An explicitly open default surfaces when the sensor never spoke
    g2 = ZoneGraph()
    rooms = _rooms(("liv", [{"id": "d", "neighbor_area_id": "hall", "kind": "door", "default_state": "open"}]))
    g2.rebuild(rooms, {}, {})
    g2.update_door_states(lambda eid: None, now=5000.0)
    assert g2.boundaries("liv")[0].state == STATE_OPEN


def test_flow_law_selection():
    opening = Boundary("k:a", "a", "b", False, kind="opening")
    assert opening.flow_law() == "power_law"
    door = Boundary("k:a", "a", "b", False, kind="door", state=STATE_OPEN)
    assert door.flow_law() == "power_law"
    door.state = STATE_CLOSED
    assert door.flow_law() == "power_law"  # gap airflow dominates the leak too
    forced = Boundary("k:a", "a", "b", False, kind="opening", flow="linear")
    assert forced.flow_law() == "linear"


def test_exchange_direction_and_power_law_magnitude():
    opening = Boundary("k:a", "a", "b", False, kind="opening", g_nominal_wk=50.0)
    # Hot source loses heat: flow from source is negative (heat leaves)
    assert opening.exchange_w(22.0, 20.0) < 0
    assert opening.exchange_w(20.0, 22.0) > 0
    assert opening.exchange_w(20.0, 20.0) == 0.0
    # The law is cubic-homogeneous-ish: doubling ΔT more than doubles the flux
    small = abs(opening.exchange_w(21.0, 20.0))
    big = abs(opening.exchange_w(29.0, 20.0))
    assert big / small > 8 * 1.5  # ΔT x8 -> flux x8 (linear) vs ~x18 (power law)


def test_closed_door_scales_by_factor():
    door = Boundary("k:a", "a", "b", False, kind="door", g_nominal_wk=100.0, closed_factor=0.1)
    door.state = STATE_CLOSED
    assert door.current_g_wk() == pytest.approx(10.0)
    door.state = STATE_OPEN
    assert door.current_g_wk() == pytest.approx(100.0)


def test_virtual_zone_converges_to_weighted_neighbors():
    g = ZoneGraph()
    rooms = _rooms(
        ("kitchen", [_zone_boundary("b1", "hall", g=90.0)]),
        ("living", [_zone_boundary("b2", "hall", g=30.0)]),
    )
    g.rebuild(rooms, {"hall": {"name": "Hall", "c_wh_per_k": 100.0}}, {})
    hall = g.zones()["hall"]
    assert hall.temp is None

    g.update_temps({"kitchen": 22.0, "living": 20.0}, outdoor_temp=0.0, now=1000.0)
    assert hall.temp == pytest.approx((90 * 22.0 + 30 * 20.0) / 120)  # seeded at the blend

    # Then lags toward a shifted blend
    g.update_temps({"kitchen": 22.0, "living": 14.0}, outdoor_temp=0.0, now=1300.0)
    target = (90 * 22.0 + 30 * 14.0) / 120
    assert hall.temp is not None
    assert target < hall.temp < (90 * 22.0 + 30 * 20.0) / 120
    g.update_temps({"kitchen": 22.0, "living": 14.0}, outdoor_temp=0.0, now=100000.0)
    assert hall.temp == pytest.approx(target, abs=0.01)


def test_zone_exterior_loss_counts_in_blend():
    g = ZoneGraph()
    g.rebuild(_rooms(("kit", [_zone_boundary("b", "hall", g=10.0)])), {"hall": {"alpha_out_wk": 30.0}}, {})
    g.update_temps({"kit": 20.0}, outdoor_temp=-5.0, now=1000.0)
    hall = g.zones()["hall"]
    assert hall.temp == pytest.approx((10 * 20.0 + 30 * -5.0) / 40)


def test_neighbor_temps_and_diagnostics_shape():
    g = ZoneGraph()
    rooms = _rooms(("a", [_opening("o", "b"), _zone_boundary("z", "hall")]))
    g.rebuild(rooms, {"hall": {"name": "Hall"}}, {"a": 21.0, "b": 19.0})
    g.update_door_states(lambda eid: None, now=0.0)
    g.update_temps({"a": 21.0, "b": 19.0}, outdoor_temp=None, now=0.0)

    temps = g.neighbor_temps("a")
    values = sorted(v for v in temps.values() if v is not None)
    assert values[0] == pytest.approx(19.0)

    diag = g.for_diagnostics()
    assert "hall" in diag["zones"]
    assert diag["zones"]["hall"]["temp"] is not None
    assert len(diag["rooms"]["a"]) == 2
    assert any(e["mirrored"] for e in diag["rooms"]["b"])


def test_would_mirror_detects_the_other_side():
    g = ZoneGraph()
    g.rebuild(_rooms(("a", [_opening("o", "b")])), {}, {})
    assert g.would_mirror("b", "a") is not None
    assert g.would_mirror("a", "b") is None  # a declares it, it is not a mirror of b


def test_inert_zone_and_missing_target_do_not_raise():
    g = ZoneGraph()
    g.rebuild(_rooms(("a", [{"id": "x", "neighbor_zone_id": "ghost"}, _opening("y", "b")])), {"void": {}}, {"b": 20.0})
    g.update_temps({"a": 20.0, "b": 20.0}, outdoor_temp=5.0, now=1.0)
    assert g.zones()["void"].temp is None  # no edges: no estimate
    assert len(g.boundaries("a")) == 2  # ghost target keeps its edge row, temp unknown


def test_door_channels_split_by_state():
    g = ZoneGraph()
    g.rebuild(_rooms(("liv", [_door("d", "hall")])), {}, {})
    edge = g.boundaries("liv")[0]
    channels = dict((c[0], (c[1], c[2])) for c in edge.channels())
    assert channels["liv:d:o"] == (80.0, "power_law")
    assert channels["liv:d:c"] == (80.0 * edge.closed_factor, "power_law")
    edge.state = STATE_CLOSED
    assert edge.active_channel == "liv:d:c"
    edge.state = STATE_OPEN
    assert edge.active_channel == "liv:d:o"


def test_opening_has_one_channel():
    g = ZoneGraph()
    g.rebuild(_rooms(("kit", [_opening("o", "din")])), {}, {})
    edge = g.boundaries("kit")[0]
    assert edge.channels() == [("kit:o", 60.0, "power_law")]
    assert edge.active_channel == "kit:o"


def test_flow_override_applies_to_both_door_channels():
    g = ZoneGraph()
    rooms = _rooms(("liv", [{"id": "d", "neighbor_area_id": "hall", "kind": "door", "flow": "linear"}]))
    g.rebuild(rooms, {}, {})
    laws = {ch[2] for ch in g.boundaries("liv")[0].channels()}
    assert laws == {"linear"}


# ------------------------------------------------------------------ trajectory


def _stub_graph_with_edge(a: str, b: str, g_wk: float, law: str = "linear"):
    from custom_components.thermalaccountant.control.zone_graph import Boundary

    g = ZoneGraph()
    edge = Boundary(f"{a}:e1", a, b, b.startswith("zone"), kind="opening", g_nominal_wk=g_wk, flow=law)
    g._edges[edge.edge_id] = edge
    g._by_node.setdefault(a, []).append(edge.edge_id)
    g._by_node.setdefault(b, []).append(edge.edge_id)
    return g


def test_trajectory_zone_warms_toward_hot_room():
    from custom_components.thermalaccountant.control.zone_graph import ZoneNode, integrate_horizon

    g = _stub_graph_with_edge("living", "hall", 60.0)
    g._zones["hall"] = ZoneNode(zone_id="hall", name="Hall", c_wh_per_k=400.0, temp=12.0)
    rooms = {"living": {"t": 21.0, "alpha": 0.2, "q_heat": 3.0, "q_cool": 4.0, "actions": []}}
    series = integrate_horizon(g, rooms, {"living": 200.0}, blocks=6, dt_h=5 / 60.0, outdoor=5.0)
    assert len(series["hall"]) == 7
    assert series["hall"][-1] > 12.0  # the hall warms toward the living room
    assert series["living"][-1] < 21.0  # and pays for it


def test_trajectory_follows_plan_actions():
    from custom_components.thermalaccountant.control.zone_graph import integrate_horizon

    g = ZoneGraph()  # no edges: pure envelope/plant behaviour
    rooms = {"a": {"t": 18.0, "alpha": 0.5, "q_heat": 4.0, "q_cool": 4.0, "actions": ["heating"] * 8}}
    idle = {"a": {"t": 18.0, "alpha": 0.5, "q_heat": 4.0, "q_cool": 4.0, "actions": ["idle"] * 8}}
    hot = integrate_horizon(g, rooms, {"a": 200.0}, blocks=8, dt_h=5 / 60.0, outdoor=5.0)
    cold = integrate_horizon(g, idle, {"a": 200.0}, blocks=8, dt_h=5 / 60.0, outdoor=5.0)
    assert hot["a"][-1] > cold["a"][-1]


def test_damp_trajectories_blends_and_restarts():
    from custom_components.thermalaccountant.control.zone_graph import damp_trajectories

    prev = {"a": [20.0, 20.0, 20.0], "b": [18.0, 18.0]}
    new = {"a": [22.0, 22.0, 22.0], "b": [18.0]}
    damped = damp_trajectories(prev, new, alpha=0.5)
    assert damped["a"] == [21.0, 21.0, 21.0]
    assert damped["b"] == [18.0]  # length changed: unblended restart
    assert damp_trajectories({}, new)["a"] == [22.0, 22.0, 22.0]
