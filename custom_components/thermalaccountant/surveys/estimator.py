"""First-order R estimates, loss shares and point anomalies from surveys.

An IR reading is a surface temperature.  The estimate here uses the local air
temperature beside that surface, an assumed interior film and a wind-adjusted
exterior film.  Most of the interval width comes from those assumptions, so a
survey reports a range and a confidence grade, never a laboratory R.
"""

from __future__ import annotations

import math
import random
import statistics
from typing import Any

H_INDOOR = 8.0
R_INDOOR = 1.0 / H_INDOOR
SURFACE_SIGMA_C = 0.6
AIR_SIGMA_C = 0.4
MIN_R_M2K_W = 0.01
MAX_R_M2K_W = 12.0
MIN_DELTA_FOR_R = 8.0
MAX_WIND_FOR_R = 10.0
LOW_E_GLASS_NOTE = "Clear low-e glass reflects IR; a matte tape patch must settle before a glass reading can be used."


def _f(value: Any, default: float | None = None) -> float | None:
    if isinstance(value, bool):
        return default
    try:
        number = float(value)
    except (TypeError, ValueError):
        return default
    return number if math.isfinite(number) else default


def outdoor_film(wind_ms: float | None) -> float:
    wind = max(0.0, min(15.0, float(wind_ms or 0.0)))
    return 20.0 + 4.0 * wind


def facade_sunlit(element: dict[str, Any], context: dict[str, Any]) -> bool:
    """Whether direct sun is likely on this face at the context's sun position."""
    elevation = _f(context.get("sun_elevation_deg"))
    if elevation is None or elevation <= 6.0:
        return False
    cloud = _f(context.get("cloud_pct"))
    if cloud is not None and cloud >= 65.0:
        return False
    orientation = _f(element.get("orientation_deg"))
    if orientation is None:
        # No compass calibration: be conservative while the sun is meaningfully up
        # and the sky is not mostly covered.
        return elevation > 12.0 and (cloud is None or cloud < 45.0)
    azimuth = _f(context.get("sun_azimuth_deg"))
    if azimuth is None:
        return elevation > 12.0 and (cloud is None or cloud < 45.0)
    return math.cos(math.radians(azimuth - orientation)) > 0.25


def condition_report(element: dict[str, Any], context: dict[str, Any]) -> dict[str, Any]:
    """Preflight grade for the current conditions around one element."""
    indoor = _f(context.get("indoor_temperature"))
    outdoor = _f(context.get("outdoor_temperature"))
    wind = _f(context.get("wind_ms"), 0.0) or 0.0
    cloud = _f(context.get("cloud_pct"))
    precipitating = bool(context.get("precipitating"))
    sunlit = facade_sunlit(element, context)
    delta = abs(indoor - outdoor) if indoor is not None and outdoor is not None else None
    reasons: list[str] = []
    if indoor is None or outdoor is None:
        reasons.append("Indoor or outdoor air temperature is unavailable.")
    elif delta is not None and delta < MIN_DELTA_FOR_R:
        reasons.append(f"Indoor to outdoor difference is {delta:.1f} K; at least {MIN_DELTA_FOR_R:.0f} K is needed.")
    if precipitating:
        reasons.append("Precipitation is falling.")
    if sunlit:
        reasons.append("Direct sun is likely on this face.")
    if wind > MAX_WIND_FOR_R:
        reasons.append(f"Wind is {wind:.1f} m/s; keep the estimate below {MAX_WIND_FOR_R:.0f} m/s.")
    good = (
        indoor is not None
        and outdoor is not None
        and delta is not None
        and delta >= 12.0
        and not precipitating
        and not sunlit
        and wind <= 7.0
    )
    limited = (
        indoor is not None
        and outdoor is not None
        and delta is not None
        and delta >= MIN_DELTA_FOR_R
        and not precipitating
        and not sunlit
        and wind <= MAX_WIND_FOR_R
    )
    rating = "good" if good else "limited" if limited else "poor"
    return {
        "rating": rating,
        "supports_r": good or limited,
        "delta_t": round(delta, 2) if delta is not None else None,
        "wind_ms": round(wind, 2),
        "cloud_pct": round(cloud, 1) if cloud is not None else None,
        "precipitating": precipitating,
        "sun_on_facade": sunlit,
        "indoor_temperature": indoor,
        "outdoor_temperature": outdoor,
        "reasons": reasons,
    }


