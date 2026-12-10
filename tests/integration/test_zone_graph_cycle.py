"""Integration: the coordinator cycle maintains the zone graph (M2 substrate)."""

from __future__ import annotations

import time
from unittest.mock import MagicMock, patch

import pytest

from custom_components.thermalaccountant.control.zone_graph import STATE_CLOSED, STATE_OPEN

from .conftest import ROOM_LIVING, make_hass_states, setup_room


@pytest.fixture
def frozen_ts():
    """A stable epoch: the graph only measures elapsed time between cycles."""
    return time.time()


@pytest.mark.asyncio
async def test_cycle_builds_graph_and_estimates_hallway(hass, coordinator, real_store, frozen_ts):
    """One declared opening toward a virtual zone lands in the graph, and the
    zone's first estimate is the neighbor-weighted blend (quasi-steady seed)."""
    room = {
        **ROOM_LIVING,
        "interior_boundaries": [
            {"id": "b1", "neighbor_zone_id": "hall", "kind": "opening", "g_nominal_wk": 60.0}
        ],
    }
    await setup_room(real_store, room=room)
    await real_store.async_save_zone("hall", {"name": "Hall"})

    with patch("time.time", return_value=frozen_ts):
        await coordinator._async_update_data()

    graph = coordinator._zone_graph
    edges = graph.edges()
    assert len(edges) == 1
    edge = next(iter(edges.values()))
    assert edge.state == STATE_OPEN  # an opening always exchanges
    assert edge.current_g_wk() == 60.0
    assert edge.flow_law() == "power_law"  # openings are nonlinear from day one

    zone = graph.zones()["hall"]
    assert zone.temp is not None
    # Only one warm neighbor at ~18 °C and 5 °C outdoors: the hall sits between.
    assert 5.0 <= zone.temp <= 18.0

    diag = graph.for_diagnostics()
    assert diag["zones"]["hall"]["name"] == "Hall"
    assert diag["rooms"]["living_room"][0]["other"] == "hall"


@pytest.mark.asyncio
async def test_cycle_with_ceiling_four_attaches_channels(hass, coordinator, real_store, frozen_ts):
    """Level 4 + declared openings: the estimator carries the channels and the
    serving model exposes the rollout rows."""
    room = {
        **ROOM_LIVING,
        "model_complexity_max": 4,
        "interior_boundaries": [
            {"id": "b1", "neighbor_zone_id": "hall", "kind": "opening", "g_nominal_wk": 60.0}
        ],
    }
    await setup_room(real_store, room=room, settings={"outdoor_temp_sensor": "sensor.outdoor_temp", "model_complexity": 4})
    await real_store.async_save_zone("hall", {"name": "Hall"})

    for _ in range(2):  # the graph is refreshed at cycle end: consumers read next cycle
        with patch("time.time", return_value=frozen_ts):
            await coordinator._async_update_data()
    est = coordinator._model_manager.get_estimator("living_room")
    assert est.n_int == 1
    assert est.int_enabled is True
    _edge, g0, law, delta = coordinator._model_manager.interior_view("living_room")[0]
    # 60 W/K over the default 200 Wh/K C_ref = 0.3 /h, power law for an opening
    assert g0 == pytest.approx(0.3)
    assert law == "power_law"
    assert delta == 0.0  # untrained: the nominal carries the term

    # Ceiling back to 3: same channels, dark (nominal absorbed into alpha again).
    await real_store.async_save_room("living_room", {"model_complexity_max": 3})
    with patch("time.time", return_value=frozen_ts + 30):
        await coordinator._async_update_data()
    assert coordinator._model_manager.interior_view("living_room") == []
    assert coordinator._model_manager.get_estimator("living_room").n_int == 1


