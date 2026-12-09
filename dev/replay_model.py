#!/usr/bin/env python3
"""Rebuild a ThermalAccountant thermal model from the history archive, as if it lived the data.

ThermalAccountant's training journal is the analytics archive itself: the CSVs under
``.storage/thermalaccountant_history/`` carry every input the EKF consumed (mode, signed
delivered power, solar behind the covers, residual, occupancy, rebound) and the
truth it was fed (room_temp, outdoor_temp), one row per learned batch. This
script replays those rows into a fresh filter - optionally with bad days dropped
or a day's temperature replaced from another sensor's export - and reports what
the model *would have been*, or emits the JSON node to restore it by hand.

Typical use after discovering a poisoned stretch (contaminated sensor feed):

    # 1. Copy the room's CSVs off the HA box
    scp ha:/config/.storage/thermalaccountant_history/dining_room_*.csv ./archive/

    # 2. Replay everything, dropping the bad weekend
    python3 dev/replay_model.py --area dining_room --archive-dir ./archive \
        --drop-days 2026-12-01,2026-12-02

    # 3. Or rebuild that weekend from the *true* sensor instead: export the
    #    sensor's history from the HA history UI as CSV first
    python3 dev/replay_model.py --area dining_room --archive-dir ./archive \
        --temp-override 2026-12-01:true-export.csv,2026-12-02:true-export.csv

    # 4. Apply: stop HA, replace .storage/thermalaccountant data["thermal_data"][area]
    #    with the --emit-json output, start HA. Nothing here writes to a
    #    running Home Assistant.

Replay fidelity:
- Only rows with a parsed model_power are fed: blank model_* rows are exactly
  the cycles live training skipped, and the skipping is reproduced honestly.
- Gaps longer than --gap-minutes replay as a resync (temperature seed, no
  learning), matching the coordinator restart path.
- model_rebound replays from the column where present; archives from before
  the column existed feed 0 (older beta_f drift, accepted).
- k_window learns from window-open rows; residual_scale/tau belong to separate
  coordinator learners and are not replayed - they re-converge live.

Stdlib only: a minimal ``homeassistant`` stub lets the integration's pure
thermal_model import without an install. Run from a checkout of this repo, or
point --repo-root at one.
"""

from __future__ import annotations

import argparse
import csv
import importlib.util
import json
import sys
import types
from datetime import datetime
from pathlib import Path

# ---------------------------------------------------------------------------
# Standalone import of the integration's filter
# ---------------------------------------------------------------------------


def load_thermal_model(repo_root: Path):
    """Import ``custom_components.thermalaccountant.control.thermal_model`` without Home Assistant."""

    class _Any:
        def __getattr__(self, name):  # Platform.SENSOR and friends resolve to their name
            return name

    ha = types.ModuleType("homeassistant")
    ha_const = types.ModuleType("homeassistant.const")
    ha_const.Platform = _Any()
    ha_core = types.ModuleType("homeassistant.core")

    class Context:
        def __init__(self, *a, **k):
            pass

    ha_core.Context = Context
    sys.modules.setdefault("homeassistant", ha)
    sys.modules.setdefault("homeassistant.const", ha_const)
    sys.modules.setdefault("homeassistant.core", ha_core)

    pkg_root = repo_root / "custom_components" / "thermalaccountant"
    parent = types.ModuleType("rmstandalone")
    parent.__path__ = [str(pkg_root)]
    sys.modules["rmstandalone"] = parent
    control = types.ModuleType("rmstandalone.control")
    control.__path__ = [str(pkg_root / "control")]
    sys.modules["rmstandalone.control"] = control

    spec = importlib.util.spec_from_file_location(
        "rmstandalone.control.thermal_model", str(pkg_root / "control" / "thermal_model.py")
    )
    if spec is None or spec.loader is None:
        raise RuntimeError(f"cannot load thermal_model.py from {pkg_root}")
    mod = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = mod
    try:
        spec.loader.exec_module(mod)
    except ImportError as exc:  # const.py grew a dependency the stub does not cover
        raise RuntimeError(f"stub incomplete for const.py/thermal_model.py: {exc}") from exc
    return mod


# ---------------------------------------------------------------------------
# Archive
# ---------------------------------------------------------------------------

MODES = ("heating", "cooling", "idle")


def _f(row: dict, key: str) -> float | None:
    v = (row.get(key) or "").strip()
    if v == "":
        return None
    try:
        return float(v)
    except ValueError:
        return None


def _read(path: Path) -> list[dict]:
    with path.open(newline="") as fh:
        return [r for r in csv.DictReader(fh) if _f(r, "timestamp") is not None]