def observation_context(element: dict[str, Any], context: dict[str, Any]) -> dict[str, Any]:
    """The context stored with one surface reading."""
    report = condition_report(element, context)
    return {
        "wind_ms": report["wind_ms"],
        "cloud_pct": report["cloud_pct"],
        "precipitating": report["precipitating"],
        "sun_on_facade": report["sun_on_facade"],
    }


def _observation_problem(obs: dict[str, Any], side: str, zone: str, taped: bool) -> str | None:
    surface = _f(obs.get("surface_c"))
    local_air = _f(obs.get("air_c"))
    other_air = _f(obs.get("other_air_c"))
    if surface is None or local_air is None or other_air is None:
        return "Missing temperature."
    if zone == "glass" and not taped:
        return LOW_E_GLASS_NOTE
    if bool(obs.get("precipitating")):
        return "Precipitation was falling."
    if bool(obs.get("sun_on_facade")):
        return "Direct sun was likely on this face."
    if (_f(obs.get("wind_ms"), 0.0) or 0.0) > MAX_WIND_FOR_R:
        return "Wind was too high for an R estimate."
    if abs(local_air - other_air) < MIN_DELTA_FOR_R:
        return f"Air temperature difference was below {MIN_DELTA_FOR_R:.0f} K."
    inside = local_air if side == "inside" else other_air
    outside = other_air if side == "inside" else local_air
    h_local = H_INDOOR if side == "inside" else outdoor_film(_f(obs.get("wind_ms"), 0.0))
    q_out = h_local * (inside - surface) if side == "inside" else h_local * (surface - outside)
    if abs(inside - outside) < 1e-6 or q_out * (inside - outside) <= 0.05:
        return "Surface did not follow the air temperature difference."
    return None


def _r_samples(
    obs: dict[str, Any],
    side: str,
    *,
    count: int,
    rng: random.Random,
) -> list[float]:
    surface = float(obs["surface_c"])
    local_air = float(obs["air_c"])
    other_air = float(obs["other_air_c"])
    wind = _f(obs.get("wind_ms"), 0.0) or 0.0
    inside = local_air if side == "inside" else other_air
    outside = other_air if side == "inside" else local_air
    samples: list[float] = []
    for _ in range(count):
        ts = rng.gauss(surface, SURFACE_SIGMA_C)
        ta_local = rng.gauss(local_air, AIR_SIGMA_C)
        ta_other = rng.gauss(other_air, AIR_SIGMA_C)
        hi = H_INDOOR * rng.uniform(0.85, 1.15)
        ho = outdoor_film(wind) * rng.uniform(0.8, 1.2)
        if side == "inside":
            tin, tout = ta_local, ta_other
            q = hi * (tin - ts)
        else:
            tin, tout = ta_other, ta_local
            q = ho * (ts - tout)
        delta = tin - tout
        if q == 0 or delta == 0 or q * delta <= 0:
            continue
        r_total = delta / q
        r = r_total - (1.0 / hi) - (1.0 / ho)
        if MIN_R_M2K_W < r < MAX_R_M2K_W:
            samples.append(r)
    return samples


def _quantile(values: list[float], q: float) -> float:
    ordered = sorted(values)
    if not ordered:
        return 0.0
    position = (len(ordered) - 1) * q
    low = int(math.floor(position))
    high = min(len(ordered) - 1, low + 1)
    fraction = position - low
    return ordered[low] * (1.0 - fraction) + ordered[high] * fraction


