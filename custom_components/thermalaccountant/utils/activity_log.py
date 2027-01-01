"""In-memory rolling activity log: the control decisions of the last 24 hours.

The coordinator runs a change detector over each room's built state every
cycle and records transitions (mode, target, device setpoint, gates, tariff
level) as timestamped events here. The ``thermalaccountant/activity/get`` websocket
command serves them to the panel's Activity tab, so the RHC decision process
is visible without reading Home Assistant's log file.

Persistence is a convenience only: a small JSON file holds the same buffer so
a restart does not erase the last 24 hours. The file is disposable — deleting
it loses nothing, and the log is not an analytics source (that is
``history_store``).
"""

from __future__ import annotations

import json
import logging
import os
import time
from collections import deque
from typing import Any

from ..const import (
    ACTIVITY_LOG_MAX_EVENTS,
    ACTIVITY_LOG_SAVE_INTERVAL_S,
    ACTIVITY_LOG_WINDOW_S,
)

_LOGGER = logging.getLogger(__name__)

# Event kinds the panel filters on.
KIND_MODE = "mode"
KIND_TARGET = "target"
KIND_SETPOINT = "setpoint"
KIND_REASON = "reason"
KIND_WINDOW = "window"
KIND_RHC = "rhc"
KIND_COMPRESSOR = "compressor"
KIND_COIL_DRY = "coil_dry"
KIND_PRICE = "price"
KIND_PRESENCE = "presence"
KIND_OVERRIDE = "override"
KIND_MOLD = "mold"
KIND_SENSOR = "sensor"

ALL_KINDS = (
    KIND_MODE,
    KIND_TARGET,
    KIND_SETPOINT,
    KIND_REASON,
    KIND_WINDOW,
    KIND_RHC,
    KIND_COMPRESSOR,
    KIND_COIL_DRY,
    KIND_PRICE,
    KIND_PRESENCE,
    KIND_OVERRIDE,
    KIND_MOLD,
    KIND_SENSOR,
)


# The activity kind renamed with the control mode: rows logged before the
# rename carry "mpc" and read back as RHC events.
_LEGACY_KINDS = {"mpc": KIND_RHC}


class ActivityLog:
    """24h rolling buffer of control-decision events, one JSON snapshot."""

    def __init__(self, path: str) -> None:
        self._path = path
        self._events: deque[dict[str, Any]] = deque()
        self._last_save = 0.0
        self._loaded = False
        self.dirty = False

    # ------------------------------------------------------------------ load

    def _ensure_loaded(self) -> None:
        """Read the persisted snapshot once, dropping anything past the window."""
        if self._loaded:
            return
        self._loaded = True
        try:
            with open(self._path) as f:
                stored = json.load(f)
        except FileNotFoundError:
            return
        except Exception:  # noqa: BLE001
            _LOGGER.debug("Activity log unreadable at %s, starting empty", self._path)
            return
        if not isinstance(stored, list):
            return
        cutoff = time.time() - ACTIVITY_LOG_WINDOW_S
        restored = 0
        for entry in stored:
            if not isinstance(entry, dict):
                continue
            ts = entry.get("ts")
            if not isinstance(ts, (int, float)) or ts < cutoff or ts > time.time() + 60:
                continue
            if not isinstance(entry.get("area_id"), str) or not isinstance(entry.get("kind"), str):
                continue
            entry["kind"] = _LEGACY_KINDS.get(entry["kind"], entry["kind"])
            self._events.append(entry)
            restored += 1
        if restored:
            _LOGGER.debug("Activity log restored %d events from the last 24 h", restored)

    # ----------------------------------------------------------------- write

    def record(
        self,
        area_id: str,
        ts: float,
        kind: str,
        message: str,
        data: dict[str, Any] | None = None,
    ) -> None:
        """Append one event, then trim the window and the size cap."""
        self._ensure_loaded()
        # The stored timestamp is the rounded comparison value: `since` filters
        # against what is kept, so a sub-decimal-second boundary can't drop an
        # event that record() was asked to place after it.
        ts = round(ts, 1)
        self._events.append(
            {
                "ts": ts,
                "area_id": area_id,
                "kind": kind,
                "message": message,
                "data": data or {},
            }
        )
        self._trim(ts)
        self.dirty = True

    def _trim(self, now: float) -> None:
        cutoff = now - ACTIVITY_LOG_WINDOW_S
        while self._events and self._events[0]["ts"] < cutoff:
            self._events.popleft()
        while len(self._events) > ACTIVITY_LOG_MAX_EVENTS:
            self._events.popleft()

    def save_if_due(self, now: float) -> bool:
        """Write the snapshot at most once per interval. Returns True on a write."""
        self._ensure_loaded()
        if not self.dirty or now - self._last_save < ACTIVITY_LOG_SAVE_INTERVAL_S:
            return False
        self._write(now)
        return True

    def flush(self, now: float | None = None) -> None:
        """Write the snapshot now, regardless of the interval."""
        self._write(now or time.time())

    def _write(self, now: float) -> None:
        self._last_save = now
        self.dirty = False
        directory = os.path.dirname(self._path)
        if directory:
            os.makedirs(directory, exist_ok=True)
        tmp = self._path + ".tmp"
        try:
            with open(tmp, "w") as f:
                json.dump(list(self._events), f)
            os.replace(tmp, self._path)
        except Exception:  # noqa: BLE001
            _LOGGER.debug("Activity log save failed", exc_info=True)

    def delete(self) -> None:
        """Drop everything (the feature was switched off, no data is kept)."""
        self._events.clear()
        self._loaded = True
        self.dirty = False
        try:
            os.remove(self._path)
        except FileNotFoundError:
            pass
        except Exception:  # noqa: BLE001
            _LOGGER.debug("Activity log delete failed", exc_info=True)

    def prune(self, area_ids: set[str]) -> None:
        """Drop events of rooms that no longer exist."""
        self._ensure_loaded()
        removed = [e for e in self._events if e["area_id"] not in area_ids]
        if not removed:
            return
        self._events = deque(e for e in self._events if e["area_id"] in area_ids)
        self.dirty = True

    def drop(self, area_id: str) -> None:
        """Drop the events of one removed room."""
        self._ensure_loaded()
        before = len(self._events)
        self._events = deque(e for e in self._events if e["area_id"] != area_id)
        if len(self._events) != before:
            self.dirty = True

    # ------------------------------------------------------------------- read

    def get(
        self,
        area_id: str | None = None,
        since: float | None = None,
        kind: str | None = None,
        limit: int | None = None,
    ) -> list[dict[str, Any]]:
        """Newest-first events, filtered by room, age and kind.

        ``limit=None`` returns everything the 24 h buffer holds; callers that
        hand the list to the panel pass an explicit cap. Stored timestamps are
        rounded to 0.1 s (see ``record``), so ``since`` is rounded the same way
        before comparing — an event recorded at `since` must survive the filter.
        """
        self._ensure_loaded()
        # A panel cached before the rename filters on the old kind value.
        kind = _LEGACY_KINDS.get(kind, kind) if kind else kind
        since = round(since, 1) if since is not None else None
        out: list[dict[str, Any]] = []
        for entry in reversed(self._events):
            if area_id and entry["area_id"] != area_id:
                continue
            if kind and entry["kind"] != kind:
                continue
            if since is not None and entry["ts"] < since:
                continue
            out.append(entry)
            if limit is not None and len(out) >= limit:
                break
        return out

    def count(self, area_id: str | None = None) -> int:
        self._ensure_loaded()
        if area_id is None:
            return len(self._events)
        return sum(1 for e in self._events if e["area_id"] == area_id)
