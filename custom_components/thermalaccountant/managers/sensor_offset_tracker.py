"""Learned calibration offsets between the temperature views of a room.

The room's truth is whatever its highest-priority fresh view says (see the
coordinator's multi-source resolution). Every other source is a view of that
truth: ``base + offset = truth``. The offset is the sum of a manual calibration
(stored on the room) and this slow EMA, fed only with simultaneous pairs where
both sides are fresh, so the loop calibrates instruments against the room's
truth view - a unit's reading carrying its learned head offset wherever one
exists. A room can name a reference instrument per
sensor ("calibrate from", stored on the room): the EMA then measures against
that sensor's corrected reading while it is fresh, falling back to the room's
truth when it is not.

Keyed by entity id: a sensor is the same instrument whichever room reads it.
"""

from __future__ import annotations

from ..const import SENSOR_OFFSET_ALPHA, SENSOR_OFFSET_MAX_K, SENSOR_OFFSET_MIN_N


class SensorOffsetTracker:
    """Per-entity EMA of ``truth - raw``, with persistence hooks."""

    def __init__(self) -> None:
        # {entity_id: [offset_c, n_observations]}
        self._offsets: dict[str, list[float]] = {}
        self.dirty = False

    def observe(self, entity_id: str, diff_c: float, max_diff: float | None = None) -> None:
        """Fold in one simultaneous (truth - raw) pair. Wild gaps are a different instrument, not drift.

        Temperature uses SENSOR_OFFSET_MAX_K; other groups pass their own unit
        scale so a ppm or percent correction is not clipped to degrees.
        """
        if abs(diff_c) > (SENSOR_OFFSET_MAX_K if max_diff is None else max_diff):
            return
        entry = self._offsets.get(entity_id)
        if entry is None:
            self._offsets[entity_id] = [diff_c * SENSOR_OFFSET_ALPHA, 1]
        else:
            entry[0] += SENSOR_OFFSET_ALPHA * (diff_c - entry[0])
            entry[1] += 1
        self.dirty = True

    def get(self, entity_id: str) -> float:
        """Learned offset in °C, 0.0 until enough observations back it."""
        entry = self._offsets.get(entity_id)
        if entry is None or entry[1] < SENSOR_OFFSET_MIN_N:
            return 0.0
        return entry[0]

    def peek(self, entity_id: str) -> float:
        """Current EMA value in °C regardless of the confidence gate - display only, never control."""
        entry = self._offsets.get(entity_id)
        return entry[0] if entry else 0.0

    def count(self, entity_id: str) -> int:
        entry = self._offsets.get(entity_id)
        return int(entry[1]) if entry else 0

    def clear(self, entity_id: str) -> bool:
        """Drop one instrument's learned offset (panel reset). True when something was there."""
        had = self._offsets.pop(entity_id, None) is not None
        if had:
            self.dirty = True
        return had

    def prune(self, known_entities: set[str]) -> None:
        """Drop offsets for entities no longer configured in any room."""
        stale = [eid for eid in self._offsets if eid not in known_entities]
        for eid in stale:
            del self._offsets[eid]
        if stale:
            self.dirty = True

    def get_state(self) -> dict:
        return {eid: [round(float(v[0]), 3), int(v[1])] for eid, v in self._offsets.items()}

    def load_state(self, data: dict | None) -> None:
        """Restore persisted offsets, skipping malformed entries."""
        self._offsets = {}
        for eid, value in (data or {}).items():
            if not isinstance(value, list) or len(value) != 2:
                continue
            try:
                self._offsets[str(eid)] = [float(value[0]), int(value[1])]
            except (TypeError, ValueError):
                continue