def _rank(confidence: str) -> int:
    return {"low": 0, "medium": 1, "high": 2}.get(confidence, 0)


def _from_rank(rank: int) -> str:
    return ("low", "medium", "high")[max(0, min(2, rank))]


def _round(value: float | None, digits: int = 3) -> float | None:
    return round(value, digits) if value is not None else None


def _point_reading_sets(
    survey: dict[str, Any], point_id: str
) -> tuple[list[tuple[str, dict[str, Any], float]], str]:
    """Every measurement for one point, with a weight per reading."""
    readings: list[tuple[str, dict[str, Any], float]] = []
    baseline_seen = False
    problems: list[str] = []
    for ps in survey.get("passes", []):
        entries = (ps.get("entries") or {}).get(point_id) or {}
        if not isinstance(entries, dict):
            continue
        kind = ps.get("kind", "baseline")
        for side, weight in (("inside", 1.0), ("outside", 1.0)):
            obs = entries.get(side)
            if isinstance(obs, dict):
                readings.append((side, obs, weight if kind == "baseline" else weight * 0.5))
                if kind == "baseline" and side == "inside":
                    baseline_seen = True
    if not baseline_seen and not readings:
        problems.append("Not measured.")
    return readings, "; ".join(dict.fromkeys(problems))


def _entry_context(obs: dict[str, Any]) -> dict[str, Any]:
    return {
        "delta_t": abs((_f(obs.get("air_c")) or 0.0) - (_f(obs.get("other_air_c")) or 0.0)),
        "wind_ms": _f(obs.get("wind_ms"), 0.0) or 0.0,
        "precipitating": bool(obs.get("precipitating")),
        "sun_on_facade": bool(obs.get("sun_on_facade")),
    }


