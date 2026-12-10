"""Per-room joules ledger (complexity level 5 era, plan §B6).

The model reasons in temperature rates; the ledger restates the same flows as
energy so "in" and "out" can be audited against each other instead of both
being absorbed into whatever keeps the temperature curve fitting:

    delivered + gains + interior in - envelope out = d(stored heat)

Each cycle integrates the model's own terms through the room's effective
capacitance C_ref (Wh/K) - the same constant that turns the user's W/K
boundary nominals into the filter's per-hour rates. The daily residual of the
identity is a conservation check on the learned model (and on C_ref), never a
control input: a room whose channels disagree with physics shows up here
before it shows up as a comfort complaint.

Persistence rides in the settings document (same doctrine as the ancillary
duty state): last ~14 daily rows per room, dropped silently when unreadable.
"""

from __future__ import annotations

import time
from typing import Any

LEDGER_HISTORY_DAYS = 14
_SECONDS_PER_DAY = 86400


class EnergyLedger:
    """Daily Wh accumulators per room: device, gains, envelope, interior, stored."""

    _FIELDS = ("device_wh", "gain_wh", "envelope_wh", "interior_wh", "stored_wh")

    def __init__(self) -> None:
        # {area: {iso_day: {field: Wh}}}
        self._rows: dict[str, dict[str, dict[str, float]]] = {}
        self.dirty = False

    # ---------------------------------------------------------------- sample

    def sample(
        self,
        area_id: str,
        *,
        now: float,
        dt_h: float,
        c_ref_wh_k: float,
        t_room: float | None,
        t_prev: float | None,
        t_outdoor: float | None,
        alpha_per_h: float | None,
        delivered_wh_per_h: float = 0.0,
        gains_wh_per_h: float = 0.0,
        interior_wh_per_h: float = 0.0,
    ) -> None:
        """Accumulate one cycle. Missing model/temperature inputs skip the cycle:
        an idle count beats a wrong one, and the day is still comparable.
        """
        if t_room is None or t_prev is None or dt_h <= 0 or c_ref_wh_k <= 0:
            return
        day = time.strftime("%Y-%m-%d", time.localtime(now))
        row = self._rows.setdefault(area_id, {}).setdefault(day, dict.fromkeys(self._FIELDS, 0.0))
        row["device_wh"] += delivered_wh_per_h * dt_h
        row["gain_wh"] += gains_wh_per_h * dt_h
        if t_outdoor is not None and alpha_per_h is not None:
            row["envelope_wh"] += alpha_per_h * c_ref_wh_k * (t_room - t_outdoor) * dt_h
        row["interior_wh"] += interior_wh_per_h * dt_h
        row["stored_wh"] += c_ref_wh_k * (t_room - t_prev)
        self.dirty = True

    # --------------------------------------------------------------- report

    def snapshot(self, area_id: str, now: float | None = None) -> dict[str, Any] | None:
        """Today's running totals with the conservation residual, plus history."""
        days = self._rows.get(area_id)
        if not days:
            return None
        today = time.strftime("%Y-%m-%d", time.localtime(now if now is not None else time.time()))
        row = days.get(today)
        if row is None:
            # Night boundary: report the most recent day instead.
            latest = max(days)
            row = days[latest]
            today = latest
        in_wh = row["device_wh"] + row["gain_wh"] + row["interior_wh"]
        return {
            "day": today,
            "device_wh": round(row["device_wh"], 1),
            "gain_wh": round(row["gain_wh"], 1),
            "interior_wh": round(row["interior_wh"], 1),
            "envelope_wh": round(row["envelope_wh"], 1),
            "stored_wh": round(row["stored_wh"], 1),
            "residual_wh": round(in_wh - row["envelope_wh"] - row["stored_wh"], 1),
            "history": [
                {"day": day, **{k: round(v, 1) for k, v in sorted(vals.items())}}
                for day, vals in sorted(days.items())
            ][-LEDGER_HISTORY_DAYS:],
        }

    # ------------------------------------------------------------ persistence

    def to_dict(self) -> dict[str, Any]:
        return {area: dict(days) for area, days in self._rows.items()}

    def load_state(self, data: Any) -> None:
        if not isinstance(data, dict):
            return
        for area, days in data.items():
            if not isinstance(days, dict):
                continue
            clean: dict[str, dict[str, float]] = {}
            for day, row in days.items():
                if not isinstance(day, str) or not isinstance(row, dict):
                    continue
                if not all(isinstance(row.get(f), (int, float)) for f in self._FIELDS):
                    continue
                clean[day] = {f: float(row[f]) for f in self._FIELDS}
            if clean:
                self._rows[area] = clean

    def prune(self, now: float | None = None) -> None:
        cutoff = int((now if now is not None else time.time()) - LEDGER_HISTORY_DAYS * _SECONDS_PER_DAY)
        for days in self._rows.values():
            keep = {
                day: row
                for day, row in days.items()
                if int(time.mktime(time.strptime(day, "%Y-%m-%d"))) + _SECONDS_PER_DAY > cutoff
            }
            if len(keep) != len(days):
                days.clear()
                days.update(keep)

    def remove_room(self, area_id: str) -> None:
        if self._rows.pop(area_id, None) is not None:
            self.dirty = True
