"""Suspend temperature sources that refuse to move under sustained drive.

A sensor that keeps being *written* while nothing measures is a hole no
timestamp can close: Zigbee2MQTT replays a retained value on reboot and Home
Assistant stamps it as fresh. Physics closes it: while a room actively heats
or cools and stays measurably off target, a working instrument must see the
room move. Minutes of drive with no drift means the number is a story - the
source is suspended, the next ranked view takes over, and the instrument
returns on its own the moment it moves again.

Runtime state only, never persisted: a restart re-arms the windows, and the
first stall after boot is judged fresh.
"""

from __future__ import annotations

from ..const import (
    SENSOR_FROZEN_DRIFT_C,
    SENSOR_FROZEN_RESUME_C,
    SENSOR_FROZEN_TARGET_BAND_C,
)


class FrozenSourceManager:
    """Per-area drift windows and a global per-entity suspended set."""

    def __init__(self) -> None:
        # area_id -> {"entity", "start", "min_v", "max_v"}
        self._windows: dict[str, dict] = {}
        # (area_id, kind) -> {entity_id: {"start", "value", "peers_moved"}}
        self._group_windows: dict[tuple[str, str], dict[str, dict]] = {}
        # entity_id -> {"value": float, "since": float, "area_id": str, "reason": str}
        self._suspended: dict[str, dict] = {}

    def is_suspended(self, entity_id: str) -> bool:
        return entity_id in self._suspended

    def clear(self, entity_id: str) -> None:
        """Drop any suspension for a source: used when the feature is turned off."""
        self._suspended.pop(entity_id, None)
        for key, windows in list(self._group_windows.items()):
            windows.pop(entity_id, None)
            if not windows:
                del self._group_windows[key]

    def reason(self, entity_id: str) -> str | None:
        info = self._suspended.get(entity_id)
        return info["reason"] if info else None

    def suspended_for(self, entity_ids: list[str]) -> dict[str, dict]:
        """Suspend info limited to a room's sources, for the live state."""
        return {eid: dict(v) for eid, v in self._suspended.items() if eid in entity_ids}

    def resume_check(self, read_base: dict[str, float]) -> list[tuple[str, str]]:
        """Release suspended entities that moved again. ``read_base`` maps entity ->
        current uncalibrated base. Returns ("resume", entity) events."""
        events: list[tuple[str, str]] = []
        for eid, info in list(self._suspended.items()):
            value = read_base.get(eid)
            if value is None:
                continue
            if abs(value - info["value"]) >= info.get("resume_delta", SENSOR_FROZEN_RESUME_C):
                del self._suspended[eid]
                self.clear(eid)
                events.append(("resume", eid))
        return events

    def update_group(
        self,
        area_id: str,
        kind: str,
        readings: dict[str, float | None],
        enabled: bool,
        minutes: float,
        now: float,
        *,
        drift: float,
        resume_delta: float,
        drive_active: bool = False,
    ) -> list[tuple[str, str, str]]:
        """Group-relative stuck verdict: no change while peers (or the drive) move.

        Temperature keeps ``update`` with its heating/cooling physics verdict.
        Here a source is suspended when its own value holds for ``minutes``
        while another source in the same group changed during that window. A
        group with one source uses active heating/cooling as the peer signal.
        """
        key = (area_id, kind)
        if not enabled:
            self._group_windows.pop(key, None)
            for eid in readings:
                if self._suspended.get(eid, {}).get("kind") == kind:
                    self.clear(eid)
            return []
        windows = self._group_windows.setdefault(key, {})
        present = set(readings)
        for eid in list(windows):
            if eid not in present:
                del windows[eid]

        moved: dict[str, bool] = {}
        for eid, value in readings.items():
            window = windows.get(eid)
            if value is None or self._suspended.get(eid, {}).get("kind") == kind:
                windows.pop(eid, None)
                continue
            if window is None:
                windows[eid] = {"start": now, "value": value, "peers_moved": drive_active}
                moved[eid] = False
                continue
            changed = abs(value - window["value"]) >= drift
            moved[eid] = changed
            if changed:
                windows[eid] = {"start": now, "value": value, "peers_moved": drive_active}
            else:
                window["value"] = value
                if drive_active:
                    window["peers_moved"] = True

        any_moved = any(moved.values()) or drive_active
        if any_moved:
            for eid, window in windows.items():
                if not moved.get(eid, False):
                    window["peers_moved"] = True

        events: list[tuple[str, str, str]] = []
        for eid, window in list(windows.items()):
            if window["peers_moved"] and now - window["start"] >= minutes * 60.0:
                value = readings[eid]
                if value is None:
                    continue
                reason = (
                    f"{minutes:.0f} minutes without change in {kind} "
                    f"while other {kind} sources moved (stuck at {value:g})"
                )
                self._suspended[eid] = {
                    "value": value,
                    "since": now,
                    "area_id": area_id,
                    "reason": reason,
                    "kind": kind,
                    "resume_delta": resume_delta,
                }
                del windows[eid]
                events.append(("suspend", eid, reason))
        return events

    def update(
        self,
        area_id: str,
        entity_id: str | None,
        value: float | None,
        side: str | None,
        target: float | None,
        enabled: bool,
        minutes: float,
        now: float,
    ) -> list[tuple[str, str, str]]:
        """Fold one room cycle in. Returns ("suspend", entity, reason) events.

        ``side`` is "heating"/"cooling" or None when idle; ``value`` the active
        calibrated truth, ``target`` the target of the driving side. Any break
        in the drive or in control authority resets the window, so the timer
        only ever counts minutes of *continuous* demand on this source.
        """
        events: list[tuple[str, str, str]] = []
        window = self._windows.get(area_id)
        if entity_id is not None and entity_id in self._suspended:
            # Already out: the resolver cannot pick it as truth anyway, and a
            # stale reference must not re-notify the same stall.
            self._windows.pop(area_id, None)
            return events
        if not enabled or entity_id is None or side not in ("heating", "cooling") or target is None or value is None:
            self._windows.pop(area_id, None)
            return events
        if window is None or window["entity"] != entity_id:
            # A new source or a fresh window: seed at the current value.
            self._windows[area_id] = {"entity": entity_id, "start": now, "min_v": value, "max_v": value}
            return events
        window["min_v"] = min(window["min_v"], value)
        window["max_v"] = max(window["max_v"], value)
        if window["max_v"] - window["min_v"] >= SENSOR_FROZEN_DRIFT_C:
            # The instrument shows life: the window restarts from this movement.
            window["start"] = now
            window["min_v"] = value
            window["max_v"] = value
            return events
        if abs(value - target) <= SENSOR_FROZEN_TARGET_BAND_C:
            # Frozen *on* target is a well-behaved room in equilibrium, not a
            # dead sensor: maintenance drive with no movement is normal there.
            # Keep the window seeded but the stall verdict never applies off a
            # target the room actually sits on.
            window["start"] = now
            return events
        if now - window["start"] >= minutes * 60.0:
            reason = (
                f"{minutes:.0f} minutes of {side} with no change at {value:.1f} °C, "
                f"{abs(value - target):.1f} K off target"
            )
            self._suspended[entity_id] = {
                "value": value,
                "since": now,
                "area_id": area_id,
                "reason": reason,
            }
            self._windows.pop(area_id, None)
            events.append(("suspend", entity_id, reason))
        return events