def estimate_survey(survey: dict[str, Any]) -> dict[str, Any]:
    """Compute per-point, per-zone and anomaly output for a survey."""
    element = survey["element"]
    points = survey["plan"]["points"]
    taped = bool(survey.get("taped"))
    point_results: dict[str, dict[str, Any]] = {}
    baseline_valid: list[dict[str, Any]] = []

    for point in points:
        point_id = point["id"]
        zone = point["zone"]
        readings, problem = _point_reading_sets(survey, point_id)
        by_side: dict[str, list[float]] = {"inside": [], "outside": []}
        used = 0
        for side, obs, weight in readings:
            reason = _observation_problem(obs, side, zone, taped)
            if reason:
                problem = f"{problem}; {reason}".strip("; ")
                continue
            # A deterministic seed keeps a completed result stable across reloads.
            seed = f"{survey['id']}|{point_id}|{side}|{obs.get('at', '')}"
            rng = random.Random(seed)
            samples = _r_samples(obs, side, count=max(200, int(1200 * weight)), rng=rng)
            by_side[side].extend(samples)
            used += 1
            context = _entry_context(obs)
            if side == "inside":
                baseline_valid.append(context)
        samples = by_side["inside"] + by_side["outside"]
        estimate: dict[str, Any] = {
            "point_id": point_id,
            "zone": zone,
            "label": point.get("label", point_id),
            "valid": bool(samples),
            "r": None,
            "low": None,
            "high": None,
            "confidence": "none",
            "inside_r": _round(_quantile(by_side["inside"], 0.5)) if len(by_side["inside"]) >= 80 else None,
            "outside_r": _round(_quantile(by_side["outside"], 0.5)) if len(by_side["outside"]) >= 80 else None,
            "problem": problem or None,
            "paired": len(by_side["inside"]) >= 80 and len(by_side["outside"]) >= 80,
            "delta_t": None,
            "wind_ms": None,
        }
        if samples:
            median = _quantile(samples, 0.5)
            low = _quantile(samples, 0.1)
            high = _quantile(samples, 0.9)
            rel_width = (high - low) / max(median, 0.05)
            paired = estimate["paired"]
            consistent = True
            if estimate["inside_r"] is not None and estimate["outside_r"] is not None:
                mean = max(0.05, (estimate["inside_r"] + estimate["outside_r"]) / 2.0)
                consistent = abs(estimate["inside_r"] - estimate["outside_r"]) / mean <= 0.4
            context = next((c for c in reversed(baseline_valid) if c), None)
            condition_good = False
            if context is not None:
                condition_good = (
                    context["delta_t"] >= 12.0
                    and not context["precipitating"]
                    and not context["sun_on_facade"]
                    and context["wind_ms"] <= 7.0
                )
                estimate["delta_t"] = round(context["delta_t"], 2)
                estimate["wind_ms"] = round(context["wind_ms"], 2)
            if not consistent or zone == "glass" and not taped:
                confidence = "low"
            elif condition_good and paired and rel_width <= 0.8:
                confidence = "high"
            elif rel_width <= 2.0:
                confidence = "medium"
            else:
                confidence = "low"
            estimate.update(
                {
                    "r": _round(median),
                    "low": _round(low),
                    "high": _round(high),
                    "confidence": confidence,
                    "rel_width": round(rel_width, 3),
                    "problem": None if consistent else "Interior and exterior films disagree; conditions were not steady.",
                }
            )
            if not consistent:
                estimate["confidence"] = "low"
        point_results[point_id] = estimate

    zones: dict[str, dict[str, Any]] = {}
    for zone in sorted({str(p["zone"]) for p in points}):
        rows = [row for row in point_results.values() if row["zone"] == zone and row["valid"]]
        if not rows:
            zones[zone] = {
                "zone": zone,
                "valid": False,
                "r": None,
                "low": None,
                "high": None,
                "confidence": "none",
                "points": sum(1 for p in points if p["zone"] == zone),
            }
            continue
        med = statistics.median(float(row["r"]) for row in rows)
        low = statistics.median(float(row["low"]) for row in rows)
        high = statistics.median(float(row["high"]) for row in rows)
        confidence = _from_rank(round(statistics.mean(_rank(row["confidence"]) for row in rows)))
        # Pooling a single low-confidence point into a zone cannot promote it.
        if any(row["confidence"] == "low" for row in rows) and len(rows) < 3:
            confidence = "low"
        zones[zone] = {
            "zone": zone,
            "valid": True,
            "r": _round(med),
            "low": _round(low),
            "high": _round(high),
            "confidence": confidence,
            "points": len(rows),
        }

    anomalies = _find_anomalies(survey, points)
    headline_zone = "glass" if element["kind"] == "window" else "field"
    headline = zones.get(headline_zone)
    if headline is None or not headline.get("valid"):
        headline = None
    notes: list[str] = []
    if element["kind"] == "window" and not taped:
        notes.append(LOW_E_GLASS_NOTE)
    if headline is None:
        notes.append("No usable R estimate yet. Relative cold spots still show where to look next.")
    elif headline["confidence"] == "low":
        notes.append("The R range is wide. A reading with a larger temperature difference and no sun will narrow it.")
    if headline is not None and anomalies:
        notes.append("Cold spots are screening leads. Confirm them with another pass before opening a wall.")
    best_obs: dict[str, Any] = {}
    for ps in survey.get("passes", []):
        if ps.get("kind") != "baseline":
            continue
        for entries in (ps.get("entries") or {}).values():
            if isinstance(entries, dict) and isinstance(entries.get("inside"), dict):
                best_obs = entries["inside"]
                break
        if best_obs:
            break
    delta = _f(best_obs.get("other_air_c"))
    local = _f(best_obs.get("air_c"))
    return {
        "point_results": point_results,
        "zones": zones,
        "headline": {
            "zone": headline_zone,
            **headline,
        }
        if headline is not None
        else None,
        "confidence": headline["confidence"] if headline is not None else "none",
        "anomalies": anomalies,
        "notes": notes,
        "context": {
            "delta_t": round(abs(local - delta), 2) if local is not None and delta is not None else None,
            "wind_ms": _f(best_obs.get("wind_ms"), 0.0) or 0.0,
            "sun_on_facade": bool(best_obs.get("sun_on_facade")),
            "precipitating": bool(best_obs.get("precipitating")),
        },
    }


