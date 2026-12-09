"""Archive replay: dev/replay_model.py feeds the EKF exactly as the live batcher would."""

from __future__ import annotations

import csv
import importlib.util
import math
import time
from datetime import datetime, timedelta
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]

spec = importlib.util.spec_from_file_location("replay_model", ROOT / "dev" / "replay_model.py")
assert spec and spec.loader
replay_model = importlib.util.module_from_spec(spec)
spec.loader.exec_module(replay_model)

FIELDS = [
    "timestamp",
    "room_temp",
    "outdoor_temp",
    "target_temp",
    "mode",
    "predicted_temp",
    "window_open",
    "heating_power",
    "model_power",
    "model_solar",
    "model_residual",
    "model_occupancy",
    "model_rebound",
]


def _rows(start: float, n: int, poison: tuple[int, int] | None = None) -> list[dict]:
    T = 19.0
    rows = []
    for i in range(n):
        ts = start + i * 180.0
        tout = -8.0 + 3.0 * math.sin(i / 40.0)
        mode = "heating" if T < 19.0 else "idle"
        power = 0.5 if mode == "heating" else 0.0
        heated = 0.02 if mode == "heating" else 0.0
        T = max(12.0, min(24.0, T + 0.02 * (tout - T) + heated))
        bad = poison is not None and poison[0] <= i < poison[1]
        rows.append(
            {
                "timestamp": f"{ts:.0f}",
                "room_temp": f"{T - (5.0 if bad else 0.0):.2f}",
                "outdoor_temp": f"{tout:.2f}",
                "target_temp": "20.0",
                "mode": "cooling" if bad else mode,
                "predicted_temp": f"{T + 0.05:.2f}",
                "window_open": "0",
                "heating_power": "50" if mode == "heating" else "0",
                "model_power": f"{power if mode == 'heating' else 0.0}",
                "model_solar": "0.10",
                "model_residual": "0",
                "model_occupancy": "0",
                "model_rebound": "0",
            }
        )
    return rows


def _write(path: Path, rows: list[dict]) -> None:
    with path.open("w", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=FIELDS)
        w.writeheader()
        w.writerows(rows)


def test_load_rows_merges_and_dedupes(tmp_path: Path):
    start = time.time() - 3 * 86400
    hist = _rows(start, 200)
    detail = _rows(start + 200 * 180.0, 100)
    _write(tmp_path / "a_history.csv", hist)
    _write(tmp_path / "a_detail.csv", detail)
    rows = replay_model.load_rows(tmp_path / "a_history.csv", tmp_path / "a_detail.csv")
    assert len(rows) == 300
    assert [float(r["timestamp"]) for r in rows] == sorted(float(r["timestamp"]) for r in rows)


def test_drop_days_removes_only_poisoned_learning_rows(tmp_path: Path):
    # Midnight anchored with the poison window at 2.4 h..12 h: it stays inside one
    # calendar day whatever the wall clock or DST does. The old now-3d anchor let
    # the 14.4 h..28.8 h window straddle midnight depending on run time.
    midnight = (datetime.now() - timedelta(days=3)).replace(hour=0, minute=0, second=0, microsecond=0)
    start = midnight.timestamp()
    rows = _rows(start, 3 * 288, poison=(48, 240))
    _write(tmp_path / "b_history.csv", rows)
    loaded = replay_model.load_rows(tmp_path / "b_history.csv", None)
    bad_day = datetime.fromtimestamp(start + 48 * 180.0).date().isoformat()
    kept, stats = replay_model.filter_rows(loaded, {bad_day}, {})
    assert stats["dropped"] >= 240 - 48  # at least every poisoned row sat on that day
    modes = {(r.get("mode") or "") for r in kept}
    assert "cooling" not in modes  # the whole poisoned cooling day is gone


def test_replay_trains_then_resyncs_across_gaps():
    mod = replay_model.load_thermal_model(ROOT)
    start = time.time() - 86400
    rows = _rows(start, 60)
    est, day_err = replay_model.replay(mod, rows)
    assert est._n_updates > 0
    assert est._x[0] == pytest.approx(float(rows[-1]["room_temp"]), abs=0.6)
    assert day_err  # per-day error series for the suspect table

    # A 60-minute outage mid-rows must resync, not learn the teleport
    gapped = [dict(r) for r in rows]
    for r in gapped[-5:]:
        r["timestamp"] = str(float(r["timestamp"]) + 3600.0)
    est2, _ = replay_model.replay(mod, gapped)
    assert est2._n_updates < est._n_updates + 5


def test_override_export_interpolation(tmp_path: Path):
    p = tmp_path / "export.csv"
    p.write_text(
        "Last Seen,State\n"
        "2023-11-14T22:13:20Z,10.0\n"
        "2023-11-14T22:23:20Z,20.0\n"
    )
    series = replay_model.parse_override_export(p)
    assert len(series) == 2
    assert series[0][1] == 10.0
    mid = replay_model._interp(series, series[0][0] + 300)
    assert mid == pytest.approx(15.0)


def test_emit_json_shape_roundtrips():
    mod = replay_model.load_thermal_model(ROOT)
    est, _ = replay_model.replay(mod, _rows(time.time() - 86400, 80))
    node = est.to_dict()
    for key in ("x", "P", "n_updates", "n_idle", "n_heating", "ekf_version"):
        assert key in node
