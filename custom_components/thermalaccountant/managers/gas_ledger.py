"""Immutable gas fuel accounting, separate from electric energy accounting."""

from __future__ import annotations

import time
from typing import Any


class GasLedger:
    """Append-only gas intervals with the price that applied when each closed.

    A rate edit never rewrites an existing interval. Totals are derived from
    frozen rows, so changing settings only changes later rows.
    """

    def __init__(self) -> None:
        self.rows: list[dict[str, Any]] = []
        self.dirty = False

    def record(
        self,
        source_id: str,
        gas_w: float,
        elapsed_s: float,
        *,
        rate_per_kwh: float | None,
        currency: str,
        now: float,
        basis: str,
    ) -> None:
        if gas_w <= 0 or elapsed_s <= 0:
            return
        kwh = gas_w * elapsed_s / 3_600_000.0
        day = time.strftime("%Y-%m-%d", time.localtime(now))
        last = self.rows[-1] if self.rows else None
        if (
            last is not None
            and last["source_id"] == source_id
            and last["day"] == day
            and last["rate_per_kwh"] == rate_per_kwh
            and last["currency"] == currency
            and last["basis"] == basis
            and abs(now - last["end"]) <= max(3600.0, elapsed_s * 3.0)
        ):
            last["end"] = now
            last["kwh"] += kwh
        else:
            self.rows.append(
                {
                    "source_id": source_id,
                    "day": day,
                    "start": now - elapsed_s,
                    "end": now,
                    "kwh": kwh,
                    "rate_per_kwh": rate_per_kwh,
                    "currency": currency,
                    "basis": basis,
                }
            )
        if len(self.rows) > 2000:
            self.rows = self.rows[-2000:]
        self.dirty = True

    def snapshot(self) -> dict[str, Any]:
        totals: dict[str, dict[str, Any]] = {}
        for row in self.rows:
            item = totals.setdefault(
                row["source_id"],
                {"kwh": 0.0, "cost": 0.0, "currency": row["currency"], "unpriced": False},
            )
            item["kwh"] += row["kwh"]
            if row["rate_per_kwh"] is None:
                item["unpriced"] = True
            else:
                item["cost"] += row["kwh"] * row["rate_per_kwh"]
        return {
            "source_totals": {
                key: {
                    "kwh": round(value["kwh"], 6),
                    "cost": round(value["cost"], 6),
                    "currency": value["currency"],
                    "unpriced": value["unpriced"],
                }
                for key, value in totals.items()
            },
            "recent": [
                {
                    **row,
                    "kwh": round(row["kwh"], 6),
                }
                for row in self.rows[-50:]
            ],
        }

    def to_dict(self) -> dict[str, Any]:
        return {"rows": list(self.rows)}

    def load(self, raw: Any) -> None:
        if isinstance(raw, dict) and isinstance(raw.get("rows"), list):
            self.rows = [dict(row) for row in raw["rows"] if isinstance(row, dict)]
