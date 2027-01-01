"""Persistent efficiency opportunities and their realized-savings ledger."""

from __future__ import annotations

import time
from typing import Any

from ..const import MODE_COOLING, MODE_HEATING
from ..control.house_map import describe_map
from .engine import SETPOINT_SAVING_CAP, scan_opportunities
from .naming import window_facts
from .window_forecast import window_candidates

STATS_HISTORY_DAYS = 90
ITEM_HISTORY_DAYS = 400
_DAY = 86400


def _local_day(ts: float) -> str:
    return time.strftime("%Y-%m-%d", time.localtime(ts))


def _f(value: Any) -> float:
    if isinstance(value, bool):
        return 0.0
    try:
        number = float(value)
    except (TypeError, ValueError):
        return 0.0
    return number if number == number and abs(number) != float("inf") else 0.0


class OpportunityManager:
    """Hold proposals, lifecycle choices, room-day evidence and tracked savings."""

    def __init__(self) -> None:
        self._items: dict[str, dict[str, Any]] = {}
        self._stats: dict[str, dict[str, dict[str, float]]] = {}
        self.dirty = False

    # ------------------------------------------------------------ persistence

    def load_state(self, state: Any) -> None:
        if not isinstance(state, dict):
            return
        items = state.get("items")
        if isinstance(items, dict):
            for item_id, item in items.items():
                if isinstance(item_id, str) and isinstance(item, dict):
                    self._items[item_id] = item
        stats = state.get("stats")
        if isinstance(stats, dict):
            for area_id, days in stats.items():
                if not isinstance(area_id, str) or not isinstance(days, dict):
                    continue
                clean: dict[str, dict[str, float]] = {}
                for day, row in days.items():
                    if isinstance(day, str) and isinstance(row, dict):
                        clean[day] = {key: _f(value) for key, value in row.items()}
                if clean:
                    self._stats[area_id] = clean

    def to_dict(self) -> dict[str, Any]:
        return {"version": 1, "items": self._items, "stats": self._stats}

    # ------------------------------------------------------------ observations

    @staticmethod
    def _empty_row() -> dict[str, float]:
        return {
            "hours": 0.0,
            "heat_hours": 0.0,
            "cool_hours": 0.0,
            "heating_wh": 0.0,
            "cooling_wh": 0.0,
            "heat_delta_h": 0.0,
            "cool_delta_h": 0.0,
            "envelope_wh": 0.0,
            "solar_wh": 0.0,
            "vent_hours": 0.0,
        }

    def record_cycle(
        self,
        area_id: str,
        *,
        now: float,
        dt_h: float,
        mode: str,
        t_room: float | None,
        t_out: float | None,
        envelope_w: float | None,
        solar_w: float | None = None,
        vent_on: bool = False,
    ) -> None:
        """Accumulate the evidence needed for opportunity forecasts."""
        if not area_id or dt_h <= 0:
            return
        day = _local_day(now)
        row = self._stats.setdefault(area_id, {}).setdefault(day, self._empty_row())
        row["hours"] += dt_h
        if isinstance(envelope_w, (int, float)) and envelope_w == envelope_w:
            row["envelope_wh"] += float(envelope_w) * dt_h
        if isinstance(solar_w, (int, float)) and solar_w == solar_w:
            row["solar_wh"] += float(solar_w) * dt_h
        if vent_on:
            row["vent_hours"] += dt_h
        if mode == MODE_HEATING and isinstance(t_room, (int, float)) and isinstance(t_out, (int, float)):
            row["heat_hours"] += dt_h
            if t_room > t_out:
                row["heat_delta_h"] += (t_room - t_out) * dt_h
        elif mode == MODE_COOLING and isinstance(t_room, (int, float)) and isinstance(t_out, (int, float)):
            row["cool_hours"] += dt_h
            if t_out > t_room:
                row["cool_delta_h"] += (t_out - t_room) * dt_h
        self._prune_stats(now)
        self.dirty = True

    def record_delivery(self, area_id: str, now: float, dt_h: float, delivered_w: float) -> None:
        """Add signed delivered thermal power to today's room evidence."""
        if not area_id or dt_h <= 0 or delivered_w == 0:
            return
        day = _local_day(now)
        row = self._stats.setdefault(area_id, {}).setdefault(day, self._empty_row())
        if delivered_w > 0:
            row["heating_wh"] += delivered_w * dt_h
        elif delivered_w < 0:
            row["cooling_wh"] += -delivered_w * dt_h
        self.dirty = True

    def _prune_stats(self, now: float) -> None:
        cutoff = _local_day(now - STATS_HISTORY_DAYS * _DAY)
        for days in self._stats.values():
            for day in [day for day in days if day < cutoff]:
                del days[day]

    def room_rows(self, area_id: str) -> list[dict[str, Any]]:
        return [{"day": day, **row} for day, row in sorted(self._stats.get(area_id, {}).items())]

    # --------------------------------------------------------------- proposals

    @staticmethod
    def _neighbors(map_data: Any) -> dict[str, list[str]]:
        try:
            derived = describe_map(map_data)
        except Exception:
            return {}
        adjacency: dict[str, set[str]] = {}
        for floor in derived.get("floors", []):
            for connection in floor.get("connections", []):
                if not any(
                    edge.get("kind") in ("door", "opening")
                    for edge in connection.get("edges", [])
                ):
                    continue
                areas = [str(area) for area in connection.get("areas", [])]
                if len(areas) != 2:
                    continue
                adjacency.setdefault(areas[0], set()).add(areas[1])
                adjacency.setdefault(areas[1], set()).add(areas[0])
        return {area: sorted(others) for area, others in adjacency.items()}

    def _room_facts(
        self,
        rooms: dict[str, dict[str, Any]],
        map_data: Any,
        live_states: dict[str, dict[str, Any]] | None,
        outdoor_temp: float | None,
    ) -> list[dict[str, Any]]:
        live = live_states or {}
        adjacent = self._neighbors(map_data)
        names = {
            area_id: str(room.get("display_name") or room.get("name") or area_id)
            for area_id, room in rooms.items()
            if isinstance(room, dict)
        }
        facts: list[dict[str, Any]] = []
        for area_id, room in rooms.items():
            if not isinstance(room, dict) or room.get("is_outdoor"):
                continue
            devices = [d for d in room.get("devices") or [] if isinstance(d, dict)]
            has_ac = any(d.get("type") == "ac" for d in devices)
            has_heat = any(d.get("type") in ("trv", "ac") for d in devices)
            comfort_heat = room.get("comfort_heat", room.get("comfort_temp"))
            comfort_cool = room.get("comfort_cool")
            state = live.get(area_id) or {}
            temp = state.get("current_temp")
            neighbors = []
            for other_id in adjacent.get(area_id, []):
                other_state = live.get(other_id) or {}
                other_temp = other_state.get("current_temp")
                neighbors.append(
                    {
                        "area_id": other_id,
                        "name": names.get(other_id, other_id),
                        "temp": other_temp if isinstance(other_temp, (int, float)) else None,
                    }
                )
            facts.append(
                {
                    "area_id": area_id,
                    "name": names.get(area_id, area_id),
                    "target_heat": comfort_heat if has_heat else None,
                    "target_cool": comfort_cool if has_ac else None,
                    "comfort_heat": comfort_heat,
                    "comfort_cool": comfort_cool if has_ac else None,
                    "eco_heat": room.get("eco_heat", room.get("eco_temp")),
                    "eco_cool": room.get("eco_cool"),
                    "has_schedule": bool(room.get("schedules")),
                    "temp": temp if isinstance(temp, (int, float)) else None,
                    "outdoor_temp": outdoor_temp,
                    "covers": room.get("covers") or [],
                    "covers_auto": bool(room.get("covers_auto_enabled")),
                    "ventilation_entity": room.get("ventilation_entity", ""),
                    "co2_sensor": room.get("co2_sensor", ""),
                    "neighbors": neighbors,
                    "draft_evidence": room.get("draft_evidence") or [],
                    "stats": self.room_rows(area_id),
                }
            )
        return facts

    def scan(
        self,
        rooms: dict[str, dict[str, Any]],
        map_data: Any,
        now: float,
        *,
        live_states: dict[str, dict[str, Any]] | None = None,
        forecast: list[dict[str, Any]] | None = None,
        outdoor_temp: float | None = None,
    ) -> list[dict[str, Any]]:
        try:
            windows = window_facts(map_data)
        except Exception:
            windows = []
        room_facts = self._room_facts(rooms, map_data, live_states, outdoor_temp)
        generated = scan_opportunities(room_facts, windows, now)
        for fact in room_facts:
            generated.extend(
                window_candidates(
                    map_data=map_data,
                    room=fact,
                    current_temp=fact.get("temp"),
                    outdoor_temp=outdoor_temp,
                    forecast=forecast,
                    now=now,
                )
            )
        generated_ids = {str(item["id"]) for item in generated}
        for item in generated:
            item_id = str(item["id"])
            existing = self._items.get(item_id)
            if existing is None:
                item["status"] = "proposed"
                item["created_at"] = now
                item["updated_at"] = now
                item["implemented_at"] = None
                item["dismissed_at"] = None
                item["tracking"] = {"days": {}, "total_kwh": 0.0, "last_day": ""}
                self._items[item_id] = item
            elif existing.get("status") == "proposed":
                created = existing.get("created_at", now)
                tracking = existing.get("tracking", {"days": {}, "total_kwh": 0.0, "last_day": ""})
                item["status"] = "proposed"
                item["created_at"] = created
                item["updated_at"] = now
                item["implemented_at"] = None
                item["dismissed_at"] = None
                item["tracking"] = tracking
                self._items[item_id] = item
        for item_id in list(self._items):
            item = self._items[item_id]
            if item.get("status") == "proposed" and item_id not in generated_ids:
                del self._items[item_id]
        self.refresh_tracking()
        self.dirty = True
        return generated

    # --------------------------------------------------------------- lifecycle

    def implement(self, item_id: str, now: float, details: dict[str, Any] | None = None) -> dict[str, Any] | None:
        item = self._items.get(item_id)
        if item is None:
            return None
        item["status"] = "implemented"
        item["implemented_at"] = now
        item["dismissed_at"] = None
        item["updated_at"] = now
        item["implementation"] = {
            "at": now,
            "details": details or {},
            "forecast_at_decision": item.get("forecast"),
            "action": item.get("action"),
        }
        item["tracking"] = {"days": {}, "total_kwh": 0.0, "last_day": ""}
        self.refresh_tracking()
        self.dirty = True
        return item

    def dismiss(self, item_id: str, now: float) -> dict[str, Any] | None:
        item = self._items.get(item_id)
        if item is None or item.get("status") == "implemented":
            return None
        item["status"] = "dismissed"
        item["dismissed_at"] = now
        item["updated_at"] = now
        self.dirty = True
        return item

    def restore(self, item_id: str, now: float) -> dict[str, Any] | None:
        item = self._items.get(item_id)
        if item is None or item.get("status") != "dismissed":
            return None
        item["status"] = "proposed"
        item["dismissed_at"] = None
        item["updated_at"] = now
        self.dirty = True
        return item

    # ---------------------------------------------------------------- tracking

    def _day_saving(self, item: dict[str, Any], row: dict[str, Any]) -> float:
        action = item.get("action") or {}
        kind = action.get("type")
        if kind == "setpoint":
            side = action.get("side")
            delta = abs(_f(action.get("delta_k")))
            if side == "heat":
                hours = _f(row.get("heat_hours"))
                delta_h = _f(row.get("heat_delta_h"))
                energy = max(0.0, _f(row.get("heating_wh"))) / 1000.0
            else:
                hours = _f(row.get("cool_hours"))
                delta_h = _f(row.get("cool_delta_h"))
                energy = max(0.0, _f(row.get("cooling_wh"))) / 1000.0
            if hours <= 0 or delta_h <= 0 or energy <= 0:
                return 0.0
            fraction = min(delta / max(delta_h / hours, 2.0), SETPOINT_SAVING_CAP)
            return energy * fraction
        if kind == "glazing":
            share = _f(action.get("ua_share"))
            old_r = _f(action.get("from_r"))
            new_r = _f(action.get("to_r"))
            if share <= 0 or old_r <= 0 or new_r <= old_r:
                return 0.0
            envelope = abs(_f(row.get("envelope_wh"))) / 1000.0
            return envelope * share * (1.0 - old_r / new_r)
        if kind == "schedule":
            side = action.get("side")
            delta = abs(_f(action.get("to_k")) - _f(action.get("from_k")))
            if side == "heat":
                hours = _f(row.get("heat_hours"))
                delta_h = _f(row.get("heat_delta_h"))
                energy = max(0.0, _f(row.get("heating_wh"))) / 1000.0
            else:
                hours = _f(row.get("cool_hours"))
                delta_h = _f(row.get("cool_delta_h"))
                energy = max(0.0, _f(row.get("cooling_wh"))) / 1000.0
            if hours <= 0 or delta_h <= 0 or energy <= 0:
                return 0.0
            fraction = min(delta / max(delta_h / hours, 2.0), SETPOINT_SAVING_CAP)
            return energy * fraction * (7.0 / 24.0) * 0.5
        if kind == "shading":
            cooling = max(0.0, _f(row.get("cooling_wh"))) / 1000.0
            solar = max(0.0, _f(row.get("solar_wh"))) / 1000.0
            if cooling <= 0 or solar <= 0:
                return 0.0
            return min(solar * 0.3, cooling * 0.5)
        if kind == "ventilation":
            return max(0.0, _f(row.get("vent_hours")) - 6.0)
        return 0.0

    def refresh_tracking(self) -> None:
        for item in self._items.values():
            if item.get("status") != "implemented":
                continue
            room_id = str(item.get("room_id") or "")
            tracking = item.setdefault("tracking", {"days": {}, "total_kwh": 0.0, "last_day": ""})
            days = tracking.setdefault("days", {})
            started = _local_day(float(item.get("implemented_at") or 0.0))
            for row in self.room_rows(room_id):
                day = str(row.get("day") or "")
                if not day or day <= started or day in days:
                    continue
                saved = self._day_saving(item, row)
                days[day] = {"saved_kwh": round(saved, 3)}
            for day in sorted(days)[:-ITEM_HISTORY_DAYS]:
                del days[day]
            tracking["days"] = dict(sorted(days.items()))
            tracking["total_kwh"] = round(sum(_f(entry.get("saved_kwh")) for entry in days.values()), 2)
            tracking["last_day"] = max(days) if days else ""

    # ------------------------------------------------------------------ report

    def snapshot(self, now: float) -> dict[str, Any]:
        self.refresh_tracking()
        proposed: list[dict[str, Any]] = []
        implemented: list[dict[str, Any]] = []
        dismissed: list[dict[str, Any]] = []
        for item in self._items.values():
            view = dict(item)
            view.pop("tracking", None)
            status = item.get("status")
            if status == "implemented":
                tracking = item.get("tracking") or {}
                days = [
                    {"day": day, **entry}
                    for day, entry in sorted((tracking.get("days") or {}).items())
                ]
                forecast = (item.get("implementation") or {}).get("forecast_at_decision") or item.get("forecast")
                base = _f(((forecast or {}).get("energy") or {}).get("base"))
                saved = _f(tracking.get("total_kwh"))
                unit = str(((forecast or {}).get("energy") or {}).get("unit") or "kWh")
                view["tracking"] = {
                    "total_kwh": round(saved, 3 if unit != "kWh" else 2),
                    "unit": unit,
                    "days": len(days),
                    "last_day": tracking.get("last_day", ""),
                    "history": days[-30:],
                    "forecast_kwh": base,
                    "vs_forecast": round(saved - base, 1) if base else None,
                    "method": (
                        "modelled under realized room conditions"
                        if unit == "kWh"
                        else "modelled runtime under realized ventilation use"
                    ),
                }
                implemented.append(view)
            elif status == "dismissed":
                dismissed.append(view)
            else:
                proposed.append(view)
        proposed.sort(key=lambda item: (-_f(((item.get("forecast") or {}).get("energy") or {}).get("base")), str(item.get("id"))))
        implemented.sort(key=lambda item: (_f(item.get("implemented_at")), str(item.get("id"))), reverse=True)
        dismissed.sort(key=lambda item: (_f(item.get("dismissed_at")), str(item.get("id"))), reverse=True)
        total_saved = round(sum(_f(item["tracking"]["total_kwh"]) for item in implemented), 2)
        forecast_total = round(sum(_f(item["tracking"]["forecast_kwh"]) for item in implemented), 2)
        rooms = [item.get("room_id") for item in implemented if item.get("room_id")]
        overlap = len(rooms) != len(set(rooms))
        return {
            "now": now,
            "proposed": proposed,
            "implemented": implemented,
            "dismissed": dismissed,
            "portfolio": {
                "saved_kwh": total_saved,
                "forecast_kwh": forecast_total,
                "active": len(implemented),
                "overlap": overlap,
                "note": "Sum of modelled item savings. Items in the same room may overlap.",
            },
        }
