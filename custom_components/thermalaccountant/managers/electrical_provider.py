"""Integration API exposing heat-pump electrical estimates to an accounting layer.

This module owns current estimates and accepted calibration parameters. It does
not own energy totals, costs, meter observations or persistence of calibration.
"""

from __future__ import annotations

from typing import TYPE_CHECKING, Any

from homeassistant.helpers import entity_registry as er

from ..const import COMPRESSOR_GROUP_SPEC_KEYS, DEVICE_SPEC_KEYS
from .electrical_model import (
    CALIBRATION_SCHEMA,
    ELECTRICAL_MODEL_VERSION,
    Calibration,
    HeadDelivery,
    aggregate_head_delivery,
    estimate_electrical_power,
)

if TYPE_CHECKING:
    from ..coordinator import ThermalAccountantCoordinator


class ElectricalEstimatorProvider:
    """Stable, versioned interface consumed by ElectricalAccountant."""

    contract_version = 1

    def __init__(self, coordinator: ThermalAccountantCoordinator) -> None:
        self._coordinator = coordinator
        self._calibration: dict[str, Calibration] = {}

    @property
    def calibration_schema(self) -> dict[str, Any]:
        return {
            "model_version": ELECTRICAL_MODEL_VERSION,
            "contract_version": self.contract_version,
            "parameters": CALIBRATION_SCHEMA,
        }

    def set_calibration(self, source_id: str, parameters: dict[str, Any]) -> dict[str, Any]:
        """Accept a bounded correction for one source. Missing keys reset to defaults."""
        applied = Calibration.from_any(parameters)
        self._calibration[source_id] = applied
        return {"source_id": source_id, **applied.to_dict()}

    def get_calibration(self, source_id: str) -> Calibration:
        return self._calibration.get(source_id, Calibration())

    def _stable_device_id(self, entity_id: str) -> str:
        registry = er.async_get(self._coordinator.hass)
        entry = registry.async_get(entity_id)
        if entry is not None and entry.device_id:
            return entry.device_id
        return entity_id

    @staticmethod
    def _room_mode(room_state: dict[str, Any] | None) -> str | None:
        mode = room_state.get("mode") if isinstance(room_state, dict) else None
        if mode in ("heat", "cool", "off"):
            return str(mode)
        if mode in ("heating", "heating_only"):
            return "heat"
        if mode in ("cooling", "cooling_only"):
            return "cool"
        return None

    def estimate_sources(self) -> list[dict[str, Any]]:
        """Return every physical heat-pump source with its current estimate."""
        store = self._coordinator.hass.data["thermalaccountant"]["store"]
        settings = store.get_settings()
        rooms = store.get_rooms()
        states = (self._coordinator.data or {}).get("rooms", {})
        delivery = self._coordinator.thermal_delivery_snapshot()

        devices: dict[str, dict[str, Any]] = {}
        area_by_device: dict[str, str] = {}
        for area_id, room in rooms.items():
            for dev in room.get("devices") or []:
                if isinstance(dev, dict) and dev.get("entity_id"):
                    eid = str(dev["entity_id"])
                    devices[eid] = dev
                    area_by_device[eid] = area_id

        grouped: set[str] = set()
        out: list[dict[str, Any]] = []

        # A room's delivered heat cannot be split between two physical units.
        # Mark those rooms unavailable before any source claims their output.
        area_sources: dict[str, set[str]] = {}
        group_members = {
            str(eid)
            for group in settings.get("compressor_groups") or []
            if isinstance(group, dict)
            for eid in group.get("members") or []
        }
        for group in settings.get("compressor_groups") or []:
            if not isinstance(group, dict) or not group.get("id"):
                continue
            sid = f"group:{group['id']}"
            for eid in group.get("members") or []:
                area = area_by_device.get(str(eid))
                if area:
                    area_sources.setdefault(area, set()).add(sid)
        for eid, dev in devices.items():
            if eid in group_members:
                continue
            if any(dev.get(key) not in (None, "") for key in DEVICE_SPEC_KEYS):
                sid = f"device:{self._stable_device_id(eid)}"
                area_sources.setdefault(area_by_device[eid], set()).add(sid)
        ambiguous_areas = {area for area, owners in area_sources.items() if len(owners) > 1}

        def _head(eid: str) -> HeadDelivery | None:
            area_id = area_by_device.get(eid)
            if area_id is None:
                return None
            snap = delivery.get(area_id) or {}
            state = states.get(area_id) or {}
            mode = snap.get("mode") or self._room_mode(state)
            if mode == "heating":
                mode = "heat"
            elif mode == "cooling":
                mode = "cool"
            delivered = float(snap.get("delivered_w") or 0.0)
            temp = state.get("current_temp")
            indoor = float(temp) if isinstance(temp, (int, float)) and not isinstance(temp, bool) else None
            return HeadDelivery(eid, area_id, delivered, mode or "", indoor)

        def _estimate(
            entry: dict[str, Any],
            specs: dict[str, Any],
            heads: list[HeadDelivery],
            blocked_areas: set[str] | None = None,
        ) -> None:
            mode, delivered, indoor, notes = aggregate_head_delivery(heads)
            if blocked_areas:
                estimate = {
                    "power_w": None,
                    "confidence": "none",
                    "missing_inputs": ["ambiguous_room_allocation"],
                }
            elif "opposing_modes" in notes:
                estimate = {"power_w": None, "confidence": "none", "missing_inputs": notes}
            else:
                estimate = estimate_electrical_power(
                    mode=mode,
                    delivered_w=delivered,
                    outdoor_temp_c=self._coordinator.outdoor_temp_effective,
                    indoor_temp_c=indoor,
                    specs=specs,
                    calibration=self.get_calibration(entry["source_id"]),
                ).as_dict()
            entry.update(estimate)
            entry["model_version"] = ELECTRICAL_MODEL_VERSION
            out.append(entry)

        for group in settings.get("compressor_groups") or []:
            if not isinstance(group, dict) or not group.get("id"):
                continue
            members = [str(eid) for eid in group.get("members") or []]
            grouped.update(members)
            heads = []
            seen_areas: set[str] = set()
            for eid in members:
                head = _head(eid)
                if head is None or head.area_id in seen_areas:
                    continue
                seen_areas.add(head.area_id)
                heads.append(head)
            areas = sorted({area_by_device[eid] for eid in members if eid in area_by_device})
            device_ids = sorted({self._stable_device_id(eid) for eid in members})
            specs = {
                key: group[key]
                for key in COMPRESSOR_GROUP_SPEC_KEYS
                if group.get(key) not in (None, "")
            }
            for eid in members:
                own = devices.get(eid) or {}
                if own.get("btu_head") and not specs.get("btu_heating"):
                    specs["btu_heating"] = own["btu_head"]
                for key in COMPRESSOR_GROUP_SPEC_KEYS:
                    if key not in specs and own.get(key) not in (None, ""):
                        specs[key] = own[key]
            _estimate(
                {
                    "source_id": f"group:{group['id']}",
                    "kind": "compressor_group",
                    "label": group.get("name") or "Compressor unit",
                    "areas": areas,
                    "devices": device_ids,
                },
                specs,
                heads,
                {area_by_device[eid] for eid in members if area_by_device.get(eid) in ambiguous_areas},
            )

        for eid, dev in devices.items():
            if eid in grouped:
                continue
            specs = {key: dev[key] for key in DEVICE_SPEC_KEYS if dev.get(key) not in (None, "")}
            if not specs:
                continue
            head = _head(eid)
            area_id = area_by_device[eid]
            room = rooms.get(area_id) or {}
            _estimate(
                {
                    "source_id": f"device:{self._stable_device_id(eid)}",
                    "kind": "standalone_unit",
                    "label": dev.get("name") or room.get("name") or "Heat pump",
                    "areas": [area_id],
                    "devices": [self._stable_device_id(eid)],
                },
                specs,
                [head] if head is not None else [],
                {area_id} if area_id in ambiguous_areas else None,
            )

        return out