@pytest.mark.asyncio
async def test_cycle_tracks_door_state(hass, coordinator, real_store, frozen_ts):
    """A door boundary reads its binary sensor each cycle; closed scales the
    conductance by the declared factor."""
    room = {
        **ROOM_LIVING,
        "interior_boundaries": [
            {
                "id": "d1",
                "neighbor_area_id": "kitchen",
                "kind": "door",
                "sensor_entity": "binary_sensor.living_kitchen_door",
                "g_nominal_wk": 80.0,
                "closed_factor": 0.1,
            }
        ],
    }
    kitchen = {
        "area_id": "kitchen",
        "thermostats": [],
        "acs": [],
        "devices": [],
        "temperature_sensor": "sensor.kitchen_temp",
        "schedules": [],
    }
    await setup_room(real_store, room=room)
    await real_store.async_save_room("kitchen", kitchen)

    def states_on(getter):
        def get(eid):
            if eid == "binary_sensor.living_kitchen_door":
                state = MagicMock()
                state.state = "on"
                return state
            if eid == "sensor.kitchen_temp":
                state = MagicMock()
                state.state = "20.5"
                state.last_reported = None
                return state
            return getter(eid)

        return get

    base = make_hass_states()
    coordinator.hass.states.get = MagicMock(side_effect=states_on(base))
    with patch("time.time", return_value=frozen_ts):
        await coordinator._async_update_data()

    edge = next(iter(coordinator._zone_graph.edges().values()))
    assert edge.state == STATE_OPEN
    assert edge.current_g_wk() == 80.0

    # Close the door: next cycle halves nothing, it applies the closed factor.
    def states_off(getter):
        def get(eid):
            if eid == "binary_sensor.living_kitchen_door":
                state = MagicMock()
                state.state = "off"
                return state
            return states_on(getter)(eid)

        return get

    coordinator.hass.states.get = MagicMock(side_effect=states_off(base))
    with patch("time.time", return_value=frozen_ts + 30):
        await coordinator._async_update_data()

    edge = next(iter(coordinator._zone_graph.edges().values()))
    assert edge.state == STATE_CLOSED
    assert edge.current_g_wk() == pytest.approx(8.0)
    assert edge.flow_law() == "power_law"  # gap leak, still nonlinear


@pytest.mark.asyncio
async def test_door_channels_attach_for_both_states(hass, coordinator, real_store, frozen_ts):
    """A door edge contributes its open and closed channels to the estimator;
    only the observed state carries a temperature, and planner rows are the
    persisted neighbor temps (measured-disturbance doctrine)."""
    from .test_rhc_behavior import _train_model_manager  # shared training helper

    room = {
        **ROOM_LIVING,
        "model_complexity_max": 4,
        "interior_boundaries": [
            {
                "id": "dr",
                "neighbor_area_id": "kitchen",
                "kind": "door",
                "sensor_entity": "binary_sensor.lr_kit_door",
                "g_nominal_wk": 80.0,
            }
        ],
    }
    kitchen = {
        "area_id": "kitchen",
        "thermostats": [],
        "acs": [],
        "devices": [],
        "temperature_sensor": "sensor.kitchen_temp",
        "schedules": [],
    }
    await setup_room(real_store, room=room)
    await real_store.async_save_room("kitchen", kitchen)
    _train_model_manager(coordinator._model_manager, "living_room")

    base = make_hass_states(temp="18.0")

    def states(eid):
        if eid == "binary_sensor.lr_kit_door":
            st = MagicMock()
            st.state = "off"  # door closed for both cycles
            return st
        if eid == "sensor.kitchen_temp":
            st = MagicMock()
            st.state = "19.0"
            st.last_reported = None
            return st
        return base(eid)

    coordinator.hass.states.get = MagicMock(side_effect=states)
    for i in range(3):
        with patch("time.time", return_value=frozen_ts + i * 30):
            await coordinator._async_update_data()

    est = coordinator._model_manager.get_estimator("living_room")
    sigs = {edge for edge, _g, _l in est._int_sig}
    assert sigs == {"living_room:dr:o", "living_room:dr:c"}  # both states attach
    rows = coordinator._model_manager.interior_view("living_room")
    assert len(rows) == 2
    # Channel values: open 80 W/K over the default 200 Wh/K = 0.4/h, closed at
    # the 0.12 factor = 0.048/h; both follow the doorway power law (gap airflow
    # dominates the leak). The rows the planner receives are persisted scalar
    # neighbor temps (measured-disturbance doctrine).
    view = {edge: (g0, law, d) for edge, g0, law, d in rows}
    assert view["living_room:dr:o"] == (pytest.approx(0.4), "power_law", pytest.approx(0.0))
    assert view["living_room:dr:c"] == (pytest.approx(0.048), "power_law", pytest.approx(0.0))
    assert coordinator._zone_graph.boundaries("living_room")[0].state == STATE_CLOSED
