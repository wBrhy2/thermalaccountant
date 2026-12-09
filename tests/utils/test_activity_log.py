"""Tests for the rolling control-decision activity log."""

from __future__ import annotations

import json
import time

from custom_components.thermalaccountant.const import ACTIVITY_LOG_MAX_EVENTS
from custom_components.thermalaccountant.utils.activity_log import (
    KIND_MODE,
    KIND_TARGET,
    ActivityLog,
)


def test_records_and_returns_newest_first(tmp_path) -> None:
    log = ActivityLog(str(tmp_path / "a.json"))
    now = time.time()
    log.record("living", now, KIND_MODE, "idle → heating")
    log.record("bed", now + 1, KIND_TARGET, "20.0 → 25.0 °C")
    out = log.get()
    assert [e["kind"] for e in out] == [KIND_TARGET, KIND_MODE]
    assert out[1]["data"] == {}


def test_filters_by_room_kind_since_limit(tmp_path) -> None:
    log = ActivityLog(str(tmp_path / "a.json"))
    now = time.time()
    log.record("living", now, KIND_MODE, "a")
    log.record("bed", now + 1, KIND_MODE, "b")
    log.record("living", now + 2, KIND_TARGET, "c")
    assert [e["message"] for e in log.get(area_id="living")] == ["c", "a"]
    assert [e["message"] for e in log.get(kind=KIND_MODE)] == ["b", "a"]
    assert [e["message"] for e in log.get(since=now + 1)] == ["c", "b"]
    assert len(log.get(limit=1)) == 1


def test_window_and_size_cap(tmp_path) -> None:
    log = ActivityLog(str(tmp_path / "a.json"))
    now = time.time()
    log.record("living", now - 30 * 3600, KIND_MODE, "too old")
    log.record("living", now, KIND_MODE, "fresh")
    assert [e["message"] for e in log.get()] == ["fresh"]

    big = ActivityLog(str(tmp_path / "big.json"))
    for i in range(ACTIVITY_LOG_MAX_EVENTS + 50):
        big.record("r", now + i * 0.001, KIND_MODE, str(i))
    assert len(big.get()) == ACTIVITY_LOG_MAX_EVENTS
    # The newest survived, the oldest overflow was dropped.
    assert big.get()[0]["message"] == str(ACTIVITY_LOG_MAX_EVENTS + 49)


def test_save_and_load_roundtrip(tmp_path) -> None:
    path = str(tmp_path / "a.json")
    log = ActivityLog(path)
    now = time.time()
    log.record("living", now, KIND_MODE, "idle → heating", {"power": 80})
    log.flush(now)
    assert json.loads(open(path).read())[0]["data"] == {"power": 80}

    restored = ActivityLog(path)
    assert [e["message"] for e in restored.get()] == ["idle → heating"]
    assert restored.get()[0]["data"] == {"power": 80}


def test_load_drops_stale_and_broken_entries(tmp_path) -> None:
    path = str(tmp_path / "a.json")
    now = time.time()
    with open(path, "w") as f:
        json.dump(
            [
                {"ts": now - 30 * 3600, "area_id": "old", "kind": "mode", "message": "gone", "data": {}},
                {"ts": now, "area_id": "new", "kind": "mode", "message": "kept", "data": {}},
                {"ts": "bad"},
                "not-a-dict",
            ],
            f,
        )
    log = ActivityLog(path)
    assert [e["message"] for e in log.get()] == ["kept"]


def test_load_tolerates_corrupt_file(tmp_path) -> None:
    path = str(tmp_path / "a.json")
    with open(path, "w") as f:
        f.write("{not json")
    log = ActivityLog(path)
    assert log.get() == []
    log.record("r", time.time(), KIND_MODE, "works")
    assert log.count() == 1


def test_save_throttled_until_due(tmp_path) -> None:
    from custom_components.thermalaccountant.const import ACTIVITY_LOG_SAVE_INTERVAL_S

    log = ActivityLog(str(tmp_path / "a.json"))
    now = time.time()
    log.record("living", now, KIND_MODE, "x")
    assert log.save_if_due(now) is True  # dirty past the interval: it writes
    assert log.save_if_due(now + 1) is False  # nothing new to write
    log.record("living", now + 1, KIND_MODE, "y")
    assert log.save_if_due(now + 1) is False  # interval not reached
    assert log.save_if_due(now + ACTIVITY_LOG_SAVE_INTERVAL_S + 2) is True


def test_clean_write_leaves_no_tmp(tmp_path) -> None:
    log = ActivityLog(str(tmp_path / "a.json"))
    log.record("living", time.time(), KIND_MODE, "x")
    log.flush(time.time())
    assert (tmp_path / "a.json").exists()
    assert not (tmp_path / "a.json.tmp").exists()


def test_prune_and_drop(tmp_path) -> None:
    log = ActivityLog(str(tmp_path / "a.json"))
    now = time.time()
    for area in ("a", "b", "c"):
        log.record(area, now, KIND_MODE, area)
    log.prune({"a", "c"})
    assert sorted(e["area_id"] for e in log.get()) == ["a", "c"]
    log.drop("a")
    assert [e["area_id"] for e in log.get()] == ["c"]


def test_delete_empties_and_removes_file(tmp_path) -> None:
    path = str(tmp_path / "a.json")
    log = ActivityLog(path)
    log.record("a", time.time(), KIND_MODE, "x")
    log.flush(time.time())
    log.delete()
    assert not (tmp_path / "a.json").exists()
    assert log.get() == []


def test_count(tmp_path) -> None:
    log = ActivityLog(str(tmp_path / "a.json"))
    now = time.time()
    log.record("a", now, KIND_MODE, "x")
    log.record("b", now, KIND_MODE, "y")
    assert log.count() == 2
    assert log.count("a") == 1


def test_load_renames_legacy_mpc_kind(tmp_path) -> None:
    """Rows logged under the pre-rename "mpc" kind read back as rhc."""
    path = tmp_path / "a.json"
    path.write_text(
        json.dumps([{"ts": time.time(), "area_id": "living", "kind": "mpc", "message": "plan", "data": {}}])
    )
    log = ActivityLog(str(path))
    out = log.get()
    assert out[0]["kind"] == "rhc"
    assert log.get(kind="rhc") == out
    # A stale panel filtering on the old kind still finds its rows.
    assert log.get(kind="mpc") == out
