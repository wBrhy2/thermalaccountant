"""Opening state, effective area and discharge resolution."""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any

from . import reasons
from .models import OpeningPath, OpeningState

# Discharge coefficients by opening type.  These are starting values, not
# claims about an installed window; an explicit value on the map wins.
OPENING_CD_DEFAULTS: dict[str, float] = {
    "casement": 0.60,
    "awning": 0.60,
    "hopper": 0.60,
    "slider": 0.65,
    "tilt_turn": 0.60,
    "double_hung": 0.60,
    "door": 0.65,
    "patio_door": 0.65,
    "louvre": 0.60,
    "fixed": 0.0,
}
INTERIOR_OPENING_CD = 0.65
DEFAULT_ASSUMED_OPEN_FRACTION = 0.5
ASSUMED_OPEN_FRACTION_RANGE = (0.2, 1.0)
DISCHARGE_VALID_RANGE = (0.4, 0.85)
MAX_OPEN_FRACTION_ASSUMED = 1.0


@dataclass
class ResolvedOpening:
    status: str
    reason: str | None = None
    reasons: list[str] = field(default_factory=list)
    open_fraction: float | None = None
    effective_area_m2: float | None = None
    discharge_coefficient: float | None = None
    state_source: str | None = None
    two_port: bool = True
    open: bool = False
    closed: bool = False
    projected: bool = False


def opening_states_from_entities(
    network: Any,
    entity_states: dict[str, Any],
) -> tuple[dict[str, OpeningState], dict[str, dict[str, Any]]]:
    """Associate entity states with openings and flag room-level shared sensors.

    A sensor used by more than one opening does not prove which opening moved.
    Those paths receive source ``room_level`` and the engine marks their
    per-opening flow unavailable; the raw entity state can still be used for a
    room-level action.
    """
    from . import reasons as _reasons

    counts: dict[str, int] = {}
    for path in network.paths:
        if path.sensor_entity:
            counts[path.sensor_entity] = counts.get(path.sensor_entity, 0) + 1
    states: dict[str, OpeningState] = {}
    associations: dict[str, dict[str, Any]] = {}
    for path in network.paths:
        entity = path.sensor_entity
        shared = bool(entity and counts.get(entity, 0) > 1)
        associations[path.path_id] = {
            "sensor_entity": entity,
            "shared_room_level": shared,
            "per_opening_advice": bool(entity) and not shared,
        }
        if not entity or entity not in entity_states:
            if shared:
                associations[path.path_id]["reason"] = _reasons.ROOM_LEVEL_SENSOR
            continue
        raw = entity_states[entity]
        if isinstance(raw, OpeningState):
            state = raw
        elif isinstance(raw, str):
            text = raw.lower()
            if text in ("on", "open", "true", "1"):
                state = OpeningState(state="open", source="sensor")
            elif text in ("off", "closed", "false", "0"):
                state = OpeningState(state="closed", fraction=0.0, source="sensor")
            else:
                continue
        else:
            continue
        if shared:
            state = OpeningState(
                state=state.state,
                fraction=state.fraction,
                source="room_level",
                stale=state.stale,
                measured_at=state.measured_at,
            )
            associations[path.path_id]["reason"] = _reasons.ROOM_LEVEL_SENSOR
        states[path.path_id] = state
    return states, associations


def _geometric_area(path: OpeningPath) -> float | None:
    if path.kind == "vertical_link":
        if path.width_m is None or path.depth_m is None:
            return None
        return max(path.width_m, 0.0) * max(path.depth_m, 0.0)
    if path.width_m is None or path.height_m is None:
        return None
    return max(path.width_m, 0.0) * max(path.height_m, 0.0)


def _cd_for(path: OpeningPath) -> tuple[float | None, str | None]:
    if path.kind == "interior_opening":
        return INTERIOR_OPENING_CD, None
    if path.kind == "vertical_link" and path.building_element == "opening":
        return INTERIOR_OPENING_CD, None
    if path.discharge_coefficient is not None:
        return float(path.discharge_coefficient), None
    opening_type = path.opening_type
    if path.kind in ("interior_door", "exterior_door", "vertical_link") and opening_type is None:
        return OPENING_CD_DEFAULTS["door"], None
    if opening_type is None or opening_type == "unknown":
        return None, reasons.MISSING_OPENING_TYPE
    if opening_type == "fixed":
        return 0.0, None
    return OPENING_CD_DEFAULTS.get(opening_type), None