def _flux_index(obs: dict[str, Any], side: str) -> float | None:
    surface = _f(obs.get("surface_c"))
    local_air = _f(obs.get("air_c"))
    other_air = _f(obs.get("other_air_c"))
    wind = _f(obs.get("wind_ms"), 0.0) or 0.0
    if surface is None or local_air is None or other_air is None:
        return None
    if side == "inside":
        return H_INDOOR * (local_air - surface)
    return outdoor_film(wind) * (surface - local_air)


def _find_anomalies(survey: dict[str, Any], points: list[dict[str, Any]]) -> list[dict[str, Any]]:
    inside: dict[str, float] = {}
    outside: dict[str, float] = {}
    baseline = next((p for p in survey.get("passes", []) if p.get("kind") == "baseline"), None)
    if not baseline:
        return []
    for point in points:
        pid = point["id"]
        entries = (baseline.get("entries") or {}).get(pid) or {}
        if isinstance(entries, dict):
            if isinstance(entries.get("inside"), dict):
                q = _flux_index(entries["inside"], "inside")
                if q is not None and q > 0:
                    inside[pid] = q
            if isinstance(entries.get("outside"), dict):
                q = _flux_index(entries["outside"], "outside")
                if q is not None and q > 0:
                    outside[pid] = q

    def _threshold(values: list[float]) -> float:
        median = statistics.median(values)
        deviations = [abs(v - median) for v in values]
        mad = statistics.median(deviations) if deviations else 0.0
        return median + max(2.5 * mad, 0.2 * abs(median), 1.5)

    anomalies: list[dict[str, Any]] = []
    for zone in sorted({str(p["zone"]) for p in points}):
        zone_points = [p for p in points if p["zone"] == zone]
        zone_inside = {p["id"]: inside[p["id"]] for p in zone_points if p["id"] in inside}
        if len(zone_inside) < 3:
            continue
        limit_in = _threshold(list(zone_inside.values()))
        zone_outside = {p["id"]: outside[p["id"]] for p in zone_points if p["id"] in outside}
        limit_out = _threshold(list(zone_outside.values())) if len(zone_outside) >= 3 else None
        for point in zone_points:
            pid = point["id"]
            q = zone_inside.get(pid)
            if q is None or q <= limit_in:
                continue
            confirmed = limit_out is not None and outside.get(pid, 0.0) > limit_out
            anomalies.append(
                {
                    "point_id": pid,
                    "label": point.get("label", pid),
                    "zone": zone,
                    "flux_in_wm2": round(q, 2),
                    "flux_out_wm2": round(outside[pid], 2) if pid in outside else None,
                    "confirmed_both_sides": confirmed,
                    "reason": (
                        "Possible insulation gap, thermal bridge or air leak. The spot stands out on both sides."
                        if confirmed
                        else "Possible insulation gap, thermal bridge or air leak. Cold spot seen from inside only."
                    ),
                }
            )
    return anomalies


def _zone_flux(survey: dict[str, Any], points: list[dict[str, Any]], kind: str) -> float | None:
    preferred = "glass" if kind == "window" else "field"
    zone_points = [p for p in points if p["zone"] == preferred] or points
    baseline = next((p for p in survey.get("passes", []) if p.get("kind") == "baseline"), None)
    if not baseline:
        return None
    flux: list[float] = []
    for point in zone_points:
        entries = (baseline.get("entries") or {}).get(point["id"]) or {}
        if isinstance(entries, dict) and isinstance(entries.get("inside"), dict):
            q = _flux_index(entries["inside"], "inside")
            if q is not None and q > 0.2:
                flux.append(q)
    if not flux:
        return None
    return statistics.median(flux)


