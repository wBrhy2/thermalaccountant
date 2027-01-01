"""Model-side calibration targets and their live-condition evaluation.

Opportunities are independent of one another: a room profile may need another
wall while a window needs a stronger, shaded temperature difference.  Several
can be live at once.  Prompt selection is the manager's job, not this module's.
"""

from __future__ import annotations

import math
from typing import Any

from .estimator import condition_report

PROFILE_COOLDOWN_S = 2 * 3600
R_COOLDOWN_S = 6 * 3600
DEFECT_COOLDOWN_S = 24 * 3600
MIN_PROFILE_DELTA_K = 10.0
MIN_DEFECT_DELTA_K = 10.0


def _f(value: Any, default: float = 0.0) -> float:
    if isinstance(value, bool):
        return default
    try:
        number = float(value)
    except (TypeError, ValueError):
        return default
    return number if math.isfinite(number) else default


def _latest_completed(surveys: list[dict[str, Any]]) -> dict[str, dict[str, Any]]:
    latest: dict[str, dict[str, Any]] = {}
    for survey in sorted(
        (s for s in surveys if s.get("status") == "complete" and isinstance(s.get("result"), dict)),
        key=lambda s: _f(s.get("completed_at")),
    ):
        latest[str(survey["element_id"])] = survey
    return latest


def build_targets(
    elements: list[dict[str, Any]],
    surveys: list[dict[str, Any]],
    now: float,
) -> list[dict[str, Any]]:
    """Everything the model could currently learn from a person with an IR meter."""
    latest = _latest_completed(surveys)
    by_room: dict[str, list[dict[str, Any]]] = {}
    for element in elements:
        if element["kind"] in ("wall", "window", "door"):
            by_room.setdefault(element["room_id"], []).append(element)
    targets: list[dict[str, Any]] = []
    for room_id, room_elements in by_room.items():
        measured = [e for e in room_elements if e["id"] in latest]
        if not measured:
            continue
        measured_ids = {e["id"] for e in measured}
        newest = max(_f(latest[e["id"]].get("completed_at")) for e in measured)
        for element in room_elements:
            if element["id"] in measured_ids:
                continue
            targets.append(
                {
                    "id": f"profile:{element['id']}",
                    "kind": "profile",
                    "element_id": element["id"],
                    "room_id": room_id,
                    "element_name": element["name"],
                    "element_kind": element["kind"],
                    "priority": 1.15,
                    "min_delta_k": MIN_PROFILE_DELTA_K,
                    "max_wind_ms": 8.0,
                    "cooldown_until": newest + PROFILE_COOLDOWN_S,
                    "reason": (
                        f"{element['name']} has no reading. It completes the room's loss share and "
                        "ties the measured walls to one another."
                    ),
                    "tape_hint": element["kind"] == "window",
                }
            )
        for element in measured:
            survey = latest[element["id"]]
            result = survey.get("result") or {}
            headline = result.get("headline")
            confidence = str(result.get("confidence") or "none")
            completed = _f(survey.get("completed_at"))
            if headline is None or confidence == "low":
                last_delta = _f(((result.get("context") or {}).get("delta_t")), 0.0)
                min_delta = 12.0 if last_delta < 9.0 else min(18.0, last_delta + 3.0)
                if element["kind"] == "window" and not survey.get("taped"):
                    reason = (
                        f"{element['name']}'s glass had no matte tape, so its R is still open. "
                        "A taped reading and a stable indoor-outdoor difference would narrow it."
                    )
                else:
                    reason = (
                        f"{element['name']}'s R range is still wide. A larger, shaded temperature "
                        "difference would tighten it."
                    )
                targets.append(
                    {
                        "id": f"r:{element['id']}",
                        "kind": "r",
                        "element_id": element["id"],
                        "room_id": room_id,
                        "element_name": element["name"],
                        "element_kind": element["kind"],
                        "priority": 1.35 if confidence == "low" else 1.0,
                        "min_delta_k": min_delta,
                        "max_wind_ms": 7.0,
                        "cooldown_until": completed + R_COOLDOWN_S,
                        "reason": reason,
                        "tape_hint": element["kind"] == "window" and not survey.get("taped"),
                    }
                )
            for anomaly in result.get("anomalies") or []:
                if not isinstance(anomaly, dict):
                    continue
                point_id = str(anomaly.get("point_id") or "")
                if not point_id:
                    continue
                targets.append(
                    {
                        "id": f"defect:{element['id']}:{point_id}",
                        "kind": "defect",
                        "element_id": element["id"],
                        "room_id": room_id,
                        "element_name": element["name"],
                        "element_kind": element["kind"],
                        "point_id": point_id,
                        "priority": 1.25 if anomaly.get("confirmed_both_sides") else 1.05,
                        "min_delta_k": MIN_DEFECT_DELTA_K,
                        "max_wind_ms": 6.0,
                        "cooldown_until": completed + DEFECT_COOLDOWN_S,
                        "reason": (
                            f"Recheck {element['name']} at {anomaly.get('label', point_id)}. "
                            "A shaded difference shows whether the spot is repeatable."
                        ),
                        "tape_hint": element["kind"] == "window",
                    }
                )
    return targets


def live_opportunities(
    targets: list[dict[str, Any]],
    elements_by_id: dict[str, dict[str, Any]],
    context: dict[str, Any],
    *,
    now: float,
    cooldowns: dict[str, float] | None = None,
) -> list[dict[str, Any]]:
    """Targets whose measurement conditions are met right now."""
    rooms = context.get("room_temperatures") or {}
    cooldowns = cooldowns or {}
    live: list[dict[str, Any]] = []
    for target in targets:
        element = elements_by_id.get(target["element_id"])
        if element is None:
            continue
        if float(target.get("cooldown_until") or 0.0) > now:
            continue
        if float(cooldowns.get(target["id"]) or 0.0) > now:
            continue
        room_temp = rooms.get(target["room_id"])
        if not isinstance(room_temp, (int, float)):
            continue
        local_context = {**context, "indoor_temperature": float(room_temp)}
        report = condition_report(element, local_context)
        delta = report.get("delta_t")
        if not report.get("supports_r") or delta is None:
            continue
        if delta < float(target.get("min_delta_k") or 10.0):
            continue
        if report["wind_ms"] > float(target.get("max_wind_ms") or 8.0):
            continue
        score = float(target.get("priority") or 1.0) * min(float(delta) / 12.0, 2.0)
        live.append(
            {
                **target,
                "condition": report,
                "score": round(score, 3),
                "delta_t": report["delta_t"],
                "wind_ms": report["wind_ms"],
            }
        )
    live.sort(key=lambda row: (-float(row["score"]), row["id"]))
    return live


def prompt_text(opportunity: dict[str, Any]) -> tuple[str, str]:
    """Title and message for a phone prompt and its persistent fallback."""
    name = opportunity.get("element_name") or opportunity.get("room_id") or "an element"
    kind = opportunity.get("kind")
    if kind == "defect":
        what = "recheck a suspected spot"
    elif kind == "profile":
        what = "complete the room's loss profile"
    else:
        what = "narrow an R estimate"
    delta = opportunity.get("delta_t")
    wind = opportunity.get("wind_ms")
    condition = "dry, shaded"
    if isinstance(delta, (int, float)):
        condition = f"{delta:.1f} K difference, " + condition
    if isinstance(wind, (int, float)):
        condition += f", {wind:.1f} m/s wind"
    title = "ThermalAccountant: calibration opportunity"
    message = (
        f"{name}: {what}. Conditions now: {condition}. "
        "Open Surveys to start, be reminded later, or turn calibration prompts off."
    )
    return title, message