def resolve_opening(
    path: OpeningPath,
    state: OpeningState | None,
    *,
    default_assumed_open_fraction: float = DEFAULT_ASSUMED_OPEN_FRACTION,
) -> ResolvedOpening:
    """Resolve one opening to an effective area or to a typed unavailable result."""
    if not path.geometry_available:
        reason = path.geometry_reasons[0] if path.geometry_reasons else reasons.MISSING_OPENING_DIMENSIONS
        return ResolvedOpening(status=reasons.STATUS_UNAVAILABLE, reason=reason, reasons=list(path.geometry_reasons))
    area = _geometric_area(path)
    if area is None:
        return ResolvedOpening(status=reasons.STATUS_UNAVAILABLE, reason=reasons.MISSING_OPENING_DIMENSIONS)

    if path.kind in ("exterior_window", "exterior_door"):
        if path.operable is None:
            return ResolvedOpening(status=reasons.STATUS_UNAVAILABLE, reason=reasons.MISSING_OPENING_OPERABILITY)
        if not path.operable:
            return ResolvedOpening(status=reasons.STATUS_CLOSED, reason=reasons.NOT_OPERABLE, closed=True)
        if path.opening_type == "fixed":
            return ResolvedOpening(status=reasons.STATUS_CLOSED, reason=reasons.NOT_OPERABLE, closed=True)
        if path.opening_type is None or path.opening_type == "unknown":
            return ResolvedOpening(status=reasons.STATUS_UNAVAILABLE, reason=reasons.MISSING_OPENING_TYPE)
    elif path.kind == "interior_door":
        if path.opening_type is None:
            pass  # a door is its type
    cd, cd_reason = _cd_for(path)
    if cd is None:
        return ResolvedOpening(
            status=reasons.STATUS_UNAVAILABLE,
            reason=cd_reason or reasons.MISSING_OPENING_TYPE,
        )

    warnings: list[str] = []
    source = "assumed"
    fraction: float | None = None
    is_open: bool | None = None
    projected = False

    if path.kind == "interior_opening" or (path.kind == "vertical_link" and path.building_element == "opening"):
        is_open = True
        fraction = 1.0
        source = "assumed"
    else:
        resolved_state = state
        if resolved_state is None:
            if path.default_state in ("open", "closed"):
                resolved_state = OpeningState(state=path.default_state, source="assumed")
            else:
                return ResolvedOpening(status=reasons.STATUS_UNAVAILABLE, reason=reasons.MISSING_OPENING_STATE)
        if resolved_state.stale:
            return ResolvedOpening(status=reasons.STATUS_UNAVAILABLE, reason=reasons.STALE_OPENING_STATE)
        if resolved_state.source == "room_level":
            return ResolvedOpening(status=reasons.STATUS_UNAVAILABLE, reason=reasons.ROOM_LEVEL_SENSOR)
        source = resolved_state.source
        if resolved_state.state is None:
            if resolved_state.fraction is not None:
                is_open = resolved_state.fraction > 0.0
            else:
                return ResolvedOpening(status=reasons.STATUS_UNAVAILABLE, reason=reasons.MISSING_OPENING_STATE)
        else:
            is_open = resolved_state.state == "open"
        if not is_open:
            return ResolvedOpening(
                status=reasons.STATUS_CLOSED,
                reason=reasons.CLOSED,
                closed=True,
                open_fraction=0.0,
                effective_area_m2=0.0,
                discharge_coefficient=cd,
                state_source=source,
            )
        fraction = resolved_state.fraction
        if fraction is None:
            fraction = (
                path.assumed_open_fraction
                if path.assumed_open_fraction is not None
                else max(0.0, min(1.0, default_assumed_open_fraction))
            )
            warnings.append(reasons.ASSUMED_OPEN_FRACTION)
        if source == "commanded":
            projected = True
            warnings.append(reasons.COMMANDED_NOT_MEASURED)

    fraction = max(0.0, min(1.0, float(fraction or 0.0)))
    max_fraction = path.max_open_fraction
    if max_fraction is None:
        if path.kind == "interior_opening" or (path.kind == "vertical_link" and path.building_element == "opening"):
            max_fraction = 1.0
        else:
            max_fraction = MAX_OPEN_FRACTION_ASSUMED
            warnings.append(reasons.ASSUMED_MAX_OPEN_FRACTION)
    max_fraction = max(0.0, min(1.0, float(max_fraction)))
    effective_fraction = min(fraction, max_fraction)
    effective_area = area * effective_fraction * cd
    status = reasons.STATUS_OPEN if effective_fraction > 0.0 else reasons.STATUS_CLOSED
    if effective_fraction == 0.0:
        return ResolvedOpening(
            status=status,
            reason=reasons.CLOSED,
            closed=True,
            open_fraction=0.0,
            effective_area_m2=0.0,
            discharge_coefficient=cd,
            state_source=source,
            reasons=warnings,
        )
    return ResolvedOpening(
        status=status,
        reasons=warnings,
        open_fraction=effective_fraction,
        effective_area_m2=effective_area,
        discharge_coefficient=cd,
        state_source=source,
        two_port=path.kind != "vertical_link",
        open=True,
        projected=projected,
    )
