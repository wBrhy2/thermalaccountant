"""Persisted outbound notification queue driven by the existing time tick.

Logical sequences enqueue delivery records together with their state change.
A reboot loses no pending work; the next tick retries due records with a
bounded timeout.  Phone pushes are retried with backoff; the sidebar
persistent notification is the durable fallback.
"""

from __future__ import annotations

import time
from typing import Any

MAX_ATTEMPTS = 5
BACKOFF_S = (60.0, 300.0, 900.0, 1800.0)
MAX_AGE_S = 4 * 3600


def _f(value: Any, default: float = 0.0) -> float:
    if isinstance(value, bool):
        return default
    try:
        return float(value)
    except (TypeError, ValueError):
        return default


class DeliveryManager:
    """Persist notification intents and their retry schedule."""

    def __init__(self) -> None:
        self._entries: dict[str, dict[str, Any]] = {}
        self._delivered_ids: dict[str, float] = {}
        self.dirty = False

    def load_state(self, state: Any) -> None:
        if not isinstance(state, dict):
            return
        entries = state.get("entries")
        if isinstance(entries, dict):
            self._entries = {}
            for key, raw in entries.items():
                if not isinstance(key, str) or not isinstance(raw, dict):
                    continue
                entry = dict(raw)
                entry["id"] = key
                entry["attempts"] = int(_f(entry.get("attempts")))
                entry["created_at"] = _f(entry.get("created_at"))
                entry["next_attempt_at"] = _f(entry.get("next_attempt_at"), entry["created_at"])
                entry["targets"] = [str(target) for target in entry.get("targets") or [] if target]
                self._entries[key] = entry
        delivered = state.get("delivered")
        if isinstance(delivered, dict):
            self._delivered_ids = {
                str(key): _f(value)
                for key, value in delivered.items()
                if isinstance(key, str) and isinstance(value, (int, float))
            }

    def to_dict(self) -> dict[str, Any]:
        return {
            "version": 1,
            "entries": self._entries,
            "delivered": self._delivered_ids,
        }

    def pending(self) -> list[dict[str, Any]]:
        return [dict(entry) for entry in sorted(self._entries.values(), key=lambda row: row.get("created_at", 0.0))]

    def get(self, entry_id: str) -> dict[str, Any] | None:
        entry = self._entries.get(entry_id)
        return dict(entry) if entry is not None else None

    def enqueue(self, entry: dict[str, Any], now: float | None = None) -> dict[str, Any]:
        now = time.time() if now is None else now
        entry_id = str(entry.get("id") or "")
        if not entry_id:
            raise ValueError("delivery entry requires an id")
        existing = self._entries.get(entry_id)
        if existing is not None:
            # A duplicate enqueue for the same logical event keeps the original
            # record rather than resetting its attempt history.
            return dict(existing)
        if entry_id in self._delivered_ids:
            return {"id": entry_id, "status": "delivered", "skipped": True}
        record = dict(entry)
        record["id"] = entry_id
        record.setdefault("kind", "notice")
        record.setdefault("title", "ThermalAccountant")
        record.setdefault("message", "")
        record.setdefault("notification_id", entry_id)
        record["targets"] = [str(target) for target in record.get("targets") or [] if target]
        record.setdefault("data", {})
        record["attempts"] = 0
        record["created_at"] = float(record.get("created_at") or now)
        record["next_attempt_at"] = now
        record["status"] = "pending"
        record["last_error"] = ""
        self._entries[entry_id] = record
        self.dirty = True
        return dict(record)

    def due(self, now: float | None = None, limit: int = 4) -> list[dict[str, Any]]:
        now = time.time() if now is None else now
        due_entries = [entry for entry in self._entries.values() if _f(entry.get("next_attempt_at")) <= now]
        due_entries.sort(
            key=lambda row: (_f(row.get("next_attempt_at")), _f(row.get("created_at")), str(row.get("id")))
        )
        return [dict(entry) for entry in due_entries[: max(0, int(limit))]]

    def cancel(self, entry_id: str) -> dict[str, Any] | None:
        entry = self._entries.pop(entry_id, None)
        if entry is not None:
            self.dirty = True
            return dict(entry)
        return None

    def cancel_matching(self, *, kind: str | None = None, source_id: str | None = None) -> list[dict[str, Any]]:
        removed: list[dict[str, Any]] = []
        for entry_id, entry in list(self._entries.items()):
            if kind is not None and entry.get("kind") != kind:
                continue
            if source_id is not None and entry.get("source_id") != source_id:
                continue
            removed.append(entry)
            del self._entries[entry_id]
        if removed:
            self.dirty = True
        return removed

    def mark_delivered(self, entry_id: str, now: float | None = None) -> None:
        now = time.time() if now is None else now
        entry = self._entries.pop(entry_id, None)
        if entry is not None:
            self._delivered_ids[entry_id] = now
            self.dirty = True
        self.prune(now)

    def set_persistent_created(self, entry_id: str, created: bool = True) -> None:
        entry = self._entries.get(entry_id)
        if entry is not None and not entry.get("persistent_created"):
            entry["persistent_created"] = bool(created)
            self.dirty = True

    def mark_failed(self, entry_id: str, error: str, now: float | None = None) -> int:
        now = time.time() if now is None else now
        entry = self._entries.get(entry_id)
        if entry is None:
            return 0
        attempts = int(_f(entry.get("attempts"))) + 1
        entry["attempts"] = attempts
        entry["last_error"] = str(error or "delivery_failed")
        entry["next_attempt_at"] = now + BACKOFF_S[min(attempts - 1, len(BACKOFF_S) - 1)]
        self.dirty = True
        return attempts

    def prune(self, now: float | None = None) -> None:
        now = time.time() if now is None else now
        cutoff = now - 7 * 86400
        for entry_id in [key for key, at in self._delivered_ids.items() if at < cutoff]:
            del self._delivered_ids[entry_id]
        for entry_id in [key for key, entry in self._entries.items() if now - _f(entry.get("created_at")) > MAX_AGE_S]:
            del self._entries[entry_id]
            self.dirty = True