def load_rows(history_csv: Path, detail_csv: Path | None) -> list[dict]:
    """Chronological EKF inputs: archive buckets, then the finer detail file from its start."""
    rows = _read(history_csv) if history_csv.exists() else []
    detail = _read(detail_csv) if detail_csv and detail_csv.exists() else []
    if detail:
        first_detail = min(float(r["timestamp"]) for r in detail)
        rows = [r for r in rows if float(r["timestamp"]) < first_detail]
        rows += detail
    rows.sort(key=lambda r: float(r["timestamp"]))
    return rows


def filter_rows(
    rows: list[dict],
    drop_days: set[str],
    overrides: dict[str, list[tuple[float, float]]],
) -> tuple[list[dict], dict]:
    """Apply --drop-days and --temp-override; return (rows, counts)."""
    stats = {"dropped": 0, "overridden": 0}
    out: list[dict] = []
    for row in rows:
        ts = float(row["timestamp"])
        day = datetime.fromtimestamp(ts).date().isoformat()
        if day in drop_days and (row.get("model_power") or "").strip():
            stats["dropped"] += 1
            continue
        series = overrides.get(day)
        if series and (row.get("room_temp") or "").strip() != "":
            new_val = _interp(series, ts)
            if new_val is not None:
                row = dict(row)
                row["room_temp"] = f"{new_val:.2f}"
                stats["overridden"] += 1
        out.append(row)
    return out, stats


def _interp(series: list[tuple[float, float]], ts: float) -> float | None:
    """Linear interpolation over a sorted (epoch, celsius) export series."""
    if not series:
        return None
    if ts <= series[0][0]:
        return series[0][1]
    if ts >= series[-1][0]:
        return series[-1][1]
    lo, hi = 0, len(series) - 1
    while hi - lo > 1:
        mid = (lo + hi) // 2
        if series[mid][0] <= ts:
            lo = mid
        else:
            hi = mid
    (t0, v0), (t1, v1) = series[lo], series[hi]
    if t1 == t0:
        return v0
    return v0 + (v1 - v0) * (ts - t0) / (t1 - t0)


def parse_override_export(path: Path) -> list[tuple[float, float]]:
    """Parse a HA history export CSV into (epoch, celsius), tolerant of column naming."""
    with path.open(newline="") as fh:
        reader = csv.DictReader(fh)
        cols = {(c or "").strip().lower(): c for c in reader.fieldnames or []}
        tcol = next((cols[k] for k in ("last seen", "last_changed", "time", "timestamp") if k in cols), None)
        vcol = next((cols[k] for k in ("state", "value", "temperature") if k in cols), None)
        if not tcol or not vcol:
            raise ValueError(f"{path}: no recognizable time/state columns in {sorted(cols)}")
        series = []
        for row in reader:
            try:
                ts = datetime.fromisoformat(row[tcol].replace("Z", "+00:00")).timestamp()
                val = float(row[vcol])
            except (ValueError, TypeError):
                continue
            series.append((ts, val))
    series.sort()
    return series


# ---------------------------------------------------------------------------
# Replay
# ---------------------------------------------------------------------------


def replay(mod, rows: list[dict], gap_minutes: float = 15.0):
    """Feed EKF-shaped rows into a fresh filter; returns (estimator, per-day mean errors)."""
    est = mod.ThermalEKF()
    modes_seen = {(r.get("mode") or "").strip() for r in rows}
    est.set_applicable_modes("heating" in modes_seen, "cooling" in modes_seen)

    last_fed: float | None = None
    synced = False
    was_window = False
    day_err: dict[str, list[float]] = {}

    for row in rows:
        ts = float(row["timestamp"])
        day = datetime.fromtimestamp(ts).date().isoformat()
        pred, rt = _f(row, "predicted_temp"), _f(row, "room_temp")
        if pred is not None and rt is not None:
            day_err.setdefault(day, []).append(abs(pred - rt))
        if rt is None or _f(row, "outdoor_temp") is None:
            continue
        t_out = _f(row, "outdoor_temp")

        window_open = (row.get("window_open") or "").strip() in ("1", "True", "true", "on")
        if window_open:
            # Mirror the batcher: window-open cycles flush and track, never learn RC params
            last_fed = None
            est.update_window_open(rt, t_out, 5.0, learn_k_window=(_f(row, "model_residual") or 0.0) == 0.0)
            was_window = True
            continue
        if was_window:
            last_fed = ts
            synced = True
            was_window = False

        power = _f(row, "model_power")
        mode = (row.get("mode") or "").strip()
        if power is None or mode not in MODES:
            continue  # a cycle live training skipped: reproduce the skip

        dt_min = 0.0 if last_fed is None else (ts - last_fed) / 60.0
        last_fed = ts
        if not synced or dt_min <= 0 or dt_min > gap_minutes:
            est.sync_temperature(rt)  # startup or a long outage: seed, never learn a teleport
            synced = True
            continue

        est.update(
            rt,
            t_out,
            mode,
            dt_min,
            power_fraction=abs(power),
            q_solar=_f(row, "model_solar") or 0.0,
            q_residual=_f(row, "model_residual") or 0.0,
            q_occupancy=_f(row, "model_occupancy") or 0.0,
            q_rebound=_f(row, "model_rebound"),
        )
    return est, day_err