def room_shares(
    room_id: str,
    elements: list[dict[str, Any]],
    surveys: list[dict[str, Any]],
    *,
    room_ua_wk: float | None = None,
    max_span_s: float = 12 * 3600,
) -> dict[str, Any]:
    """Relative loss shares from the latest comparable indoor pass per element."""
    room_elements = [e for e in elements if e["room_id"] == room_id]
    completed = [
        s
        for s in surveys
        if s.get("room_id") == room_id
        and s.get("status") == "complete"
        and isinstance(s.get("result"), dict)
    ]
    latest: dict[str, dict[str, Any]] = {}
    for survey in sorted(completed, key=lambda s: float(s.get("completed_at") or 0.0)):
        latest[str(survey["element_id"])] = survey
    if latest:
        newest = max(float(s.get("completed_at") or 0.0) for s in latest.values())
        latest = {
            eid: s
            for eid, s in latest.items()
            if newest - float(s.get("completed_at") or 0.0) <= max_span_s
        }
    used: dict[str, dict[str, Any]] = {}
    for element in room_elements:
        survey = latest.get(element["id"])
        if survey is None:
            continue
        plan = (survey.get("plan") or {}).get("points") or []
        flux = _zone_flux(survey, plan, element["kind"])
        if flux is None:
            continue
        used[element["id"]] = {
            "element_id": element["id"],
            "name": element["name"],
            "kind": element["kind"],
            "area_m2": element["area_m2"],
            "survey_id": survey["id"],
            "completed_at": survey["completed_at"],
            "flux_wm2": round(flux, 2),
            "ua_proxy_wk": flux * float(element["area_m2"]),
        }
    if len(used) < 2:
        return {
            "room_id": room_id,
            "comparable": False,
            "elements": [],
            "unmeasured": [e["id"] for e in room_elements],
            "coverage_fraction": 0.0,
            "notes": ["Measure at least two exterior elements close together to compare their shares."],
        }
    total_proxy = sum(row["ua_proxy_wk"] for row in used.values())
    if total_proxy <= 0:
        return {
            "room_id": room_id,
            "comparable": False,
            "elements": [],
            "unmeasured": [e["id"] for e in room_elements],
            "coverage_fraction": 0.0,
            "notes": ["The measured surfaces did not show a usable heat-flow signal."],
        }
    total_area = sum(float(e["area_m2"]) for e in room_elements) or 0.0
    measured_area = sum(float(used[e["id"]]["area_m2"]) for e in room_elements if e["id"] in used)
    coverage = measured_area / total_area if total_area > 0 else 0.0
    rows: list[dict[str, Any]] = []
    for element in room_elements:
        row = used.get(element["id"])
        if row is None:
            continue
        share = row["ua_proxy_wk"] / total_proxy
        ua = share * float(room_ua_wk) if room_ua_wk and room_ua_wk > 0 and coverage >= 0.8 else None
        effective_r = float(element["area_m2"]) / ua if ua and ua > 0 else None
        rows.append(
            {
                **row,
                "share": round(share, 4),
                "effective_r": _round(effective_r),
                "room_ua_wk": round(float(room_ua_wk), 3) if ua is not None else None,
            }
        )
    rows.sort(key=lambda row: (-row["share"], row["name"]))
    unmeasured = [e["id"] for e in room_elements if e["id"] not in used]
    notes: list[str] = []
    if unmeasured:
        notes.append("Unmeasured exterior elements and infiltration stay outside these shares.")
    if coverage < 0.8:
        notes.append("Effective R needs at least 80% of the room's exterior area measured.")
    elif room_ua_wk:
        notes.append("Effective R spreads the room's learned loss over these shares. It includes air leakage.")
    return {
        "room_id": room_id,
        "comparable": True,
        "elements": rows,
        "unmeasured": unmeasured,
        "coverage_fraction": round(coverage, 3),
        "notes": notes,
    }