# ---------------------------------------------------------------------------
# Reporting
# ---------------------------------------------------------------------------

PARAMS = ("T", "alpha", "beta_h", "beta_c", "beta_s", "beta_o")


def compare_lines(est, current: dict | None) -> list[str]:
    x = list(est._x[: len(PARAMS)])
    lines = []
    if current:
        cx = current.get("x") or []
        lines.append(f"{'param':<8}{'replayed':>12}{'live':>12}{'delta':>10}")
        for i, name in enumerate(PARAMS):
            now = x[i] if i < len(x) else float("nan")
            was = cx[i] if i < len(cx) else float("nan")
            lines.append(f"{name:<8}{now:>12.4f}{was:>12.4f}{now - was:>10.4f}")
    else:
        lines.append("replayed parameters: " + ", ".join(f"{n}={v:.4f}" for n, v in zip(PARAMS, x)))
    lines.append(
        f"counters: updates={est._n_updates} idle={est._n_idle} heating={est._n_heating} cooling={est._n_cooling}"
    )
    ready = est._n_idle >= 60 and est._n_heating >= 20
    lines.append(
        "RHC gates: "
        f"idle {est._n_idle}/60, heating {est._n_heating}/20, cooling {est._n_cooling}/20 -> "
        + ("sample gates pass; full RHC also needs prediction std under 0.5 K"
           if ready else "stand-in clamp stays (sample gates not met)")
    )
    lines.append(f"confidence: {est.confidence:.2f}")
    return lines


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Rebuild a ThermalAccountant thermal model from the history archive")
    ap.add_argument("--area", required=True, help="area_id of the room")
    ap.add_argument("--archive-dir", required=True, type=Path, help="directory with the room's *_history.csv / *_detail.csv")
    ap.add_argument("--repo-root", type=Path, default=Path(__file__).resolve().parents[1])
    ap.add_argument("--drop-days", default="", help="comma list of YYYY-MM-DD to remove from the replay")
    ap.add_argument("--temp-override", default="", help="day:export.csv[,...] replacing room_temp for those days")
    ap.add_argument("--current-json", type=Path, default=None, help="file with the live thermal_data node to diff against")
    ap.add_argument("--gap-minutes", type=float, default=15.0)
    ap.add_argument("--emit-json", action="store_true", help="print the replacement thermal_data JSON node")
    args = ap.parse_args(argv)

    history = args.archive_dir / f"{args.area}_history.csv"
    detail = args.archive_dir / f"{args.area}_detail.csv"
    if not history.exists() and not detail.exists():
        print(f"no archive CSVs for area '{args.area}' in {args.archive_dir}", file=sys.stderr)
        return 2

    rows = load_rows(history, detail)
    drop = {d.strip() for d in args.drop_days.split(",") if d.strip()}
    overrides: dict[str, list[tuple[float, float]]] = {}
    for spec_str in filter(None, (s.strip() for s in args.temp_override.split(","))):
        day, _, path = spec_str.partition(":")
        overrides[day] = parse_override_export(Path(path))

    rows, stats = filter_rows(rows, drop, overrides)
    mod = load_thermal_model(args.repo_root)
    est, day_err = replay(mod, rows, gap_minutes=args.gap_minutes)

    current = None
    if args.current_json:
        current = json.loads(args.current_json.read_text())
        if isinstance(current, dict) and "x" not in current and args.area in current:
            current = current[args.area]

    print(f"rows: {len(rows)} replayed (dropped {stats['dropped']}, overridden {stats['overridden']})")
    for line in compare_lines(est, current):
        print(line)
    worst = sorted(((sum(v) / len(v), d, len(v)) for d, v in day_err.items() if len(v) >= 6), reverse=True)[:8]
    if worst:
        print("suspect days (mean |room - predicted| °C, worst 8):")
        for mean_err, day, n in worst:
            flag = "  <-- suspicious" if mean_err > 1.0 else ""
            print(f"  {day}: {mean_err:.2f} over {n} samples{flag}")
    if args.emit_json:
        json.dump(est.to_dict(), sys.stdout, indent=2, sort_keys=True)
        print()
    return 0


if __name__ == "__main__":
    sys.exit(main())
