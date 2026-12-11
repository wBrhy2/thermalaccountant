"""Time-of-Use (TOU) tariff manager for ThermalAccountant.

Reads the configured tariff source (rate/period/next-change sensors, tariff
calendars, manual rate windows, or plain tier flags) and builds a per-cycle
tier timeline: a gap-free ``[start, end, tier]`` model of the next 16 hours.

``snapshot`` exposes the current tariff state (tier, price, provenance, the
upcoming change and the raw segments) for entities and diagnostics;
``tier_info`` renders the tariff as the bound sources actually feed it — per
tier the price the panel should show (live, next-period, persisted last-known,
manual window, or threshold cutoff) plus the provider vocabulary observed
resolving to it, with user-assigned aliases consulted first. Cost observations
persist to ``tou_price_history`` (14-day rolling window, throttled writes) so a
provider outage or a restart cannot blind the dictionary or the tier
classification. Later TOU layers — the target-shaping store layer, the
price-weighted RHC series, and the tariff-rule library — build on this
timeline; the timeline is the single source of tariff truth they all read.

Degrade rules (behavioural invariants, kept by the tests):

* ``tou_enabled`` off (or no usable source) yields a timeline whose
  ``current_tier`` is ``unknown``, which shapes nothing — behaviour is
  identical to TOU being off;
* a tier is never guessed past a source's evidence: no cost thresholds means
  manual rate windows cannot classify and stay inert; a future view missing
  its time or tier simply leaves the horizon flat.

Parity sources (porting the base price manager's input side, so it can be
retired without losing what it could read): when nothing else classifies a
bound rate, it is ranked *relative* to the observed price history with a
steady-state gate (quantile bands, unit-agnostic, negative prices fine); and
a rate entity that carries a forecast attribute array — or an event entity
publishing rates — contributes real timeline segments for the coming hours.
"""

from __future__ import annotations

import logging
import math
import time
from collections.abc import Awaitable, Callable
from dataclasses import dataclass, field
from datetime import datetime, timedelta
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util

from ..const import (
    CLIMATE_MODES,
    DEFAULT_COMFORT_COOL,
    DEFAULT_COMFORT_HEAT,
    DEFAULT_ECO_COOL,
    DEFAULT_ECO_HEAT,
    DEFAULT_TOU_ARRIVE_SOLVER,
    DEFAULT_TOU_COAST_MAX_MINUTES,
    DEFAULT_TOU_COOL_MAX,
    DEFAULT_TOU_COOL_MIN,
    DEFAULT_TOU_COP_WEIGHTING,
    DEFAULT_TOU_HEAT_MAX,
    DEFAULT_TOU_HEAT_MIN,
    DEFAULT_TOU_STORE_GAP,
    DEFAULT_TOU_SWING,
    DOMAIN,
    TOU_ARRIVAL_EXPONENT_CAP,
    TOU_LAST_RATE_TIER_MAX_AGE_S,
    TOU_LEVEL_HOLD_S,
    TOU_MULTIPLIER_CAP,
    TOU_MULTIPLIER_FLOOR,
    TOU_PARK_PRIORITY,
    TOU_PRICE_HISTORY_SAVE_MIN_INTERVAL_S,
    TOU_PRICE_HISTORY_WINDOW_S,
    TOU_RELATIVE_SAMPLE_S,
    TOU_SOURCE_EXTRA,
    TOU_SOURCE_FLAGS,
    TOU_SOURCE_NONE,
    TOU_SOURCE_PERIOD,
    TOU_SOURCE_RATE,
    TOU_TIER_MID,
    TOU_TIER_OFF,
    TOU_TIER_PEAK,
    TOU_TIER_ULTRA_LOW,
    TOU_TIER_UNKNOWN,
    TOU_TIERS,
    TOU_TIMELINE_HORIZON_MINUTES,
    TOU_WEEKDAYS,
    TargetTemps,
    energy_cost_reference,
    tier_entry,
    tou_cost_for_tier,
    tou_price_multiplier,
)
from ..utils.price_utils import (
    HISTORY_WINDOW_S,
    LEVEL_CHEAP,
    LEVEL_EXPENSIVE,
    LEVEL_NORMAL,
    MIN_HISTORY_HOURS,
    PRICE_LOOKAHEAD_H,
    SWITCH_DOMAINS,
    PriceSignal,
    PriceSlot,
    hourly,
    level_of,
    parse_price_forecast,
    price_thresholds,
)
from .tou_segment_solver import SolverDynamics, SolverSegment, SpanPlan, solve_span

_LOGGER = logging.getLogger(__name__)

AdjustFn = Callable[[float, TargetTemps], TargetTemps]


class TouAdjuster:
    """The per-room TOU shaping: call it to shape targets; ask it for the
    active change-mode park. Acts as the plain adjust callable everywhere
    the resolver composes it into the horizon."""

    def __init__(
        self,
        adjust: AdjustFn,
        park: Callable[[float], tuple[str, str, float] | None] | None = None,
    ) -> None:
        self._adjust = adjust
        self._park = park

    def __call__(self, ts: float, targets: TargetTemps) -> TargetTemps:
        return self._adjust(ts, targets)

    def park(self, ts: float) -> tuple[str, str, float] | None:
        """Active change-mode hold at *ts*: (parked climate mode, rule key, window end).

        Only the hold itself: the room is actually parked only when the shaped
        targets are fully off (both sides stopped) — a kept side still runs.
        """
        return self._park(ts) if self._park is not None else None


#: (alpha_per_hour, outdoor_temp_C) from the learned room model: enough to
#: back-cast the temperature a coasting room needs *now* to land on target at
#: a later time. None while the model is too young (pre-charge then holds the
#: flat target, the classic coast behavior).
DecayFn = tuple[float, float]


def normalize_period_state(state: str) -> str:
    """Map a period sensor state (any tariff wording) onto a ThermalAccountant tier.

    Order matters: ``ulo_off_peak`` contains both "off" and "peak" and must
    resolve to off, while ``ulo_on_peak`` resolves to peak and ``ulo_overnight``
    (the Ontario ultra-low overnight window) resolves to ultra_low.
    """
    s = (state or "").strip().lower().replace("-", "_")
    if s in ("", "unknown", "unavailable"):
        return TOU_TIER_UNKNOWN
    if "overnight" in s or "ultra" in s or "super_off" in s or "deep_off" in s:
        return TOU_TIER_ULTRA_LOW
    if "mid" in s:
        return TOU_TIER_MID
    if "off" in s:
        return TOU_TIER_OFF
    if "peak" in s or "high" in s or s in ("on", "expensive"):
        return TOU_TIER_PEAK
    return TOU_TIER_UNKNOWN


#: Optional per-device nameplate specs on room device entries (panel tiles).
#: All absent = Carnot-proxy COP with no part-load shape (today's behavior).
DEVICE_SPEC_KEYS = (
    "seer",
    "seer2",
    "btu_heating",
    "btu_cooling",
    "btu_head",
    "low_temp_btu",
    "low_temp_point_c",
    "min_operating_temp_c",
    "inverter_type",
    "fuel_type",
    "electric_type",
    "afue_pct",
    "burner_stages",
)

#: Fuels whose heat is priced from a typed fuel cost, not the tariff.
_FUEL_BURNING = ("gas", "oil", "propane")

#: All known heat + cool fuels. keymap: gas / oil / propane / heat_pump / resistance
_HEAT_FUELS = ("heat_pump", "resistance", "gas", "oil", "propane")
_COOL_FUELS = ("heat_pump", "gas", "oil", "propane")


def _fuel_type(specs: dict[str, Any]) -> str:
    """Declared fuel ('' = unspecified, treated as electric heat pump)."""
    return str(specs.get("fuel_type") or "")


def _is_resistance(specs: dict[str, Any]) -> bool:
    """Electric resistance heat (eta = 1) vs heat-exchange heat pump (COP)."""
    return _fuel_type(specs) == "electric" and str(specs.get("electric_type") or "") == "resistance"


def _normalize_fuel_specs(specs: dict[str, Any]) -> dict[str, Any]:
    """Map a device dict with heat_fuel/heat_fuel_aux/cool_fuel/cool_eta_pct into a canonical flat dict.

    Returns {heat_fuel: ..., heat_fuel_aux: ..., cool_fuel: ..., ...} where
    keys absent were not in the input.  All optional values may be "" = not selected.
    """
    # Detect legacy / fallback: if old fields present, derive new slots.
    legacy_fuel = _fuel_type(specs)
    legacy_electric = str(specs.get("electric_type") or "")

    # Seed defaults from legacy if we have no new-style fields
    if not specs.get("heat_fuel") and legacy_fuel:
        out: dict[str, Any] = {}
        # legacy electric_type = resistance → heat resistance, legacy electric_type = heat_pump → heat heat_pump
        if legacy_electric == "resistance":
            out["heat_fuel"] = "resistance"
        else:
            # anything else (including blank, heat_pump, or unknown) = heat pump proxy
            out["heat_fuel"] = "heat_pump"
        # legacy electric_type is not used directly for aux; derive from same logic
        out["heat_fuel_aux"] = out["heat_fuel"]
        # dual_fuel legacy = gas heat, electric cool
        if legacy_fuel == "dual_fuel":
            out["cool_fuel"] = "heat_pump"
        else:
            out["cool_fuel"] = "heat_pump"
        # cool_eta_pct absent from legacy → no override (eta 1.0 default)
        if specs.get("cool_eta_pct") is not None:
            out["cool_eta_pct"] = float(specs["cool_eta_pct"])
        return out

    # New-style: just read the three slot values; absent = ""
    out = dict(specs)
    # Ensure all three keys exist
    for k in ("heat_fuel", "heat_fuel_aux", "cool_fuel", "cool_eta_pct"):
        if k not in out:
            out[k] = ""
    # Normalize cool_eta_pct to float when set
    if out["cool_eta_pct"] not in ("", None):
        try:
            out["cool_eta_pct"] = float(out["cool_eta_pct"])
        except (ValueError, TypeError):
            out["cool_eta_pct"] = 1.0
    return out


def _heat_fuel(specs: dict[str, Any]) -> str:
    """Return the *active* heat fuel for pricing, per the new three-slot model."""
    normalized = _normalize_fuel_specs(specs)
    hf = str(normalized.get("heat_fuel") or "")
    if hf not in _HEAT_FUELS:
        hf = ""
    return hf


def _heat_aux_fuel(specs: dict[str, Any]) -> str:
    """Return the auxiliary heat fuel, if any (empty = none)."""
    normalized = _normalize_fuel_specs(specs)
    hf = str(normalized.get("heat_fuel_aux") or "")
    if hf not in _HEAT_FUELS:
        hf = ""
    return hf


def _cool_fuel(specs: dict[str, Any]) -> str:
    """Return the cooling fuel, if any (empty = none)."""
    normalized = _normalize_fuel_specs(specs)
    cf = str(normalized.get("cool_fuel") or "")
    if cf not in _COOL_FUELS:
        cf = ""
    return cf


def _cool_eta_pct(specs: dict[str, Any]) -> float | None:
    """Return cooling efficiency percent from the new slot, or None if absent."""
    normalized = _normalize_fuel_specs(specs)
    val = normalized.get("cool_eta_pct")
    if val is None or val == "":
        return None
    try:
        return float(val)
    except (ValueError, TypeError):
        return None


def _is_any_heat_fuel_burning(specs: dict[str, Any]) -> bool:
    """True when any active heat fuel is gas/oil/propane (i.e. needs AFUE pricing)."""
    normalized = _normalize_fuel_specs(specs)
    for k in ("heat_fuel", "heat_fuel_aux"):
        if str(normalized.get(k, "")) in _FUEL_BURNING:
            return True
    return False


def _is_heat_pump_primary(specs: dict[str, Any]) -> bool:
    """True when the primary heat fuel is heat_pump."""
    normalized = _normalize_fuel_specs(specs)
    return str(normalized.get("heat_fuel", "")) == "heat_pump"


def _is_resistance_primary(specs: dict[str, Any]) -> bool:
    """True when the primary heat fuel is resistance."""
    normalized = _normalize_fuel_specs(specs)
    return str(normalized.get("heat_fuel", "")) == "resistance"


def _fuel_cost_for(specs: dict[str, Any], settings: dict[str, Any], mode: str) -> float | None:
    """Typed $/input-kWh cost for fuel-burning heat, or None (electric/unpriced).

    Now handles: the three-slot model with per-fuel-type pricing, including
    fuel-fired cooling (cool_eta_pct) and aux-heat switchovers.
    """
    if mode != "heat":
        return None
    normalized = _normalize_fuel_specs(specs)
    # Build a list of candidate heat fuels that are *active* (not blank = excluded)
    candidates: list[str] = []
    for k in ("heat_fuel", "heat_fuel_aux"):
        v = str(normalized.get(k, ""))
        if v and v != "":
            candidates.append(v)
    # If no active heat fuel, return None (no fuel-burning pricing path)
    if not candidates:
        return None
    # For each candidate, compute its efficiency and weight; pick the cheapest per block
    # (The per-block dropping happens in _effective_price; here we just pick the best single weight.)
    best_weight: float | None = None
    for fuel in candidates:
        if fuel in _FUEL_BURNING:
            afue = _spec_float(normalized, "afue_pct")
            eta = 0.80 if afue is None else min(max(afue / 100.0, 0.4), 1.0)
            key = fuel  # gas / oil / propane
        elif fuel == "resistance":
            eta = 1.0
            key = None  # resistance has no typed cost, so None will be handled downstream
        elif fuel == "heat_pump":
            eta = _cop_eta(normalized)  # existing COP curve helper
            key = "electric"  # no typed fuel cost
        else:
            continue
        # Get typed fuel cost for this fuel
        if key is not None:
            costs = settings.get("fuel_costs")
            if not isinstance(costs, dict):
                continue
            value = costs.get(key)
            if isinstance(value, bool) or not isinstance(value, (int, float)):
                # If the fuel_costs entry is absent/None, treat as unpriced → skip this candidate
                continue
            fuel_cost = float(value)
        else:
            # heat_pump or resistance: no typed cost, use base efficiency path
            fuel_cost = None
        # Compute weight = fuel_cost / eta against shared reference
        reference = energy_cost_reference(settings)
        if reference > 0 and eta > 0 and fuel_cost is not None:
            weight = (fuel_cost / eta) / reference
            if best_weight is None or weight < best_weight:
                best_weight = weight
        # When fuel_cost is None (heat pump, resistance, or absent fuel_costs),
        # fall through to the base_multiplier path in _effective_price.
        # We only set a weight here when a true typed cost exists.
    return best_weight  # may be None if no candidate had a typed cost


def _capacity_ratio(t_out_c: float, specs: dict[str, Any]) -> float:
    """Heating capacity vs the 47 F (8.3 C) rating, from the low-temp point.

    Fuel-burning heat (gas/oil/propane, dual-fuel heat): ratio stays 1.0.
    Heat pump heat: low-temp capacity derate using new heat_fuel slot.
    Electric resistance heat: ratio stays 1.0.
    """
    normalized = _normalize_fuel_specs(specs)
    hf = str(normalized.get("heat_fuel", ""))
    # Fuel-burning: resistance stays flat regardless of outdoor temp
    if hf in _FUEL_BURNING or hf == "dual_fuel":
        return 1.0
    # Heat pump heat: apply low-temp derate
    if hf == "heat_pump":
        low_btu = _spec_float(normalized, "low_temp_btu")
        rated = _spec_float(normalized, "btu_heating") or _spec_float(normalized, "btu_head")
        low_pt = _spec_float(normalized, "low_temp_point_c")
        if not low_btu or not rated or low_pt is None:
            return 1.0
        ratio_low = min(max(low_btu / rated, 0.1), 1.0)
        if t_out_c >= 8.3:
            return 1.0
        if t_out_c <= low_pt:
            return ratio_low
        frac = (t_out_c - low_pt) / max(8.3 - low_pt, 1e-9)
        return ratio_low + (1.0 - ratio_low) * frac
    # Resistance heat: flat regardless
    if hf == "resistance":
        return 1.0
    # Unknown / blank → generic proxy
    return 1.0


def _efficiency_at(t_out_c: float, specs: dict[str, Any], t_hot_c: float, mode: str = "heat") -> float:
    """Delivered-heat efficiency at outdoor temp, by fuel and mode.

    Now uses the three-slot model: heat_fuel / heat_fuel_aux / cool_fuel / cool_eta_pct.
    Backward-compatible: legacy electric_type / fuel_type still works via normalization.
    """

    normalized = _normalize_fuel_specs(specs)
    fuel = str(normalized.get("fuel_type", _fuel_type(specs)) or "")

    if mode == "heat":
        # Check auxiliary heat: if primary is heat pump and aux is resistance,
        # switch to resistance efficiency below min operating temp.
        hf = str(normalized.get("heat_fuel", "") or "")
        hf_aux = str(normalized.get("heat_fuel_aux", "") or "")

        # Fuel-burning heat (gas/oil/propane, or aux also burning)
        if hf in _FUEL_BURNING or hf_aux in _FUEL_BURNING:
            afue = _spec_float(normalized, "afue_pct")
            eta = 0.80 if afue is None else min(max(afue / 100.0, 0.4), 1.0)
            return eta

        # Heat pump primary with resistance aux → switch to resistance below min operating temp
        if hf == "heat_pump" and hf_aux == "resistance":
            low_pt = _spec_float(normalized, "min_operating_temp_c")
            # Below the min operating temp, resistance eta 1.0 applies
            if t_out_c <= (low_pt if low_pt is not None else -50):
                return 1.0
            # Above the cutoff, use heat pump COP curve
            eta = _cop_eta(normalized)
            t_hot_k = t_hot_c + 273.15
            lift = max(t_hot_k - (t_out_c + 273.15), 1.0)
            cop = eta * (t_hot_k / lift) * (0.7 + 0.3 * _capacity_ratio(t_out_c, normalized))
            return min(max(cop, 0.8), 10.0)

        # Pure heat pump (no aux) — existing COP curve
        if hf == "heat_pump":
            eta = _cop_eta(normalized)
            t_hot_k = t_hot_c + 273.15
            lift = max(t_hot_k - (t_out_c + 273.15), 1.0)
            cop = eta * (t_hot_k / lift) * (0.7 + 0.3 * _capacity_ratio(t_out_c, normalized))
            return min(max(cop, 0.8), 10.0)

        # Resistance heat — eta 1.0 constant
        if _is_resistance(normalized):
            return 1.0

        # Blank / generic — fallback heat-pump proxy
        eta = _cop_eta(normalized)
        t_hot_k = t_hot_c + 273.15
        lift = max(t_hot_k - (t_out_c + 273.15), 1.0)
        cop = eta * (t_hot_k / lift) * (0.7 + 0.3 * _capacity_ratio(t_out_c, normalized))
        return min(max(cop, 0.8), 10.0)

    # cooling mode
    cf = str(normalized.get("cool_fuel", "") or "")
    cool_eta = _cool_eta_pct(specs)  # may be None

    if cf in _FUEL_BURNING:
        # Fuel-fired cooling: use cool_eta_pct if set, otherwise eta 1.0
        if cool_eta is not None:
            return min(max(cool_eta / 100.0, 0.1), 2.0)  # clamp reasonable range
        return 1.0

    if cf == "heat_pump" or cf == "":
        # Electric heat pump or no cooling fuel specified → existing COP curve
        eta = _cop_eta(normalized)
        t_cold_k = t_hot_c + 273.15
        lift = max((t_out_c + 273.15) - t_cold_k, 1.0)
        cop = eta * t_cold_k / lift
        return min(max(cop, 0.8), 10.0)

    # resistance cannot cool
    if _is_resistance(normalized) and cf != "heat_pump":
        return 1.0

    # fallback
    eta = _cop_eta(normalized)
    t_cold_k = t_hot_c + 273.15
    lift = max((t_out_c + 273.15) - t_cold_k, 1.0)
    cop = eta * t_cold_k / lift
    return min(max(cop, 0.8), 10.0)


def _cop_at(t_out_c: float, specs: dict[str, Any], t_hot_c: float, mode: str = "heat") -> float:
    """COP at outdoor temp (heating: hot side t_hot_c); see _efficiency_at."""
    return _efficiency_at(t_out_c, specs, t_hot_c, mode)


def _fuel_cost_for(specs: dict[str, Any], settings: dict[str, Any], mode: str) -> float | None:
    """Typed $/input-kWh cost for fuel-burning heat, or None (electric/unpriced).

    Handles the three-slot model: heat_fuel, heat_fuel_aux, cool_fuel, cool_eta_pct,
    while staying backward-compatible with legacy fuel_type / electric_type.
    """
    if mode != "heat":
        return None
    normalized = _normalize_fuel_specs(specs)
    # Gather every active heat fuel from the three-slot model
    candidates: list[str] = []
    for k in ("heat_fuel", "heat_fuel_aux"):
        v = str(normalized.get(k, ""))
        if v and v != "":
            candidates.append(v)
    # If no active heat fuel candidates, return None (no fuel-burning pricing path)
    if not candidates:
        return None
    # For each candidate, compute its per-unit cost and pick the cheapest
    best_weight: float | None = None
    for fuel in candidates:
        if fuel in _FUEL_BURNING:
            afue = _spec_float(normalized, "afue_pct")
            eta = 0.80 if afue is None else min(max(afue / 100.0, 0.4), 1.0)
            key = fuel  # gas / oil / propane
        elif fuel == "resistance":
            eta = 1.0
            key = None  # resistance has no typed fuel cost
        elif fuel == "heat_pump":
            eta = _cop_eta(normalized)
            key = "electric"  # no typed fuel cost entry
        else:
            continue
        # Get typed fuel cost; skip when absent so the backend falls through to
        # the base_multiplier path (unpriced) rather than forcing a zero cost.
        if key is not None:
            costs = settings.get("fuel_costs")
            if not isinstance(costs, dict):
                continue
            value = costs.get(key)
            if isinstance(value, bool) or not isinstance(value, (int, float)):
                # absent / null → treat as unpriced → skip this candidate
                continue
            fuel_cost = float(value)
        else:
            fuel_cost = None
        # Compute weight against shared reference; only record when a typed cost exists
        reference = energy_cost_reference(settings)
        if reference > 0 and eta > 0 and fuel_cost is not None:
            weight = (fuel_cost / eta) / reference
            if best_weight is None or weight < best_weight:
                best_weight = weight
        # When fuel_cost is None we let _effective_price fall through to the base path.
    return best_weight


def _effective_price(
    base_multiplier: float,
    specs: dict[str, Any],
    settings: dict[str, Any],
    t_out_c: float | None,
    t_hot_c: float,
    mode: str,
) -> float:
    """Per-block price weight: fuel cost / efficiency, unified $/kWh accounting.

    Now the cheapest-per-block heat fuel wins, with heat-pump cut-out below min operating
    temp when an aux heat is present. Cooling uses the single active cool fuel.
    """
    # For heat mode, compute per-block weight by the cheapest active heat fuel
    if mode == "heat":
        normalized = _normalize_fuel_specs(specs)
        # Build active candidates (non-blank heat fuels)
        candidates: list[str] = []
        for k in ("heat_fuel", "heat_fuel_aux"):
            v = str(normalized.get(k, ""))
            if v and v != "":
                candidates.append(v)
        # If no active heat fuel, fall through to base-only path
        if not candidates:
            # compute standard efficiency path (backward-compatible)
            eta = _efficiency_at(t_out_c if t_out_c is not None else 0.0, normalized, t_hot_c, mode)
            if t_out_c is None:
                return base_multiplier
            return base_multiplier / eta if eta > 0 else base_multiplier

        # We have candidates: pick the cheapest per block
        # (the block-level outdoor temp is already baked into _efficiency_at; we just
        # need the cheapest weight across candidates at that same outdoor temp)
        best_weight: float | None = None
        for fuel in candidates:
            if fuel in _FUEL_BURNING:
                afue = _spec_float(normalized, "afue_pct")
                eta = 0.80 if afue is None else min(max(afue / 100.0, 0.4), 1.0)
                key = fuel
            elif fuel == "resistance":
                eta = 1.0
                key = None
            elif fuel == "heat_pump":
                eta = _cop_eta(normalized)
                key = "electric"
            else:
                continue
            # Get typed fuel cost for this candidate
            if key is not None:
                costs = settings.get("fuel_costs")
                if not isinstance(costs, dict):
                    continue
                value = costs.get(key)
                if isinstance(value, bool) or not isinstance(value, (int, float)):
                    # absent / null → unpriced → this candidate has no typed cost, skip weight calc
                    # but we still compute eta below for the fallback
                    fuel_cost = None
                else:
                    fuel_cost = float(value)
            else:
                fuel_cost = None
            # Compute weight when a typed cost exists
            reference = energy_cost_reference(settings)
            if reference > 0 and eta > 0 and fuel_cost is not None:
                weight = (fuel_cost / eta) / reference
                if best_weight is None or weight < best_weight:
                    best_weight = weight
            # When fuel_cost is None, fall through to the base path after the loop

        # After checking all candidates, if we found a cheapest weight, return it;
        # otherwise fall through to the standard efficiency path below.
        if best_weight is not None:
            return min(max(best_weight, TOU_MULTIPLIER_FLOOR), TOU_MULTIPLIER_CAP)

        # No candidate had a typed cost → fall to standard efficiency path
        eta = _efficiency_at(t_out_c if t_out_c is not None else 0.0, normalized, t_hot_c, mode)
        if t_out_c is None:
            return base_multiplier
        return base_multiplier / eta if eta > 0 else base_multiplier

    # cooling mode — single active cool fuel
    normalized = _normalize_fuel_specs(specs)
    cf = str(normalized.get("cool_fuel", "") or "")
    # When no active cool fuel, default to generic electric COP path
    if not cf:
        eta = _cop_eta(normalized)
        t_cold_k = t_hot_c + 273.15
        lift = max((t_out_c + 273.15) - t_cold_k, 1.0)
        cop = eta * t_cold_k / lift
        return min(max(cop, 0.8), 10.0)

    # Fuel-fired cooling
    if cf in _FUEL_BURNING:
        cool_eta = _cool_eta_pct(normalized)
        if cool_eta is not None:
            # eta from the nameplate percent; default to 1.0 if absent
            eta = min(max(cool_eta / 100.0, 0.1), 2.0)
        else:
            eta = 1.0
        # Fuel-fired cooling has no COP curve; weight = fuel cost / eta against reference
        reference = energy_cost_reference(settings)
        if reference > 0 and eta > 0:
            costs = settings.get("fuel_costs")
            if isinstance(costs, dict):
                value = costs.get(cf)
                if isinstance(value, (int, float)) and not isinstance(value, bool):
                    fuel_cost = float(value)
                    weight = (fuel_cost / eta) / reference
                    return min(max(weight, TOU_MULTIPLIER_FLOOR), TOU_MULTIPLIER_CAP)
        # Fall back to base when no fuel cost known
        return base_multiplier

    # Electric heat pump cooling
    if cf == "heat_pump":
        eta = _cop_eta(normalized)
        t_cold_k = t_hot_c + 273.15
        lift = max((t_out_c + 273.15) - t_cold_k, 1.0)
        cop = eta * t_cold_k / lift
        return min(max(cop, 0.8), 10.0)

    # Fallback
    eta = _cop_eta(normalized)
    t_cold_k = t_hot_c + 273.15
    lift = max((t_out_c + 273.15) - t_cold_k, 1.0)
    cop = eta * t_cold_k / lift
    return min(max(cop, 0.8), 10.0)


def _partload_penalty(specs: dict[str, Any]) -> Callable[[float], float] | None:
    """Efficiency penalty vs power fraction, by modulation type (or None).

    Burner staging (fuel-burning and resistance heat) wins over compressor
    type: single-stage prefers completing blocks (the fixed-speed shape),
    two-stage has a mild mid-load sweet spot, modulating is inverter-like
    with a turndown penalty at very low fire.
    Also handles the new three-slot model: heat_fuel / heat_fuel_aux.
    """
    normalized = _normalize_fuel_specs(specs)
    hf = str(normalized.get("heat_fuel", "") or "")
    hf_aux = str(normalized.get("heat_fuel_aux", "") or "")

    # If any active heat fuel is fuel-burning or resistance, use burner staging
    if hf in _FUEL_BURNING or hf_aux in _FUEL_BURNING or hf == "resistance" or hf_aux == "resistance":
        burner = str(normalized.get("burner_stages") or "")
        if burner == "single_stage":
            return lambda f: 1.0 + 0.6 * (1.0 - f)
        if burner == "two_stage":
            return lambda f: 1.0 + 0.25 * (f - 0.65) ** 2
        if burner == "modulating":
            return lambda f: 1.0 + 0.35 * (f - 0.6) ** 2 + 1.2 * max(0.0, 0.35 - f)
        if _is_resistance(normalized):
            return lambda f: 1.0 + 0.6 * (1.0 - f)
        kind = str(normalized.get("inverter_type") or "")
        if kind == "inverter":
            return lambda f: 1.0 + 0.35 * (f - 0.6) ** 2
        if kind == "dual_stage":
            return lambda f: 1.0 + 0.2 * (f - 0.5) ** 2
        if kind == "fixed_speed":
            return lambda f: 1.0 + 0.6 * (1.0 - f)
        return None

    # Primary heat is heat pump — compressor-type penalties apply
    if hf == "heat_pump":
        burner = str(normalized.get("burner_stages") or "")
        if burner == "single_stage":
            return lambda f: 1.0 + 0.6 * (1.0 - f)
        if burner == "two_stage":
            return lambda f: 1.0 + 0.25 * (f - 0.65) ** 2
        if burner == "modulating":
            return lambda f: 1.0 + 0.35 * (f - 0.6) ** 2 + 1.2 * max(0.0, 0.35 - f)
        kind = str(normalized.get("inverter_type") or "")
        if kind == "inverter":
            return lambda f: 1.0 + 0.35 * (f - 0.6) ** 2
        if kind == "dual_stage":
            return lambda f: 1.0 + 0.2 * (f - 0.5) ** 2
        if kind == "fixed_speed":
            return lambda f: 1.0 + 0.6 * (1.0 - f)
        return None

    # No active heat fuel (blank) → no penalty (None signals legacy behavior)
    return None


def _spec_float(specs: dict[str, Any], key: str) -> float | None:
    value = specs.get(key)
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        return None
    return float(value)


def _cop_eta(specs: dict[str, Any]) -> float:
    """Second-law efficiency anchored on SEER2 when the nameplate gives one."""
    seer2 = _spec_float(specs, "seer2") or _spec_float(specs, "seer")
    if seer2:
        # SEER (BTU/Wh) to COP is /3.412; the cooling rating point's Carnot
        # COP (24 C cold side, 35 C hot side) is ~27, a stable anchor.
        eta = (seer2 / 3.412) / 27.0
    else:
        eta = 0.45
    if str(specs.get("inverter_type") or "") == "fixed_speed":
        eta *= 0.92
    return min(max(eta, 0.15), 0.7)


def _capacity_ratio(t_out_c: float, specs: dict[str, Any]) -> float:
    """Heating capacity vs the 47 F (8.3 C) rating, from the low-temp point.

    Fuel-burning and resistance heat deliver rated output regardless of
    outdoor temperature: ratio stays 1.0.
    """
    if _fuel_type(specs) in (*_FUEL_BURNING, "dual_fuel") or _is_resistance(specs):
        return 1.0
    low_btu = _spec_float(specs, "low_temp_btu")
    rated = _spec_float(specs, "btu_heating") or _spec_float(specs, "btu_head")
    low_pt = _spec_float(specs, "low_temp_point_c")
    if not low_btu or not rated or low_pt is None:
        return 1.0
    ratio_low = min(max(low_btu / rated, 0.1), 1.0)
    if t_out_c >= 8.3:
        return 1.0
    if t_out_c <= low_pt:
        return ratio_low
    frac = (t_out_c - low_pt) / max(8.3 - low_pt, 1e-9)
    return ratio_low + (1.0 - ratio_low) * frac


def _efficiency_at(t_out_c: float, specs: dict[str, Any], t_hot_c: float, mode: str = "heat") -> float:
    """Delivered-heat efficiency at outdoor temp, by fuel and mode.

    - Fuel-burning heat (gas/oil/propane, dual-fuel heat): AFUE, constant.
    - Electric resistance heat: 1.0, constant.
    - Heat pump (default electric): Carnot-scaled COP curve, SEER2-anchored
      eta, low-temp capacity derate. Cooling mirrors it; a pure fuel-burning
      device has no cooling efficiency to model (neutral 1.0).
    """
    fuel = _fuel_type(specs)
    if mode == "heat":
        if fuel in _FUEL_BURNING or fuel == "dual_fuel":
            afue = _spec_float(specs, "afue_pct")
            eta = 0.80 if afue is None else min(max(afue / 100.0, 0.4), 1.0)
            return eta
        if _is_resistance(specs):
            return 1.0
        eta = _cop_eta(specs)
        t_hot_k = t_hot_c + 273.15
        lift = max(t_hot_k - (t_out_c + 273.15), 1.0)
        cop = eta * (t_hot_k / lift) * (0.7 + 0.3 * _capacity_ratio(t_out_c, specs))
        return min(max(cop, 0.8), 10.0)
    # cooling
    if fuel in _FUEL_BURNING:
        return 1.0
    if _is_resistance(specs) and not (_spec_float(specs, "seer2") or _spec_float(specs, "seer")):
        return 1.0
    eta = _cop_eta(specs)
    t_cold_k = t_hot_c + 273.15
    lift = max((t_out_c + 273.15) - t_cold_k, 1.0)
    cop = eta * t_cold_k / lift
    return min(max(cop, 0.8), 10.0)


def _cop_at(t_out_c: float, specs: dict[str, Any], t_hot_c: float, mode: str = "heat") -> float:
    """COP at outdoor temp (heating: hot side t_hot_c); see _efficiency_at."""
    return _efficiency_at(t_out_c, specs, t_hot_c, mode)


def _fuel_cost_for(specs: dict[str, Any], settings: dict[str, Any], mode: str) -> float | None:
    """Typed $/input-kWh cost for fuel-burning heat, or None (electric/unpriced)."""
    if mode != "heat":
        return None
    fuel = _fuel_type(specs)
    if fuel not in (*_FUEL_BURNING, "dual_fuel"):
        return None
    key = "gas" if fuel == "dual_fuel" else fuel
    costs = settings.get("fuel_costs")
    if not isinstance(costs, dict):
        return None
    value = costs.get(key)
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        return None
    return float(value)


def _effective_price(
    base_multiplier: float,
    specs: dict[str, Any],
    settings: dict[str, Any],
    t_out_c: float | None,
    t_hot_c: float,
    mode: str,
) -> float:
    """Per-block price weight: fuel cost / efficiency, unified $/kWh accounting.

    Fuel-burning heat is priced from its typed fuel cost per delivered kWh
    against the shared cost reference (unpriced fuel inherits the average,
    so its weight is flat). Electric heat divides the tariff multiplier by
    COP (heat pump) or 1.0 (resistance).
    """
    fuel_cost = _fuel_cost_for(specs, settings, mode)
    if fuel_cost is not None:
        eta = _efficiency_at(t_out_c if t_out_c is not None else 0.0, specs, t_hot_c, mode)
        reference = energy_cost_reference(settings)
        if reference > 0 and eta > 0:
            weight = (fuel_cost / eta) / reference
            return min(max(weight, TOU_MULTIPLIER_FLOOR), TOU_MULTIPLIER_CAP)
        return base_multiplier
    if t_out_c is None:
        return base_multiplier
    eta = _efficiency_at(t_out_c, specs, t_hot_c, mode)
    return base_multiplier / eta if eta > 0 else base_multiplier


def _partload_penalty(specs: dict[str, Any]) -> Callable[[float], float] | None:
    """Efficiency penalty vs power fraction, by modulation type (or None).

    Burner staging (fuel-burning and resistance heat) wins over compressor
    type: single-stage prefers completing blocks (the fixed-speed shape),
    two-stage has a mild mid-load sweet spot, modulating is inverter-like
    with a turndown penalty at very low fire.
    """
    burner = str(specs.get("burner_stages") or "")
    if burner == "single_stage":
        return lambda f: 1.0 + 0.6 * (1.0 - f)
    if burner == "two_stage":
        return lambda f: 1.0 + 0.25 * (f - 0.65) ** 2
    if burner == "modulating":
        return lambda f: 1.0 + 0.35 * (f - 0.6) ** 2 + 1.2 * max(0.0, 0.35 - f)
    if _is_resistance(specs):
        return lambda f: 1.0 + 0.6 * (1.0 - f)
    kind = str(specs.get("inverter_type") or "")
    if kind == "inverter":
        return lambda f: 1.0 + 0.35 * (f - 0.6) ** 2
    if kind == "dual_stage":
        return lambda f: 1.0 + 0.2 * (f - 0.5) ** 2
    if kind == "fixed_speed":
        return lambda f: 1.0 + 0.6 * (1.0 - f)
    return None


def _forecast_points(forecast: list[dict] | None) -> list[tuple[float | None, float]]:
    """(epoch-or-None, temperature) hourly points from a forecast list."""
    points: list[tuple[float | None, float]] = []
    for entry in forecast or []:
        if not isinstance(entry, dict):
            continue
        temp = entry.get("temperature")
        if isinstance(temp, bool) or not isinstance(temp, (int, float)):
            continue
        raw = entry.get("datetime")
        ts: float | None = None
        if isinstance(raw, datetime):
            ts = raw.timestamp()
        elif isinstance(raw, str):
            parsed = dt_util.parse_datetime(raw)
            if parsed is not None:
                ts = parsed.timestamp()
        points.append((ts, float(temp)))
    return points


def _forecast_temp_at(
    points: list[tuple[float | None, float]], ts: float, start_ts: float | None = None
) -> float | None:
    """Forecast temperature covering ts (index-based when entries lack times)."""
    if not points:
        return None
    if points[0][0] is not None:
        chosen = points[0][1]
        for pts_ts, temp in points:
            if pts_ts is not None and pts_ts <= ts:
                chosen = temp
        return chosen
    idx = int(max(ts - (start_ts if start_ts is not None else ts), 0.0) // 3600.0)
    return points[min(idx, len(points) - 1)][1]


def _hhmm_to_minutes(raw: Any) -> int | None:
    """Parse ``HH:MM`` into minutes past local midnight, or None."""
    parts = str(raw or "").split(":")
    if len(parts) < 2:
        return None
    try:
        hour, minute = int(parts[0]), int(parts[1])
    except ValueError:
        return None
    if not (0 <= hour <= 23 and 0 <= minute <= 59):
        return None
    return hour * 60 + minute


def _value_candidate(value: Any, plain: float, comfort: float | None = None, eco: float | None = None) -> float | None:
    """Resolve a record value against the plain schedule target.

    "comfort" and "eco" name the room's own configured targets (the same
    values the schedule section edits), so a rule tracks the room instead of
    freezing a number; the caller passes the side-appropriate pair.
    """
    if not isinstance(value, dict):
        return None
    mode = str(value.get("mode") or "set")
    try:
        if mode == "shift":
            delta = abs(float(value.get("delta")))  # type: ignore[arg-type]
            if str(value.get("direction") or "raise") == "lower":
                delta = -delta
            return plain + delta
        if mode in ("comfort", "eco"):
            base = comfort if mode == "comfort" else eco
            return None if base is None else float(base)
        return float(value.get("temp"))  # type: ignore[arg-type]
    except (TypeError, ValueError):
        return None


def _arrive_candidate(
    value: Any,
    window: dict[str, Any],
    ts: float,
    decay: DecayFn | None,
    is_heat: bool,
    comfort: float | None = None,
    eco: float | None = None,
) -> float | None:
    """Decay-derived floor for an ``arrive`` record at *ts*.

    The promise is a temperature *at* the window's end. A room cooling
    toward it loses heat exponentially (Newton): the floor now is the end
    temperature grown backwards along the curve, so heating stops when the
    derived floor meets the room and the drift alone lands exactly on the
    promise. Without a learned model (or when the drift points the wrong
    way) this degrades to the flat target — classic coast behavior.
    """
    if not isinstance(value, dict) or str(value.get("mode")) != "arrive":
        return None
    named = str(value.get("to") or "")
    if named in ("comfort", "eco"):
        temp = comfort if named == "comfort" else eco
    else:
        try:
            temp = float(value.get("temp"))  # type: ignore[arg-type]
        except (TypeError, ValueError):
            return None
    if temp is None:
        return None
    if decay is None:
        return temp
    alpha, t_out = decay
    if is_heat and t_out >= temp:
        return temp
    if not is_heat and t_out <= temp:
        return temp
    dt_hours = max(window["end"] - ts, 0.0) / 3600.0
    exponent = min(max(alpha * dt_hours, 0.0), TOU_ARRIVAL_EXPONENT_CAP)
    return t_out + (temp - t_out) * math.exp(exponent)


def _active_window(windows: list[dict[str, Any]], ts: float) -> dict[str, Any] | None:
    found: dict[str, Any] | None = None
    for w in windows:
        if w["start"] <= ts < w["end"]:
            found = w  # list order = priority: the later record wins
    return found


def _heat_guarded(cand: float, shaped: float, plain: float, mold_active: bool, vacation_now: bool) -> bool:
    """True when a heating-side candidate must be rejected (safety wins)."""
    return (mold_active and cand < shaped) or (vacation_now and cand > plain)


def _apply_tariff_windows(
    windows: list[dict[str, Any]],
    ts: float,
    plain: float | None,
    shaped: float,
    clamp_min: float,
    clamp_max: float,
    mold_active: bool,
    vacation_now: bool,
    is_heat: bool,
    decay: DecayFn | None = None,
    comfort: float | None = None,
    eco: float | None = None,
) -> float | None:
    """Tariff schedule records replace tier shaping on their side (chain step 4)."""
    if plain is None:
        return None  # off stays off: no tariff record activates a side
    active = _active_window(windows, ts)
    if active is None:
        return shaped
    rec = active["rec"]
    value = rec.get("value")
    if isinstance(value, dict) and str(value.get("mode")) == "to_mode":
        # A change-mode record: the side keeps running only when the chosen
        # climate mode still commands it (auto runs both, heat_only only heats,
        # cool_only only cools); every parked mode stops its side.
        to = str(value.get("to") or "")
        keeps = to == "auto" or (to == "heat_only" if is_heat else to == "cool_only")
        return shaped if keeps else None
    cand = _arrive_candidate(value, active, ts, decay, is_heat, comfort, eco)
    if cand is None:
        cand = _value_candidate(value, plain, comfort, eco)
    if cand is None:
        return shaped

    if rec.get("guard"):
        # Migrated legacy coast: one-way drift versus the schedule, shaping
        # bypassed — exactly the old coast-window semantics.
        if is_heat:
            return cand if cand < plain else plain
        return cand if cand > plain else plain
    cand = min(max(cand, clamp_min), clamp_max)
    if is_heat and _heat_guarded(cand, shaped, plain, mold_active, vacation_now):
        return shaped
    return cand


@dataclass
class TouSegment:
    """A contiguous stretch of one tariff tier inside the horizon."""

    start: float
    end: float
    tier: str
    # Real price for this stretch when the source supplies one (forecast slot,
    # manual rate window, next-change sensor). None means "resolve by tier".
    rate: float | None = None


class TouTimeline:
    """Tier timeline covering [now, now + horizon] with no gaps.

    ``past_edges`` carries recently observed tier transitions (ts, from, to)
    that lie *before* the horizon: rules anchored on a period that has just
    ended - the arrive-by-clock coast - keep their live window instead of
    re-anchoring to the next occurrence the moment the boundary passes.
    """

    def __init__(
        self,
        segments: list[TouSegment],
        *,
        current_tier: str,
        current_rate: float | None,
        past_edges: list[tuple[float, str, str]] | None = None,
        tier_since: tuple[str, float] | None = None,
    ) -> None:
        self.segments = segments
        self.current_tier = current_tier
        self.current_rate = current_rate
        self.past_edges: list[tuple[float, str, str]] = list(past_edges or [])
        # (tier, start_ts) of the period running right now, when known.
        self.tier_since = tier_since

    def _segment_at(self, ts: float) -> TouSegment | None:
        if not self.segments:
            return None
        if ts <= self.segments[0].start:
            return self.segments[0]
        for seg in self.segments:
            if seg.start <= ts < seg.end:
                return seg
        return self.segments[-1]

    def tier_at(self, ts: float) -> str:
        """Return the tier covering *ts* (clamped to the timeline edges)."""
        segment = self._segment_at(ts)
        return segment.tier if segment else TOU_TIER_UNKNOWN

    def rate_at(self, ts: float) -> float | None:
        """Return an explicit block price, or the active source's typed cost."""
        segment = self._segment_at(ts)
        if segment is None:
            return None
        if segment.rate is not None:
            return segment.rate
        if segment.tier == self.current_tier:
            return self.current_rate
        return None

    def boundaries(self) -> list[tuple[float, str, str]]:
        """Return (ts, tier_before, tier_after) for every change in the horizon."""
        out: list[tuple[float, str, str]] = []
        for prev, nxt in zip(self.segments, self.segments[1:], strict=False):
            if nxt.tier != prev.tier:
                out.append((nxt.start, prev.tier, nxt.tier))
        return out

    def next_boundary_after(self, ts: float, to_tier: str | None = None) -> float | None:
        """First change after *ts* (optionally into *to_tier*), or None.

        Considers observed past edges too: a period that ended between "now" and
        the last rebuild still bounds the windows it anchored, so a tier rule
        dies at the flip the sensor reported instead of riding a painted
        continuation toward the next announced hop.
        """
        cands = [*self.boundaries(), *(e for e in self.past_edges if e[0] > ts)]
        for b_ts, _, tier_after in sorted(cands, key=lambda e: e[0]):
            if b_ts > ts and (to_tier is None or tier_after == to_tier):
                return b_ts
        return None


#: The ladder seen through electricity-price eyes: what the surviving price
#: consumers (target shift, heat-source choice, analytics levels) read from
#: the tariff timeline. ultra_low is cheap too — the deep trough just ranks
#: further below.
_TIER_TO_LEVEL: dict[str, str] = {
    TOU_TIER_PEAK: LEVEL_EXPENSIVE,
    TOU_TIER_MID: LEVEL_NORMAL,
    TOU_TIER_OFF: LEVEL_CHEAP,
    TOU_TIER_ULTRA_LOW: LEVEL_CHEAP,
}


@dataclass
class TouPriceSignal(PriceSignal):
    """The tariff timeline served through the electricity-price interface.

    The price consumers of the base feature keep reading the exact signal
    they always did — ``level_at``, ``direction_at``, ``price_at`` — but the
    answers come from the TOU engine: levels from the tier ladder, directions
    from the future segments of the horizon, prices from the live reading in
    the current hour and the persisted last-known cost of a tier elsewhere.
    This is what lets one tariff brain serve both vocabularies.
    """

    segments: list[TouSegment] = field(default_factory=list)
    tier_prices: dict[str, float] = field(default_factory=dict)

    @property
    def has_forecast(self) -> bool:
        return len(self.segments) > 1

    def forecast_hours(self) -> float:
        return sum(max(s.end - max(s.start, self.now), 0.0) for s in self.segments) / 3600.0

    def _tier_at(self, ts: float) -> str:
        for seg in self.segments:
            if seg.start <= ts < seg.end:
                return seg.tier
        if not self.segments:
            return TOU_TIER_UNKNOWN
        if ts < self.segments[0].start:
            return self.segments[0].tier
        return self.segments[-1].tier

    def level_at(self, ts: float) -> str | None:
        if not self.segments:
            return self.current_level
        return _TIER_TO_LEVEL.get(self._tier_at(ts))

    def price_at(self, ts: float) -> float | None:
        if self._is_current(ts) and self.current_price is not None:
            return self.current_price
        # An announced rate is knowledge even when the announced tier is not:
        # read the segment's own price before falling back to a tier lookup.
        for seg in self.segments:
            if seg.start <= ts < seg.end and seg.rate is not None:
                return seg.rate
        return self.tier_prices.get(self._tier_at(ts))

    def direction_at(self, ts: float) -> int:
        """+1 charge while cheap (an expensive stretch follows, or nothing is
        known about the future), -1 coast while expensive, 0 leave alone —
        the base semantics, answered from the tier horizon."""
        level = self.level_at(ts)
        if level == LEVEL_EXPENSIVE:
            return -1
        if level != LEVEL_CHEAP:
            return 0
        if len(self.segments) <= 1:
            return 1  # no future to check: like the base without a forecast
        horizon = ts + PRICE_LOOKAHEAD_H * 3600.0
        for seg in self.segments:
            if seg.start > ts and seg.start < horizon:
                lvl = _TIER_TO_LEVEL.get(seg.tier)
                if lvl == LEVEL_EXPENSIVE:
                    return 1
                if lvl is None and seg.rate is not None and self.current_price:
                    # An announced price higher than the current one is an
                    # announced rise, even when no period name came with it.
                    if seg.rate > self.current_price:
                        return 1
        return 0


class TouManager:
    """Owns the tariff source reading and the timeline the TOU layers share."""

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        self._timeline: TouTimeline | None = None
        self._source_kind: str = TOU_SOURCE_NONE
        self._rate_unit: str = ""
        # Extra-tier debounce: tier id -> when its sensor first read active.
        # Plus the grid tariff underneath any holding extra tier, so a
        # dropped generator flag resumes exactly where the grid left off.
        self._tier_edges: dict[str, float] = {}
        self._grid_tier: str = TOU_TIER_UNKNOWN
        self._grid_rate: float | None = None
        # Tier-dictionary observations (in-memory, rebuilt as cycles read the
        # sources): raw period states -> what they mapped to. They feed the
        # settings panel's "tiers as your source feeds them" block; a restart
        # simply clears them.
        self._observed_states: dict[str, dict[str, Any]] = {}
        # Persisted price history per tier (settings["tou_price_history"]): the
        # last valid cost, a rolling min/max window and a count. Seeded from
        # settings on the first build and written back (throttled) when values
        # change, so a provider outage cannot blind the panel — or the rate
        # tier fallback.
        self._price_history: dict[str, dict[str, Any]] = {}
        self._history_loaded = False
        self._history_dirty = False
        self._history_saved = 0.0
        # Relative-classification memory (PR-04a parity with the base price
        # manager): recent (ts, price) samples for threshold-free ranking,
        # seeded once from the recorded history, plus the steady gate that
        # keeps a flickering price from moving the tier.
        self._observed_prices: list[tuple[float, float]] = []
        self._observed_seeded = False
        self._held_tier: str | None = None
        self._pending_tier: tuple[str, float] | None = None
        # Tier transitions observed while running: (ts, from, to). The timeline
        # only paints from "now", so without this memory an "arrive by clock"
        # coast - anchored on the period that just ENDED - would vanish at the
        # boundary it was built to survive and re-anchor to the next period.
        # A restart loses the memory: the coast resumes at the next observed
        # transition, which daily use always covers before the promise is due.
        self._tier_since: tuple[str, float] | None = None
        self._past_edges: list[tuple[float, str, str]] = []

    @property
    def timeline(self) -> TouTimeline | None:
        """Return the timeline computed by the last cycle."""
        return self._timeline

    # ------------------------------------------------------------------
    # Timeline construction
    # ------------------------------------------------------------------

    async def async_build_timeline(
        self,
        settings: dict[str, Any],
        *,
        history_loader: Callable[[], Awaitable[list[tuple[float, float]]]] | None = None,
    ) -> TouTimeline | None:
        """Read the configured sources and build the horizon timeline.

        Returns None when the feature is disabled. A missing or unavailable
        source yields a timeline with ``current_tier`` unknown, which shapes
        nothing — behavior is identical to TOU being off. ``tou_lookahead``
        picks which future source counts (calendars, next-change, or none);
        "auto" keeps the legacy order: calendars, with next-change as the
        fallback when no calendar window covers the horizon. ``history_loader``
        (the coordinator's recorded prices) seeds the relative-ranking series
        once per process so threshold-free classification survives a restart.
        """
        if not settings.get("tou_enabled", False):
            self._timeline = None
            self._source_kind = TOU_SOURCE_NONE
            return None

        now = time.time()
        horizon = now + TOU_TIMELINE_HORIZON_MINUTES * 60.0

        self._load_price_history(settings)
        await self._load_observed_prices(history_loader)
        current, rate, unit, source = self._resolve_current_tier(settings)
        # The grid tariff keeps being tracked underneath; an active extra
        # tier (generator running, solar producing) overrides it for this
        # cycle's state, price and rule anchoring — nothing about the grid
        # reading is lost when the flag drops.
        self._grid_tier, self._grid_rate = current, rate
        current, rate, unit, source = self._apply_extra_tiers(settings, current, rate, unit, source, now)
        self._source_kind = source
        self._rate_unit = unit
        self._track_tier_edges(settings, current, now)

        lookahead = str(settings.get("tou_lookahead") or "auto")
        events: list[tuple[float, float, str, float | None]] = []
        if lookahead in ("auto", "calendar"):
            for entry in settings.get("tou_calendar_entities") or []:
                entity_id = str(entry.get("entity_id", ""))
                tier = str(entry.get("tier", ""))
                if not entity_id or tier not in (TOU_TIER_PEAK, TOU_TIER_MID, TOU_TIER_OFF, TOU_TIER_ULTRA_LOW):
                    continue
                for ev_start, ev_end in await self._async_calendar_windows(entity_id, now, horizon):
                    events.append((ev_start, ev_end, tier, None))
            for win_start, win_end, win_tier, win_rate in self._rate_window_events(settings, now, horizon):
                events.append((win_start, win_end, win_tier, win_rate))
            if not events:
                # Forecast-curve parity source: a rate entity publishing its
                # prices as attributes (Nordpool raw_today, EPEX data, Octopus
                # event rates…) is a calendar the utility already maintains —
                # read it as one. Explicit calendars and manual windows outrank
                # it; it never fights them.
                events.extend(self._forecast_events(settings, now, horizon))

        if not events and lookahead in ("auto", "next_change", "next_change_rate"):
            next_ts, next_tier, next_rate, next_unit = self._resolve_next_view(settings, lookahead)
            if next_ts is not None and now < next_ts < horizon and (next_tier is not None or next_rate is not None):
                # The announced hop is knowledge: the utility itself declares a next
                # period, by name and/or by its price, at a known time. Paint it as
                # declared - an announced rate without a name is a KNOWN future price
                # under an UNKNOWN tier, never a continuation of the current one.
                # The optimizer needs at least two prices to trade against; this
                # segment is the second.
                events.append((next_ts, horizon, next_tier or TOU_TIER_UNKNOWN, next_rate))
            if next_tier is not None and next_rate is not None:
                # The provider's price for the upcoming period is a real cost
                # observation of that tier: keep it now, so the tier row can
                # answer "(last known)" before the period ever starts.
                self._observe_rate(next_tier, next_rate, next_unit)

        segments = self._paint_segments(now, horizon, current, events)
        timeline = TouTimeline(
            segments,
            current_tier=current,
            current_rate=rate,
            past_edges=list(self._past_edges),
            tier_since=self._tier_since,
        )
        self._timeline = timeline
        await self._async_persist_history()
        return timeline

    def emergency_timeline(self, settings: dict[str, Any]) -> None:
        """Fallback timeline after a failed build: the tier the sources report
        right now and nothing else. Rules anchored on it may fire (it is
        observed), nothing is predicted, and the next successful cycle replaces
        it. A stale timeline must never steer control silently."""
        try:
            current, rate, _unit, _source = self._resolve_current_tier(settings)
            if current == TOU_TIER_UNKNOWN:
                self._timeline = None
                return
            now = time.time()
            self._timeline = TouTimeline(
                [TouSegment(start=now, end=now + TOU_TIMELINE_HORIZON_MINUTES * 60.0, tier=current, rate=rate)],
                current_tier=current,
                current_rate=rate,
                tier_since=self._tier_since,
            )
        except Exception:  # noqa: BLE001
            _LOGGER.exception("Emergency tariff timeline failed too; TOU pauses this cycle")
            self._timeline = None

    def _track_tier_edges(self, settings: dict[str, Any], tier: str, now: float) -> None:
        """Remember tier changes the freshly painted timeline cannot see.

        Segments cover [now, now + horizon], so where the running period began
        and where it ended are invisible once they pass. Rules anchored on a
        period (the arrive-by-clock charge opens at the period's observed
        start; a tier-window rule ends at the period's observed end) would
        otherwise vanish at - or leap past - the boundaries they exist for,
        re-anchoring to the period's next occurrence instead. This memory
        keeps every observed boundary until the horizon passes it: a flip as
        (ts, from, to) and each period's start as (ts, tier, tier).

        The first sight of a tier also seeds the running period's true start
        from the period entity's own ``last_changed`` when the source knows
        it, so the rules measure from the tier's real beginning even right
        after a restart.
        """
        if tier == TOU_TIER_UNKNOWN:
            return  # a source blip is not a tier edge
        if self._tier_since is None:
            start = now
            if self._source_kind == TOU_SOURCE_PERIOD:
                state = self.hass.states.get(str(settings.get("tou_period_entity") or ""))
                changed = getattr(state, "last_changed", None) if state is not None else None
                if isinstance(changed, datetime):
                    ts = changed.timestamp()
                    if now - TOU_TIMELINE_HORIZON_MINUTES * 60.0 <= ts <= now:
                        start = ts
            self._tier_since = (tier, start)
            self._remember_edge(start, tier, tier)
            return
        if self._tier_since[0] == tier:
            return
        self._remember_edge(now, self._tier_since[0], tier)
        self._remember_edge(now, tier, tier)  # the new period's start anchor
        self._tier_since = (tier, now)

    def _remember_edge(self, ts: float, frm: str, to: str) -> None:
        """Keep a recently observed boundary, trimmed to the horizon window."""
        self._past_edges.append((ts, frm, to))
        cutoff = ts - TOU_TIMELINE_HORIZON_MINUTES * 60.0
        self._past_edges = [edge for edge in self._past_edges if edge[0] >= cutoff][-64:]

    def _resolve_current_tier(self, settings: dict[str, Any]) -> tuple[str, float | None, str, str]:
        """Return (tier, rate, rate_unit, source_kind) for *now*.

        ``tou_tier_source`` selects which source may answer; "auto" keeps the
        legacy cascade (period -> flags -> rate). The numeric rate is always
        read when a cost sensor is bound — it feeds the rate sensors and the
        price display even when another source classifies the tier.
        """
        mode = str(settings.get("tou_tier_source") or "auto")
        period_entity = str(settings.get("tou_period_entity") or "")
        if period_entity and mode in ("auto", "period"):
            state = self.hass.states.get(period_entity)
            if state is not None and state.state not in ("unavailable", "unknown"):
                tier = self._normalize_period(state.state, settings)
                self._observe_period_state(state.state, tier)
                if tier != TOU_TIER_UNKNOWN:
                    rate, unit = self._read_rate(settings)
                    if rate is None:
                        # Cost gone: keep showing/using the last valid price.
                        found = self._last_rate_for_tier(tier)
                        if found is not None:
                            rate, unit = found[0], found[1]
                    else:
                        self._observe_rate(tier, rate, unit)
                    return tier, rate, unit, TOU_SOURCE_PERIOD

        flags = settings.get("tou_flag_entities") or {}
        if isinstance(flags, dict) and mode in ("auto", "flags"):
            for tier, entity_id in flags.items():
                if not entity_id or not isinstance(entity_id, str):
                    continue
                state = self.hass.states.get(entity_id)
                if state is not None and state.state == "on":
                    rate, unit = self._read_rate(settings)
                    if rate is None:
                        found = self._last_rate_for_tier(str(tier))
                        if found is not None:
                            rate, unit = found[0], found[1]
                    else:
                        self._observe_rate(str(tier), rate, unit)
                    return str(tier), rate, unit, TOU_SOURCE_FLAGS

        rate, unit = self._read_rate(settings)
        if mode not in ("auto", "rate", "relative"):
            return TOU_TIER_UNKNOWN, rate, unit, TOU_SOURCE_NONE
        now = time.time()
        if rate is not None:
            self._observe_price(rate, now)

        # Classification precedence: configured thresholds (unless the user
        # picked "relative"), then threshold-free relative ranking, then the
        # grace-window last-known, then the entity's own extras (a "on while
        # cheap" switch, an event sensor's current slot). A rate with no
        # thresholds and no history keeps the legacy behaviour: plain "off".
        tier = TOU_TIER_UNKNOWN
        rel: str | None = None
        if rate is not None:
            if self._thresholds_present(settings):
                tier = self._tier_from_rate(rate, settings)
            if tier == TOU_TIER_UNKNOWN and mode in ("auto", "relative"):
                rel = self._tier_relative(rate)
            if tier == TOU_TIER_UNKNOWN and rel is None and mode != "relative":
                tier = self._tier_from_rate(rate, settings)  # legacy off fallback
        if tier == TOU_TIER_UNKNOWN and rel is not None:
            tier = self._steady_tier(rel, now)
        if tier == TOU_TIER_UNKNOWN and rate is None and mode != "relative":
            # Provider blip: keep classifying from the last valid price while
            # it is fresh; beyond the grace window the tariff stays unknown and
            # shapes nothing — a stale price must not guess a tier.
            found = self._last_known_rate(TOU_LAST_RATE_TIER_MAX_AGE_S)
            if found is not None:
                guessed = self._tier_from_rate(found[0], settings)
                if guessed != TOU_TIER_UNKNOWN:
                    return guessed, found[0], found[1], TOU_SOURCE_RATE
        if tier == TOU_TIER_UNKNOWN and rate is None:
            extra = self._entity_extra_tier(settings, now)
            if extra is not None:
                etier, erate, eunit = extra
                if etier != TOU_TIER_UNKNOWN and erate is not None:
                    self._observe_rate(etier, erate, eunit)
                    self._observe_price(erate, now)
                return etier, erate, eunit, TOU_SOURCE_RATE
        if tier != TOU_TIER_UNKNOWN:
            self._observe_rate(tier, rate, unit)
            return tier, rate, unit, TOU_SOURCE_RATE
        return TOU_TIER_UNKNOWN, rate, unit, TOU_SOURCE_NONE

    @staticmethod
    def _normalize_period(state: str, settings: dict[str, Any]) -> str:
        """``normalize_period_state`` with the user's vocabulary consulted first.

        ``tou_period_aliases`` maps a lower-cased raw period state onto a tier
        and overrides the built-in word recognition — the fix lever for
        provider wording the normalizer cannot read. The settings panel
        surfaces those unreads as unmapped strings the user can assign.
        """
        key = (state or "").strip().lower()
        aliases = settings.get("tou_period_aliases")
        if isinstance(aliases, dict):
            mapped = aliases.get(key)
            if mapped in (TOU_TIER_PEAK, TOU_TIER_MID, TOU_TIER_OFF, TOU_TIER_ULTRA_LOW):
                return str(mapped)
        return normalize_period_state(state)

    def _observe_period_state(self, raw: str, tier: str) -> None:
        """Remember a period state and what it mapped to (known or not)."""
        key = (raw or "").strip().lower()
        if not key:
            return
        entry = self._observed_states.setdefault(key, {"tier": tier, "count": 0})
        entry["tier"] = tier
        entry["count"] = int(entry.get("count", 0)) + 1
        entry["ts"] = time.time()
        if len(self._observed_states) > 64:  # provider vocabularies are small; stay bounded
            oldest = min(self._observed_states.items(), key=lambda kv: kv[1].get("ts", 0.0))[0]
            self._observed_states.pop(oldest, None)

    def _observe_rate(self, tier: str, rate: float | None, unit: str) -> None:
        """Record a valid cost observation for *tier* (persisted history)."""
        if rate is None or tier in (TOU_TIER_UNKNOWN, ""):
            return
        now = time.time()
        entry = self._price_history.get(str(tier))
        if not isinstance(entry, dict) or now - float(entry.get("ts", 0.0)) > TOU_PRICE_HISTORY_WINDOW_S:
            # First observation, or the rolling window expired (seasons move
            # prices): start fresh so min/max stay representative.
            self._price_history[str(tier)] = {
                "rate": rate,
                "unit": unit,
                "ts": now,
                "count": 1,
                "min": rate,
                "max": rate,
            }
        else:
            entry["rate"] = rate
            entry["unit"] = unit or entry.get("unit", "")
            entry["ts"] = now
            entry["count"] = int(entry.get("count", 0)) + 1
            entry["min"] = min(float(entry.get("min", rate)), rate)
            entry["max"] = max(float(entry.get("max", rate)), rate)
        self._history_dirty = True

    def _load_price_history(self, settings: dict[str, Any]) -> None:
        """Seed the in-memory history from persisted settings once per process."""
        if self._history_loaded:
            return
        self._history_loaded = True
        raw = settings.get("tou_price_history")
        if not isinstance(raw, dict):
            return
        for tier in (TOU_TIER_PEAK, TOU_TIER_MID, TOU_TIER_OFF, TOU_TIER_ULTRA_LOW):
            entry = raw.get(tier)
            if isinstance(entry, dict) and isinstance(entry.get("rate"), (int, float)):
                self._price_history[tier] = dict(entry)

    async def _async_persist_history(self) -> None:
        """Write the price history back, throttled; keeps the dirty flag."""
        if not self._history_dirty:
            return
        now = time.time()
        if now - self._history_saved < TOU_PRICE_HISTORY_SAVE_MIN_INTERVAL_S:
            return
        data = getattr(self.hass, "data", None)
        if not isinstance(data, dict):  # harness without a real hass.data: nothing to persist
            return
        store = data.get(DOMAIN, {}).get("store")
        if store is None:
            return
        await store.async_save_settings({"tou_price_history": self._price_history})
        self._history_saved = now
        self._history_dirty = False

    def _last_rate_for_tier(self, tier: str, max_age: float | None = None) -> tuple[float, str, float] | None:
        """(rate, unit, ts) of the last valid cost seen in *tier*, if in age."""
        entry = self._price_history.get(tier)
        if not isinstance(entry, dict) or not isinstance(entry.get("rate"), (int, float)):
            return None
        ts = float(entry.get("ts", 0.0))
        if max_age is not None and time.time() - ts > max_age:
            return None
        return float(entry["rate"]), str(entry.get("unit", "")), ts

    def _last_known_rate(self, max_age: float | None = None) -> tuple[float, str, float] | None:
        """The freshest valid cost across all tiers (fallback when the source died)."""
        best: tuple[float, str, float] | None = None
        for tier in (TOU_TIER_PEAK, TOU_TIER_MID, TOU_TIER_OFF, TOU_TIER_ULTRA_LOW):
            found = self._last_rate_for_tier(tier, max_age)
            if found is not None and (best is None or found[2] > best[2]):
                best = found
        return best

    def tier_info(self, settings: dict[str, Any]) -> dict[str, Any]:
        """The tariff as the bound sources feed it, pulled at view time.

        Per tier: a price — preferring the live cost sensor (current tier) and
        the provider's next-period price sensor, then the persisted last-known
        value, then the manual-window rate, then the configured threshold
        cutoff (kind-marked, so a cutoff never masquerades as a reading) — and
        the raw period vocabulary that resolves to it. A ``current`` and a
        ``next`` block say what is active and what is coming, with cost,
        without waiting for cycles to observe it.
        """
        window_rate: dict[str, float] = {}
        for row in settings.get("tou_rate_windows") or []:
            if not isinstance(row, dict):
                continue
            try:
                rate = float(row.get("rate"))  # type: ignore[arg-type]
            except (TypeError, ValueError):
                continue
            window_rate.setdefault(self._tier_from_rate(rate, settings), rate)
        cutoff: dict[str, Any] = {
            TOU_TIER_PEAK: settings.get("tou_peak_threshold"),
            TOU_TIER_MID: settings.get("tou_mid_threshold"),
            TOU_TIER_ULTRA_LOW: settings.get("tou_ultra_threshold"),
        }
        # Panel can open before the first cycle ran (or right after a restart):
        # seed from persisted history so the dictionary is never needlessly blank.
        self._load_price_history(settings)
        current = self._timeline.current_tier if self._timeline else TOU_TIER_UNKNOWN
        # Pull, don't recall: read the bound entities fresh on every view.
        live_rate, live_unit = self._read_rate(settings)
        if not live_unit:
            any_last = self._last_known_rate()
            live_unit = any_last[1] if any_last else ""
        next_ts, next_tier = (
            self._next_change_from_timeline(self._timeline) if self._timeline is not None else (None, None)
        )
        next_rate: float | None = None
        next_stale = False
        next_hint = ""
        lookahead_mode = str(settings.get("tou_lookahead") or "auto")
        future_bound = bool(
            str(settings.get("tou_next_change_entity") or "")
            or str(settings.get("tou_next_period_entity") or "")
            or str(settings.get("tou_next_rate_entity") or "")
        )
        if lookahead_mode != "none":
            v_ts, v_tier, v_rate, _v_unit = self._resolve_next_view(settings, lookahead_mode)
            if next_ts is None:
                next_ts = v_ts
            if not next_tier:
                next_tier = v_tier
            if next_tier:
                next_rate = v_rate
                if next_rate is None:
                    found = self._last_rate_for_tier(str(next_tier))
                    if found is not None:
                        next_rate, next_stale = found[0], True
            if future_bound:
                if not next_tier:
                    next_hint = "no_tier"
                elif next_ts is None:
                    next_hint = "no_time"
                elif next_rate is None:
                    next_hint = "no_price"
        raw_aliases = settings.get("tou_period_aliases")
        aliases: dict[str, Any] = raw_aliases if isinstance(raw_aliases, dict) else {}
        tiers: dict[str, Any] = {}
        for tier in (TOU_TIER_PEAK, TOU_TIER_MID, TOU_TIER_OFF, TOU_TIER_ULTRA_LOW):
            hist = self._price_history.get(tier)
            rate_out: float | None = None
            kind: str | None = None
            if tier == current and live_rate is not None:
                rate_out, kind = live_rate, "live"
            elif tier == next_tier and next_rate is not None:
                rate_out, kind = next_rate, "next"
            elif isinstance(hist, dict) and isinstance(hist.get("rate"), (int, float)):
                rate_out, kind = float(hist["rate"]), "last"
            elif tier in window_rate:
                rate_out, kind = window_rate[tier], "window"
            elif isinstance(cutoff.get(tier), (int, float)):
                rate_out, kind = float(cutoff[tier]), "cutoff"
            names = sorted(state for state, v in self._observed_states.items() if v.get("tier") == tier)
            names += [str(a) for a, t in aliases.items() if t == tier and str(a) not in names]
            tiers[tier] = {
                "rate": rate_out,
                "kind": kind,
                "min": hist.get("min") if isinstance(hist, dict) else None,
                "max": hist.get("max") if isinstance(hist, dict) else None,
                "count": hist.get("count", 0) if isinstance(hist, dict) else 0,
                "ts": hist.get("ts") if isinstance(hist, dict) else None,
                "names": names[:8],
                "current": tier == current,
                "label": None,
            }
        # Extra tiers (generator, solar…): the same currency, a different
        # evidence. Their price is the user's typed cost, their vocabulary is
        # their sensor — and "current" means they are holding right now.
        for entry in settings.get("tou_extra_tiers") or []:
            if not isinstance(entry, dict):
                continue
            tid = str(entry.get("id") or "")
            if not tid or tid in tiers:
                continue
            cost = entry.get("cost")
            rate_e = float(cost) if isinstance(cost, (int, float)) and not isinstance(cost, bool) else None
            tiers[tid] = {
                "rate": rate_e,
                "kind": "source" if rate_e is not None else None,
                "min": None,
                "max": None,
                "count": 0,
                "ts": None,
                "names": [],
                "current": tid == current,
                "label": str(entry.get("name") or tid),
            }
        current_block: dict[str, Any] | None = None
        if current in tiers:
            entry_c = tier_entry(settings, current)
            cost_c = entry_c.get("cost") if entry_c else None
            if isinstance(cost_c, (int, float)) and not isinstance(cost_c, bool):
                # An extra tier holds: its typed cost IS the effective price.
                current_block = {"tier": current, "rate": float(cost_c), "stale": False}
            else:
                rate_c: float | None = live_rate
                if rate_c is None:
                    found_c = self._last_rate_for_tier(current)
                    rate_c = found_c[0] if found_c else None
                if rate_c is not None:
                    current_block = {"tier": current, "rate": rate_c, "stale": live_rate is None}
        next_block: dict[str, Any] | None = None
        if next_tier in tiers and (next_ts is not None or next_rate is not None):
            next_block = {
                "ts": round(next_ts, 1) if next_ts is not None else None,
                "tier": str(next_tier),
                "rate": next_rate,
                "stale": next_stale,
            }
        observed_unmapped: list[dict[str, int | str]] = [
            {"state": state, "count": int(v.get("count", 0))}
            for state, v in self._observed_states.items()
            if v.get("tier") == TOU_TIER_UNKNOWN
        ]
        observed_unmapped.sort(key=lambda e: -int(e["count"]))
        return {
            "unit": self._rate_unit or live_unit,
            "tiers": tiers,
            "unmapped": observed_unmapped[:16],
            "current": current_block,
            "next": next_block,
            "next_hint": next_hint,
        }

    def _read_rate(self, settings: dict[str, Any]) -> tuple[float | None, str]:
        return self._read_rate_entity(str(settings.get("tou_rate_entity") or ""))

    def _read_rate_entity(self, entity_id: str) -> tuple[float | None, str]:
        """Numeric state and unit of any bound rate-like entity, or (None, "")."""
        if not entity_id:
            return None, ""
        state = self.hass.states.get(entity_id)
        if state is None or state.state in ("unavailable", "unknown"):
            return None, ""
        try:
            rate = float(state.state)
        except (TypeError, ValueError):
            return None, ""
        unit = str(state.attributes.get("unit_of_measurement", ""))
        return rate, unit

    @staticmethod
    def _tier_from_rate(rate: float | None, settings: dict[str, Any]) -> str:
        """Classify *rate* against the configured tier thresholds."""
        if rate is None:
            return TOU_TIER_UNKNOWN
        peak = settings.get("tou_peak_threshold")
        mid = settings.get("tou_mid_threshold")
        ultra = settings.get("tou_ultra_threshold")
        if isinstance(peak, (int, float)) and rate >= float(peak):
            return TOU_TIER_PEAK
        if isinstance(mid, (int, float)) and rate >= float(mid):
            return TOU_TIER_MID
        if isinstance(ultra, (int, float)) and rate <= float(ultra):
            return TOU_TIER_ULTRA_LOW
        return TOU_TIER_OFF

    # ------------------------------------------------------------------
    # Parity sources (PR-04a): relative ranking + forecast curve + switch/event
    # ------------------------------------------------------------------

    def _observe_price(self, price: float, now: float) -> None:
        """Sample the bound rate for threshold-free ranking (ported from the
        base price manager): one point per TOU_RELATIVE_SAMPLE_S, pruned to
        the rolling history window."""
        if not self._observed_prices or now - self._observed_prices[-1][0] >= TOU_RELATIVE_SAMPLE_S:
            self._observed_prices.append((now, price))
        cutoff = now - HISTORY_WINDOW_S
        if self._observed_prices and self._observed_prices[0][0] < cutoff:
            self._observed_prices = [p for p in self._observed_prices if p[0] >= cutoff]

    async def _load_observed_prices(
        self, history_loader: Callable[[], Awaitable[list[tuple[float, float]]]] | None
    ) -> None:
        """Seed the observed series once per process from recorded history, so
        relative ranking resumes immediately after a restart."""
        if self._observed_seeded or history_loader is None:
            return
        self._observed_seeded = True
        try:
            rows = await history_loader()
        except Exception:  # noqa: BLE001
            return
        now = time.time()
        known = {round(ts) for ts, _ in self._observed_prices}
        older = [(ts, p) for ts, p in rows if now - ts <= HISTORY_WINDOW_S and round(ts) not in known]
        self._observed_prices = sorted(older + self._observed_prices)

    def _tier_relative(self, rate: float) -> str | None:
        """Rank *rate* against the observed series. None when history is too
        short or the tariff is flat — the bands are a floor+ceiling pair, and
        a spread too small to mean anything says nothing, never a guess."""
        now = time.time()
        recent = [p for ts, p in self._observed_prices if now - ts <= HISTORY_WINDOW_S]
        if len(recent) < MIN_HISTORY_HOURS:
            return None
        band = price_thresholds(recent)
        if band is None:
            return None
        return self._tier_for_level(level_of(rate, band))

    @staticmethod
    def _tier_for_level(level: str | None) -> str | None:
        """cheap/normal/expensive onto the tier ladder: the bottom third is
        off-peak, the top third peak, the middle mid — the deep trough of
        ultra_low needs a real threshold to claim, relative bands stop at
        "off" honestly."""
        if level == LEVEL_EXPENSIVE:
            return TOU_TIER_PEAK
        if level == LEVEL_CHEAP:
            return TOU_TIER_OFF
        if level == LEVEL_NORMAL:
            return TOU_TIER_MID
        return None

    def _steady_tier(self, tier: str, now: float) -> str:
        """Relative-tier changes apply once held TOU_LEVEL_HOLD_S (ported
        hysteresis): a PV surplus flicking with every cloud must not flap the
        tariff; the first reading applies at once."""
        if self._held_tier is None or tier == self._held_tier:
            self._held_tier = tier
            self._pending_tier = None
            return tier
        if self._pending_tier is None or self._pending_tier[0] != tier:
            self._pending_tier = (tier, now)
        if now - self._pending_tier[1] >= TOU_LEVEL_HOLD_S:
            self._held_tier = tier
            self._pending_tier = None
        return self._held_tier

    def _forecast_slots(self, settings: dict[str, Any]) -> list[PriceSlot]:
        """Hourly price slots from the rate entity's forecast attributes, in
        any of the common integration shapes (the base price manager's parser,
        reused as-is). Empty when no entity is bound or it says nothing."""
        entity_id = str(settings.get("tou_rate_entity") or "")
        if not entity_id:
            return []
        state = self.hass.states.get(entity_id)
        if state is None:
            return []
        return hourly(parse_price_forecast(dict(state.attributes)))

    def _forecast_events(
        self, settings: dict[str, Any], now: float, horizon: float
    ) -> list[tuple[float, float, str, float | None]]:
        """Timeline events from the rate entity's forecast curve. Slots are
        tiered by the configured thresholds when present, else by the curve's
        own quantile bands — the same rule the base price manager applied to
        its ``direction_at`` lookahead."""
        slots = self._forecast_slots(settings)
        if not slots:
            return []
        band = None if self._thresholds_present(settings) else price_thresholds([s.price for s in slots])
        out: list[tuple[float, float, str, float | None]] = []
        for s in slots:
            if s.start >= horizon:
                break
            if s.end <= now:
                continue
            if self._thresholds_present(settings):
                tier = self._tier_from_rate(s.price, settings)
            elif band is not None:
                tier = self._tier_for_level(level_of(s.price, band)) or TOU_TIER_UNKNOWN
            else:
                continue
            if tier == TOU_TIER_UNKNOWN:
                continue
            out.append((max(s.start, now), min(s.end, horizon), tier, float(s.price)))
        return out

    def _entity_extra_tier(self, settings: dict[str, Any], now: float) -> tuple[str, float | None, str] | None:
        """Current tier from the rate entity when its state is not a number —
        ported source shapes the base price manager accepted: a
        switch/input_boolean/binary_sensor that is ON while energy is cheap
        (``on`` ⇒ off-peak, otherwise mid), and an event entity (Octopus)
        whose current price is the forecast slot covering *now*."""
        entity_id = str(settings.get("tou_rate_entity") or "")
        if not entity_id:
            return None
        state = self.hass.states.get(entity_id)
        if state is None or state.state in ("unavailable", "unknown", ""):
            return None
        domain = entity_id.split(".", 1)[0]
        if domain in SWITCH_DOMAINS:
            raw = TOU_TIER_OFF if state.state == "on" else TOU_TIER_MID
            # Same flicker guard the base manager held its switch level to:
            # clouds flip a surplus flag every minutes; the tariff may not.
            return self._steady_tier(raw, now), None, ""
        slots = hourly(parse_price_forecast(dict(state.attributes)))
        if not slots:
            return None
        unit = str(state.attributes.get("unit_of_measurement", ""))
        for s in slots:
            if s.start <= now < s.end:
                if self._thresholds_present(settings):
                    tier = self._tier_from_rate(s.price, settings)
                else:
                    band = price_thresholds([x.price for x in slots])
                    tier = self._tier_for_level(level_of(s.price, band)) or TOU_TIER_UNKNOWN
                return tier, s.price, unit
        return None

    def _resolve_next_view(
        self, settings: dict[str, Any], lookahead: str
    ) -> tuple[float | None, str | None, float | None, str]:
        """The upcoming period pulled from the bound future sensors.

        Returns ``(ts, tier, rate, unit)``: the change time from
        ``tou_next_change_entity``, the price from ``tou_next_rate_entity``,
        and the tier from whichever future source can answer — the
        next-period sensor's vocabulary (provider names like ``ulo_mid_peak``
        mapped by the same recognition as the current period), the cost
        thresholds applied to the next rate, or the fixed tier dropdown, in
        the order ``tou_lookahead`` trusts them. A next-change slot fed a
        period *name* instead of a timestamp is understood as vocabulary
        rather than discarded: the tier and price still arrive, minus the
        time. No source is ever guessed past its evidence.
        """
        ts: float | None = None
        slot_tier: str | None = None
        change_id = str(settings.get("tou_next_change_entity") or "")
        if change_id:
            state = self.hass.states.get(change_id)
            if state is not None and state.state not in ("unavailable", "unknown"):
                raw: datetime | None
                if isinstance(state.state, datetime):
                    raw = state.state
                else:
                    raw = dt_util.parse_datetime(str(state.state))
                if raw is not None:
                    ts = raw.timestamp()
                else:
                    guessed = self._normalize_period(str(state.state), settings)
                    slot_tier = guessed if guessed != TOU_TIER_UNKNOWN else None

        period_tier: str | None = None
        period_id = str(settings.get("tou_next_period_entity") or "")
        if period_id:
            state = self.hass.states.get(period_id)
            if state is not None and state.state not in ("unavailable", "unknown"):
                guessed = self._normalize_period(state.state, settings)
                period_tier = guessed if guessed != TOU_TIER_UNKNOWN else None

        next_rate, next_unit = self._read_rate_entity(str(settings.get("tou_next_rate_entity") or ""))
        rate_tier: str | None = None
        if next_rate is not None and self._thresholds_present(settings):
            rate_tier = self._tier_from_rate(next_rate, settings)

        dropdown = str(settings.get("tou_next_change_tier") or "")
        if dropdown not in (TOU_TIER_PEAK, TOU_TIER_MID, TOU_TIER_OFF, TOU_TIER_ULTRA_LOW):
            dropdown = ""

        if lookahead == "next_change_rate":
            # The rate decides in this mode; a fixed dropdown must not outrank it.
            order: list[str] = [p for p in (period_tier, rate_tier, slot_tier) if p]
        else:
            order = [p for p in (period_tier, dropdown, rate_tier, slot_tier) if p]
        tier = order[0] if order else None
        return ts, tier, next_rate, next_unit

    @staticmethod
    def _thresholds_present(settings: dict[str, Any]) -> bool:
        return any(
            isinstance(settings.get(key), (int, float))
            for key in ("tou_peak_threshold", "tou_mid_threshold", "tou_ultra_threshold")
        )

    @staticmethod
    def _hhmm_minutes(hhmm: str) -> int | None:
        parts = hhmm.split(":")
        if len(parts) < 2:
            return None
        try:
            hour, minute = int(parts[0]), int(parts[1])
        except ValueError:
            return None
        if not (0 <= hour <= 23 and 0 <= minute <= 59):
            return None
        return hour * 60 + minute

    def _rate_window_events(
        self, settings: dict[str, Any], now: float, horizon: float
    ) -> list[tuple[float, float, str, float | None]]:
        """Materialize manual tariff-window rows into [start, end, tier, rate] events.

        Each row applies its rate between two wall-clock times on the chosen
        weekdays (no day ticked = every day; an end not after the start wraps
        past midnight). Rates map to tiers through the cost thresholds —
        without any threshold configured the rows cannot classify and are
        ignored rather than guessed.
        """
        rows = settings.get("tou_rate_windows")
        if not isinstance(rows, list) or not rows or not self._thresholds_present(settings):
            return []
        out: list[tuple[float, float, str, float | None]] = []
        base = dt_util.as_local(dt_util.utc_from_timestamp(now)).replace(hour=0, minute=0, second=0, microsecond=0)
        for row in rows:
            if not isinstance(row, dict):
                continue
            rate = row.get("rate")
            if not isinstance(rate, (int, float)):
                continue
            tier = self._tier_from_rate(float(rate), settings)
            if tier == TOU_TIER_UNKNOWN:
                continue
            start_min = self._hhmm_minutes(str(row.get("start") or ""))
            end_min = self._hhmm_minutes(str(row.get("end") or ""))
            if start_min is None or end_min is None:
                continue
            days = {str(d) for d in row.get("days") or [] if isinstance(d, str)}
            for offset in range(-1, 3):
                day = base + timedelta(days=offset)
                if days and TOU_WEEKDAYS[day.weekday()] not in days:
                    continue
                start_dt = day.replace(hour=start_min // 60, minute=start_min % 60)
                end_dt = day.replace(hour=end_min // 60, minute=end_min % 60)
                if end_dt <= start_dt:
                    end_dt += timedelta(days=1)
                start = max(start_dt.timestamp(), now)
                end = min(end_dt.timestamp(), horizon)
                if start < end:
                    out.append((start, end, tier, float(rate)))
        return out

    async def _async_calendar_windows(self, entity_id: str, now: float, horizon: float) -> list[tuple[float, float]]:
        """Return [start, end] epoch windows of running/upcoming events, clamped to the horizon."""
        state = self.hass.states.get(entity_id)
        if state is None or state.state == "unavailable":
            return []
        try:
            response = await self.hass.services.async_call(
                "calendar",
                "get_events",
                {
                    "entity_id": entity_id,
                    "start_date_time": dt_util.utc_from_timestamp(now).isoformat(),
                    "duration": {"minutes": TOU_TIMELINE_HORIZON_MINUTES},
                },
                blocking=True,
                return_response=True,
            )
        except Exception as err:  # noqa: BLE001
            _LOGGER.debug("calendar.get_events failed for %s: %r", entity_id, err)
            return []
        events: list[Any] = []
        if isinstance(response, dict):
            data = response.get(entity_id)
            if isinstance(data, dict):
                events = data.get("events") or []
        windows: list[tuple[float, float]] = []
        for ev in events:
            if not isinstance(ev, dict):
                continue
            start = self._event_ts(ev.get("start"))
            end = self._event_ts(ev.get("end"))
            if start is None or end is None or end <= now or start >= horizon:
                continue
            windows.append((max(start, now), min(end, horizon)))
        return windows

    @staticmethod
    def _event_ts(payload: Any) -> float | None:
        """Extract an epoch from a calendar event start/end payload."""
        if not isinstance(payload, dict):
            return None
        raw = payload.get("date_time") or payload.get("date")
        if not isinstance(raw, str):
            return None
        parsed = dt_util.parse_datetime(raw) or dt_util.parse_date(raw)
        if parsed is None:
            return None
        if isinstance(parsed, datetime):
            return float(parsed.timestamp())
        # All-day date: local midnight of that day.
        local = dt_util.start_of_local_day(parsed)
        return float(local.timestamp())

    @staticmethod
    def _paint_segments(
        now: float,
        horizon: float,
        current_tier: str,
        events: list[tuple[float, float, str, float | None]],
    ) -> list[TouSegment]:
        """Paint event windows over the flat current tier and merge equal neighbors."""
        points = {now, horizon}
        for start, end, _, _ in events:
            points.add(max(start, now))
            points.add(min(end, horizon))
        ordered = sorted(p for p in points if now <= p <= horizon)
        segments: list[TouSegment] = []
        for lo, hi in zip(ordered, ordered[1:], strict=False):
            if hi <= lo:
                continue
            mid = (lo + hi) / 2.0
            tier = current_tier
            rate: float | None = None
            # Events sorted by start: the most recently started covering event wins.
            for start, end, ev_tier, ev_rate in sorted(events, key=lambda e: e[0]):
                if start <= mid < end:
                    tier = ev_tier
                    rate = ev_rate
            if segments and segments[-1].tier == tier and segments[-1].rate == rate and segments[-1].end == lo:
                segments[-1].end = hi
            else:
                segments.append(TouSegment(start=lo, end=hi, tier=tier, rate=rate))
        if not segments:
            segments = [TouSegment(start=now, end=horizon, tier=current_tier)]
        return segments

    # ------------------------------------------------------------------
    # Snapshot for entities / diagnostics
    # ------------------------------------------------------------------

    def snapshot(self) -> dict[str, Any]:
        """Return the current tariff state for the panel, sensors and diagnostics."""
        timeline = self._timeline
        if timeline is None:
            return {"enabled": False, "tier": TOU_TIER_UNKNOWN, "rate": None, "rate_unit": self._rate_unit}
        next_ts, next_tier = self._next_change_from_timeline(timeline)
        rate = timeline.current_rate
        rate_stale = False
        if rate is None:
            # Keep going with the last known valid value rather than blanking
            # the sensors when the provider integration drops.
            found = self._last_known_rate()
            if found is not None:
                rate, rate_stale = found[0], True
        return {
            "enabled": True,
            "tier": timeline.current_tier,
            "rate": rate,
            "rate_stale": rate_stale,
            "rate_unit": self._rate_unit,
            "source": self._source_kind,
            # The grid tariff underneath, so a dropped extra tier resumes
            # exactly where it left off (and the panel can show both).
            "grid_tier": self._grid_tier,
            "grid_rate": self._grid_rate,
            "next_change": next_ts,
            "next_tier": next_tier,
            "segments": [[round(s.start, 1), round(s.end, 1), s.tier] for s in timeline.segments],
        }

    @staticmethod
    def _next_change_from_timeline(timeline: TouTimeline) -> tuple[float | None, str | None]:
        now = time.time()
        for b_ts, _, tier_after in timeline.boundaries():
            if b_ts > now:
                return b_ts, tier_after
        return None, None

    def price_signal(self) -> TouPriceSignal | None:
        """The current timeline as an electricity-price signal (D1
        replacement): the surviving price consumers read the tariff brain
        through this adapter. None before the first cycle built a timeline;
        an unknown tariff reads as level None, which shifts nothing."""
        timeline = self._timeline
        if timeline is None:
            return None
        rate = timeline.current_rate
        if rate is None:
            found = self._last_known_rate()
            rate = found[0] if found else None
        tier_prices: dict[str, float] = {}
        for tier, entry in self._price_history.items():
            if isinstance(entry, dict) and isinstance(entry.get("rate"), (int, float)):
                tier_prices[tier] = float(entry["rate"])
        level = _TIER_TO_LEVEL.get(timeline.current_tier)
        return TouPriceSignal(
            current_price=rate,
            current_level=level,
            now=time.time(),
            segments=list(timeline.segments),
            tier_prices=tier_prices,
        )

    # ------------------------------------------------------------------
    # Target adjustment: the store layer (the resolver wrapper)
    # ------------------------------------------------------------------

    @staticmethod
    def schedules(settings: dict[str, Any]) -> list[dict[str, Any]]:
        """Tariff schedule records from global settings (advanced/API authoring)."""
        records = settings.get("tou_schedules")
        if isinstance(records, list):
            return [r for r in records if isinstance(r, dict)]
        return []

    @staticmethod
    def rule_library(settings: dict[str, Any]) -> dict[str, dict[str, Any]]:
        """Shared tariff rule definitions (``settings["tou_rules"]``) keyed by id."""
        out: dict[str, dict[str, Any]] = {}
        for rule in settings.get("tou_rules") or []:
            if isinstance(rule, dict) and rule.get("id"):
                out[str(rule["id"])] = rule
        return out

    # ------------------------------------------------------------------
    # Extra tiers: on-site energy sources as first-class tariff states
    # ------------------------------------------------------------------

    def _extra_tier_active(self, entry: dict[str, Any], now: float) -> bool:
        """Is this extra tier's sensor evidence holding right now?

        ``for_seconds`` debounces by seconds of sustained truth, counted from
        when the manager last saw it flip — a generator reaching steady
        speed, a relay chattering at a price boundary, or an inverter
        hovering at its standby threshold must not strobe the tariff (a
        flapping state is useless as an indicator, and here it would also
        anchor phantom rule windows).
        """
        entity_id = str(entry.get("entity_id") or "")
        if not entity_id:
            return False
        state = self.hass.states.get(entity_id)
        if state is None or state.state in ("unavailable", "unknown"):
            self._tier_edges.pop(str(entry.get("id") or ""), None)
            return False
        kind = str(entry.get("kind") or "binary_on")
        raw_active = False
        if kind == "state":
            wanted = {str(s).strip().lower() for s in (entry.get("states") or []) if str(s).strip()}
            raw_active = bool(wanted) and str(state.state).strip().lower() in wanted
        elif kind in ("numeric_above", "numeric_below"):
            try:
                value = float(state.state)
            except (TypeError, ValueError):
                self._tier_edges.pop(str(entry.get("id") or ""), None)
                return False
            threshold = entry.get("threshold")
            if not isinstance(threshold, (int, float)) or isinstance(threshold, bool):
                return False
            raw_active = value > float(threshold) if kind == "numeric_above" else value < float(threshold)
        else:  # binary_on
            raw_active = state.state in ("on", "true", "1")
        return self._debounce(str(entry.get("id") or ""), raw_active, float(entry.get("for_seconds") or 0.0), now)

    def _debounce(self, tier: str, raw_active: bool, hold: float, now: float) -> bool:
        """Smooth a raw truth into a sustained one: on after *hold* seconds
        of continuous truth; off is instant (stop generating means stop)."""
        if not raw_active:
            self._tier_edges.pop(tier, None)
            return False
        since = self._tier_edges.get(tier)
        if since is None:
            self._tier_edges[tier] = now
            since = now
        return hold <= 0.0 or now - since >= hold

    def _apply_extra_tiers(
        self, settings: dict[str, Any], grid_tier: str, rate: float | None, unit: str, source: str, now: float
    ) -> tuple[str, float | None, str, str]:
        """Let a holding extra tier override the grid tier.

        Returns ``(tier, rate, unit, source)``: while an extra tier holds, the
        tariff state and price are the entry's (its cost is the price the room
        should optimize against); the grid tier and rate are still reported
        beside them (snapshot's ``grid_tier``/``grid_rate``) and the grid
        history keeps recording — a dropped generator flag must resume exactly
        where the grid tariff left off. An extra tier without a cost overrides
        the state but carries no rate: planning inherits the average of the
        known costs (``tou_cost_for_tier``) instead of silently pricing it as
        the grid electricity it stands in for, and the snapshot shows its
        rate as the stale last-known grid price.
        """
        for entry in settings.get("tou_extra_tiers") or []:
            if not isinstance(entry, dict) or not entry.get("enabled", True):
                continue
            tier = str(entry.get("id") or "")
            if not tier or tier in TOU_TIERS or tier == TOU_TIER_UNKNOWN:
                continue
            if not self._extra_tier_active(entry, now):
                continue
            cost = entry.get("cost")
            if isinstance(cost, (int, float)) and not isinstance(cost, bool):
                entry_unit = str(entry.get("unit") or "") or unit
                return tier, float(cost), entry_unit, TOU_SOURCE_EXTRA
            return tier, None, unit, TOU_SOURCE_EXTRA
        return grid_tier, rate, unit, source

    @staticmethod
    def row_records(room: dict[str, Any], rules: dict[str, dict[str, Any]]) -> list[dict[str, Any]]:
        """Expand a room's schedule rows into engine records via the shared library.

        Rows are thin references ``{id, rule_id, enabled}``; the definition
        lives once in ``settings["tou_rules"]``, so editing a rule propagates
        to every room that references it — same name, same rule everywhere.
        A row with no rule (dangling reference, or the ignored pre-release
        inline format lacking a rule_id) compiles to nothing. The per-room
        ``tou_schedule_enabled`` toggle gates the whole schedule: a disabled
        section cannot steer the room, but its rows stay in place, so
        switching it back on brings the rules with it (temporary measures
        never lose data).
        """
        if not room.get("tou_schedule_enabled", False):
            return []
        area_id = str(room.get("area_id", ""))
        out: list[dict[str, Any]] = []
        for row in room.get("tou_overrides") or []:
            if not isinstance(row, dict) or not row.get("enabled", True):
                continue
            rule = rules.get(str(row.get("rule_id") or ""))
            if rule is None:
                continue
            out.extend(TouManager._rule_records(rule, area_id))
        return out

    @staticmethod
    def _rule_records(rule: dict[str, Any], area_id: str) -> list[dict[str, Any]]:
        """Fan one library rule out into at most one engine record per side.

        A blank side skips the rule in that mode entirely, so a heating
        adjustment can never command cooling. "arrive" schedules the
        decay-derived action in two modes: by a wall-clock time (window runs
        from the charge period's observed start to the clock, surviving later
        tier flips) or coasting through the anchored period (window = the
        period itself, arrival at its observed end).
        Both hold the flat temp until the learned model can derive the
        boundary temperature.
        """
        action = str(rule.get("action") or "")
        if action not in ("set", "raise", "lower", "arrive", "change_mode"):
            return []
        until = str(rule.get("until") or "tier_window")
        edge = str(rule.get("edge") or "start")
        if action == "arrive":
            # Two arrival modes share the decay curve, keyed by whether an
            # arrival clock exists: "reach by HH:MM" opens the moment the charge
            # period is REPORTED (anchor = the period's observed start) and
            # holds the derived floor until the clock - the room aims for the
            # promise for as long as the period lasts, and the window survives
            # later flips because its end is the user's clock, not a tariff
            # boundary nobody announced. If the period only starts late, the
            # climb simply starts late and still lands on time. A period-end
            # arrival (no clock) rides the whole anchored period and lands at
            # its observed end. A fixed duration is meaningless for an arrival
            # promise, and an empty "clock" end has nothing to reach.
            rec_clock = str(rule.get("clock") or "")
            if rec_clock:
                rec_until, rec_minutes = "clock", 0
                edge = "start"
            elif until == "tier_window":
                rec_until, rec_clock, rec_minutes = "window", "", 0
                edge = "start"
            else:
                return []
        elif until == "minutes":
            rec_until, rec_clock, rec_minutes = "minutes", "", rule.get("minutes") or 0
        elif until == "clock":
            rec_until, rec_clock, rec_minutes = "clock", str(rule.get("clock") or ""), 0
        else:
            rec_until, rec_clock, rec_minutes = "window", "", 0
        rid = str(rule.get("id") or "r")
        out: list[dict[str, Any]] = []
        for side in ("heat", "cool"):
            temp = rule.get(side)
            if action == "change_mode":
                # The side carries a climate mode to park (or keep) it in;
                # anything else (blank, a number, a named preset) skips it.
                if not isinstance(temp, str) or temp not in CLIMATE_MODES:
                    continue
                value: dict[str, Any] = {"mode": "to_mode", "to": temp}
            else:
                named = temp if isinstance(temp, str) and temp in ("comfort", "eco") else None
                if named is not None:
                    # A named target tracks the room's own configured temperature
                    # (resolved at apply time, so settings changes heal next cycle).
                    if action == "set":
                        value = {"mode": named}
                    elif action == "arrive":
                        value = {"mode": "arrive", "to": named}
                    else:
                        continue  # raise/lower are deltas; a named value cannot express one
                elif not isinstance(temp, (int, float)) or isinstance(temp, bool):
                    continue  # blank side: the rule skips this mode
                elif action == "set":
                    value = {"mode": "set", "temp": float(temp)}
                elif action == "arrive":
                    value = {"mode": "arrive", "temp": float(temp)}
                else:
                    value = {
                        "mode": "shift",
                        "direction": "raise" if action == "raise" else "lower",
                        "delta": abs(float(temp)),
                    }
            out.append(
                {
                    "id": f"{rid}-{side}",
                    "name": str(rule.get("name") or ""),
                    "enabled": True,
                    "rooms": [area_id],
                    "side": side,
                    "tier": str(rule.get("tier") or "any"),
                    "from_tier": "",
                    "edge": edge,
                    "phase": "after",
                    "minutes": rec_minutes,
                    "until": rec_until,
                    "until_tier": "",
                    "clock": rec_clock,
                    "between": rule.get("between"),
                    "days": [d for d in (rule.get("days") or []) if isinstance(d, str)],
                    "guard": False,
                    "value": value,
                }
            )
        return out

    def _compile_schedules(
        self,
        area_id: str,
        settings: dict[str, Any],
        timeline: TouTimeline,
        records: list[dict[str, Any]],
    ) -> dict[str, list[dict[str, Any]]]:
        """Expand records into per-side [start, end) windows; list order = priority."""
        cap = float(settings.get("tou_coast_max_minutes", DEFAULT_TOU_COAST_MAX_MINUTES))
        horizon_end = timeline.segments[-1].end if timeline.segments else time.time()
        out: dict[str, list[dict[str, Any]]] = {"heat": [], "cool": []}
        boundaries = timeline.boundaries()
        # An in-progress anchor: a period already running when the horizon opens
        # has no start transition in the segments — yet "Peak · starts" describes
        # being *in* peak, not just watching it begin. Seed an anchor at the
        # horizon edge so rules fire while their period is active — and so
        # sensor-driven extras (a generator that is already running) work at
        # all: their "starts" moment is exactly the moment they are observed.
        # The from-tier of an in-progress anchor is unknown, so it equals the
        # tier and only "starts" matching may read it.
        first = timeline.segments[0] if timeline.segments else None
        if first is not None and first.tier != TOU_TIER_UNKNOWN:
            # Where the in-progress period truly began is known from the
            # manager's edge memory: measure start-anchored rules from there,
            # not from this cycle.
            seed = first.start
            if timeline.tier_since is not None and timeline.tier_since[0] == first.tier:
                seed = min(seed, timeline.tier_since[1])
            boundaries = [(seed, first.tier, first.tier), *boundaries]
        # Periods that ended before the horizon opened: their end stays an
        # anchor, so a coast riding on that end survives the boundary it was
        # built to carry the room across instead of re-anchoring to the
        # period's next occurrence.
        boundaries = [*boundaries, *sorted(timeline.past_edges)]
        now_wall = time.time()
        for rec in records:
            if not rec.get("enabled", True) or area_id not in (rec.get("rooms") or []):
                continue
            side = str(rec.get("side") or "")
            if side not in out:
                continue
            tier = str(rec.get("tier") or "any")
            from_tier = str(rec.get("from_tier") or "")
            edge = str(rec.get("edge") or "start")
            phase = str(rec.get("phase") or "after")
            days = [d for d in (rec.get("days") or []) if isinstance(d, str)]
            try:
                minutes = float(rec.get("minutes") or 0)
            except (TypeError, ValueError):
                continue
            for b_ts, b_from, b_to in boundaries:
                if b_from == b_to and edge == "end":
                    continue  # in-progress seed: a period has not ended at "now"
                if tier != "any" and (b_to if edge == "start" else b_from) != tier:
                    continue
                if edge == "start" and from_tier and b_from != from_tier:
                    continue
                if days and TOU_WEEKDAYS[dt_util.as_local(dt_util.utc_from_timestamp(b_ts)).weekday()] not in days:
                    continue
                if not self._between_ok(b_ts, rec.get("between")):
                    continue

                if phase == "before":
                    if minutes <= 0:
                        continue
                    start, end = b_ts - minutes * 60.0, b_ts
                else:
                    end = self._schedule_end(  # type: ignore[assignment]
                        rec, b_ts, minutes, timeline, cap, horizon_end
                    )
                    if end is None:
                        continue
                    start = b_ts
                if start < horizon_end and end > start and end > now_wall:
                    out[side].append({"rec": rec, "start": start, "end": min(end, horizon_end)})
        return out

    def _schedule_end(
        self,
        rec: dict[str, Any],
        b_ts: float,
        minutes: float,
        timeline: TouTimeline,
        cap: float,
        horizon_end: float,
    ) -> float | None:
        """End of an after-phase record: fixed minutes, window, clock, or tier."""
        until = str(rec.get("until") or "window")
        if until == "minutes":
            return b_ts + minutes * 60.0 if minutes > 0 else None
        if until in ("window", "next_change"):
            nxt = timeline.next_boundary_after(b_ts)
            return nxt if nxt is not None else horizon_end
        if until == "clock":
            return self._next_clock_ts(b_ts, str(rec.get("clock") or ""))
        if until == "next_tier_change":
            tier = str(rec.get("until_tier") or "")
            if not tier:
                return None
            nxt = timeline.next_boundary_after(b_ts, tier)
            return nxt if nxt is not None else min(b_ts + cap * 60.0, horizon_end)
        return None

    @staticmethod
    def _between_ok(b_ts: float, between: Any) -> bool:
        """True when *b_ts* (UTC epoch) falls inside a local HH:MM range."""
        if not isinstance(between, dict):
            return True
        frm = _hhmm_to_minutes(between.get("from"))
        to = _hhmm_to_minutes(between.get("to"))
        if frm is None or to is None or frm == to:
            return True
        local = dt_util.as_local(dt_util.utc_from_timestamp(b_ts))
        now_min = int(local.hour) * 60 + int(local.minute)
        if frm < to:
            return frm <= now_min < to
        return now_min >= frm or now_min < to

    @staticmethod
    def _next_clock_ts(after_ts: float, clock: str) -> float | None:
        """First occurrence of a local HH:MM at or after *after_ts* (rolls to tomorrow)."""
        minutes = _hhmm_to_minutes(clock)
        if minutes is None:
            return None
        local = dt_util.as_local(dt_util.utc_from_timestamp(after_ts))
        candidate = local.replace(hour=minutes // 60, minute=minutes % 60, second=0, microsecond=0)
        ts = float(candidate.timestamp())
        if ts < after_ts:
            ts += 86400.0
        return ts

    def preview(
        self,
        settings: dict[str, Any],
        area_id: str | None = None,
        rooms: dict[str, Any] | None = None,
    ) -> dict[str, Any] | None:
        """Tier segments + compiled tariff windows + per-record fire counts.

        *rooms* (the store's room map) adds the per-card ``tou_overrides``
        rows to the preview, mirroring what ``make_adjuster`` compiles.
        """
        timeline = self._timeline
        if timeline is None or not settings.get("tou_enabled", False):
            return None
        global_records = self.schedules(settings)
        rooms = rooms or {}
        rules = self.rule_library(settings)
        if area_id is None:
            areas = sorted(
                {str(a) for rec in global_records for a in (rec.get("rooms") or []) if str(a)}
                | {aid for aid, room in rooms.items() if isinstance(room, dict) and room.get("tou_overrides")}
            )
        else:
            areas = [area_id]
        areas_out: dict[str, Any] = {}
        fire_stats: dict[str, dict[str, Any]] = {}
        for area in areas:
            room = rooms.get(area)
            records = global_records + (self.row_records(room, rules) if isinstance(room, dict) else [])
            windows = self._compile_schedules(area, settings, timeline, records)

            rows: list[dict[str, Any]] = []
            for side in ("heat", "cool"):
                for w in windows[side]:
                    rec = w["rec"]
                    rid = str(rec.get("id", ""))
                    rows.append({"start": round(w["start"], 1), "end": round(w["end"], 1), "side": side, "id": rid})
                    stat = fire_stats.setdefault(rid, {"count": 0, "first": None})
                    stat["count"] += 1
                    if stat["first"] is None or w["start"] < stat["first"]:
                        stat["first"] = round(w["start"], 1)
            areas_out[area] = rows
        return {
            "now": round(time.time(), 1),
            "segments": [[round(s.start, 1), round(s.end, 1), s.tier] for s in timeline.segments],
            "areas": areas_out,
            "records": fire_stats,
        }

    def make_adjuster(
        self,
        room: dict[str, Any],
        settings: dict[str, Any],
        *,
        room_vacant: bool = False,
        presence_away: bool = False,
        mold_active: bool = False,
        decay: SolverDynamics | DecayFn | None = None,
        plain_series: Callable[[float], TargetTemps] | None = None,
        outdoor_forecast: list[dict] | None = None,
    ) -> TouAdjuster | None:
        """Build the per-room adjuster, or None when the room does not
        participate.

        Participation means: the store toggle is on, or the room's tariff
        rows compile to at least one record (or the advanced global records
        do). The returned callable maps (timestamp, resolved targets) to
        TOU-adjusted targets and is composed into the schedule target
        resolver, so the whole RHC horizon — and the bang-bang "now" target
        — become tariff-aware.

        ``decay`` is the room's learned dynamics when the thermal model is
        confident enough to derive coast curves: a ``SolverDynamics``
        (alpha, outdoor, betas) enables the unified segment solver for
        arrive/store shaping, a legacy (alpha, outdoor) tuple keeps the
        classic back-cast/store shaping; None keeps flat targets.
        ``plain_series`` samples the schedule targets without TOU shaping
        (the solver's entry anchors and store landmarks read it); without
        it the solver falls back to worst-case band entries and skips
        store landmarks.
        """
        timeline = self._timeline
        if timeline is None:
            return None
        store_enabled = bool(room.get("tou_store_enabled", False))
        area_id = str(room.get("area_id", ""))
        records = self.schedules(settings) + self.row_records(room, self.rule_library(settings))
        if not store_enabled and not records:
            return None
        if timeline.current_tier == TOU_TIER_UNKNOWN and not self._has_tiered_events(timeline):
            return None
        tariff_windows = self._compile_schedules(area_id, settings, timeline, records)
        # Rules the user cancelled by hand stay out of the way for the rest of
        # the window they fired in: no shaping, no park.
        cancels: dict[str, float] = {}
        for key, value in (room.get("tou_mode_cancels") or {}).items():
            try:
                cancels[str(key)] = float(value)
            except (TypeError, ValueError):
                continue
        if cancels:
            for side_windows in tariff_windows.values():
                side_windows[:] = [
                    w
                    for w in side_windows
                    if not (
                        isinstance(w["rec"].get("value"), dict)
                        and str(w["rec"]["value"].get("mode")) == "to_mode"
                        and cancels.get(str(w["rec"].get("id") or "r").rsplit("-", 1)[0], 0.0)
                        >= float(w["end"]) - 0.001
                    )
                ]

        def _num(value: Any, fallback: float) -> float:
            if isinstance(value, bool) or not isinstance(value, (int, float, str)):
                return fallback
            try:
                return float(value)
            except ValueError:
                return fallback

        # Consent band per side plus the auto layer's reach: room overrides
        # win over the global limits, blanks inherit.
        heat_min = _num(room.get("tou_heat_min"), _num(settings.get("tou_heat_min"), DEFAULT_TOU_HEAT_MIN))
        heat_max = _num(room.get("tou_heat_max"), _num(settings.get("tou_heat_max"), DEFAULT_TOU_HEAT_MAX))
        cool_min = _num(room.get("tou_cool_min"), _num(settings.get("tou_cool_min"), DEFAULT_TOU_COOL_MIN))
        cool_max = _num(room.get("tou_cool_max"), _num(settings.get("tou_cool_max"), DEFAULT_TOU_COOL_MAX))
        swing = max(0.0, _num(room.get("tou_swing"), _num(settings.get("tou_swing"), DEFAULT_TOU_SWING)))
        gap = max(1.0, _num(room.get("tou_store_gap"), _num(settings.get("tou_store_gap"), DEFAULT_TOU_STORE_GAP)))
        coast_cap_minutes = max(
            0.0,
            _num(
                settings.get("tou_coast_max_minutes", DEFAULT_TOU_COAST_MAX_MINUTES),
                DEFAULT_TOU_COAST_MAX_MINUTES,
            ),
        )
        # Named-value resolution ("set to Comfort/Eco") reads the v2 split
        # fields only: this suite never shipped on the v1 single-temp
        # aliases, so there is nothing to stay compatible with.
        eco_heat = _num(room.get("eco_heat"), DEFAULT_ECO_HEAT)
        eco_cool = _num(room.get("eco_cool"), DEFAULT_ECO_COOL)
        comfort_heat = _num(room.get("comfort_heat"), DEFAULT_COMFORT_HEAT)
        comfort_cool = _num(room.get("comfort_cool"), DEFAULT_COMFORT_COOL)
        store_runs = self._store_runs(timeline, gap, settings) if store_enabled else []

        override_heat = room.get("override_heat")
        override_cool = room.get("override_cool")
        override_until = room.get("override_until")
        presence_clears = bool(settings.get("presence_clears_override", False))
        vacation_until = settings.get("vacation_until")
        vacation_temp = settings.get("vacation_temp")

        def _heat_floor(plain: float) -> float:
            # Relaxation bound: swing from the schedule, never below the eco
            # target, never outside the band, never above a lower plain target.
            return min(plain, max(plain - swing, heat_min, eco_heat))

        def _cool_ceiling(plain: float) -> float:
            return max(plain, min(plain + swing, cool_max, eco_cool))

        # Unified segment solver: full dynamics (with beta) + setting on.
        # Plans are precomputed once here; adjust() only looks floors up.
        dyn = decay if isinstance(decay, SolverDynamics) else None
        legacy_decay: DecayFn | None = decay if isinstance(decay, tuple) else None
        solver_on = bool(settings.get("tou_arrive_solver", DEFAULT_TOU_ARRIVE_SOLVER))
        heat_solver = solver_on and dyn is not None and dyn.beta_heat > 0
        cool_solver = solver_on and dyn is not None and dyn.beta_cool > 0
        timeline_start = timeline.segments[0].start if timeline.segments else time.time()
        coast_cap_s = coast_cap_minutes * 60.0

        cop_on = bool(settings.get("tou_cop_weighting", DEFAULT_TOU_COP_WEIGHTING))
        cop_specs = _device_specs(room) if cop_on else {}
        cop_points = _forecast_points(outdoor_forecast) if cop_on else []
        partload = _partload_penalty(cop_specs) if cop_on else None

        def _solver_segments(span_start: float, span_end: float, side_name: str) -> list[SolverSegment]:
            segs: list[SolverSegment] = []
            for seg in timeline.segments:
                lo, hi = max(seg.start, span_start), min(seg.end, span_end)
                if hi <= lo:
                    continue
                mid = (lo + hi) / 2.0
                price = tou_price_multiplier(seg.tier, settings, timeline.rate_at(mid))
                if cop_on and dyn is not None:
                    t_out_b = _forecast_temp_at(cop_points, mid, span_start)
                    if t_out_b is None:
                        t_out_b = dyn.t_out
                    t_hot_side = comfort_heat if side_name == "heat" else comfort_cool
                    price = _effective_price(price, cop_specs, settings, t_out_b, t_hot_side, side_name)
                segs.append(SolverSegment(start=lo, end=hi, price=price))
            return segs

        def _arrive_landmark_temp(value: Any, is_heat_side: bool) -> float | None:
            if not isinstance(value, dict):
                return None
            named = str(value.get("to") or "")
            if named == "comfort":
                return comfort_heat if is_heat_side else comfort_cool
            if named == "eco":
                return eco_heat if is_heat_side else eco_cool
            try:
                return float(value.get("temp"))  # type: ignore[arg-type]
            except (TypeError, ValueError):
                return None

        def _entry_temp(span_start: float, is_heat_side: bool) -> float:
            if plain_series is not None:
                plain = plain_series(span_start)
                picked = plain.heat if is_heat_side else plain.cool
                if picked is not None:
                    return picked
            return heat_min if is_heat_side else cool_max  # worst-case entry

        heat_plans: list[tuple[int, SpanPlan]] = []
        cool_plans: list[tuple[int, SpanPlan]] = []
        if dyn is not None and (heat_solver or cool_solver):
            for side_name, active, band_lo, band_hi in (
                ("heat", heat_solver, heat_min, heat_max),
                ("cool", cool_solver, cool_min, cool_max),
            ):
                if not active:
                    continue
                is_heat_side = side_name == "heat"
                plans = heat_plans if is_heat_side else cool_plans
                for prio, w in enumerate(tariff_windows[side_name]):
                    value = w["rec"].get("value")
                    if not (isinstance(value, dict) and str(value.get("mode")) == "arrive"):
                        continue
                    temp = _arrive_landmark_temp(value, is_heat_side)
                    if temp is None:
                        continue
                    temp = min(max(temp, band_lo), band_hi)
                    span_start = float(w["start"])
                    if str(w["rec"].get("until") or "") == "window":
                        # Period-end arrival: search backward into the cheaper
                        # stretch before the period, bounded by the coast cap.
                        span_start = max(timeline_start, span_start - coast_cap_s)
                    plans.append(
                        (
                            prio,
                            solve_span(
                                segments=_solver_segments(span_start, float(w["end"]), side_name),
                                dynamics=dyn,
                                side=side_name,
                                entry_temp=_entry_temp(span_start, is_heat_side),
                                landmark_ts=float(w["end"]),
                                landmark_temp=temp,
                                band_lo=band_lo,
                                band_hi=band_hi,
                                partload_penalty=partload,
                            ),
                        )
                    )
                if store_enabled and plain_series is not None:
                    for run_start, run_end in store_runs:
                        plain_end = plain_series(run_end)
                        plain_end_side = plain_end.heat if is_heat_side else plain_end.cool
                        if plain_end_side is None:
                            continue
                        landmark = _heat_floor(plain_end_side) if is_heat_side else _cool_ceiling(plain_end_side)
                        span_start = max(timeline_start, run_start - coast_cap_s)
                        plans.append(
                            (
                                -1,
                                solve_span(
                                    segments=_solver_segments(span_start, run_end, side_name),
                                    dynamics=dyn,
                                    side=side_name,
                                    entry_temp=_entry_temp(span_start, is_heat_side),
                                    landmark_ts=run_end,
                                    landmark_temp=landmark,
                                    band_lo=band_lo,
                                    band_hi=band_hi,
                                    partload_penalty=partload,
                                ),
                            )
                        )

        def _plan_floor(plans: list[tuple[int, SpanPlan]], ts: float) -> float | None:
            """Highest-priority plan floor covering ts (store plans rank -1)."""
            found: float | None = None
            for _, plan in sorted(plans, key=lambda p: p[0]):
                fl = plan.floor_at(ts)
                if fl is not None:
                    found = fl
            return found

        def adjust(ts: float, targets: TargetTemps) -> TargetTemps:
            heat, cool = targets.heat, targets.cool
            if heat is None and cool is None:
                return targets  # "off" stays off
            if (override_heat is not None or override_cool is not None) and (
                override_until is None or ts < override_until
            ):
                if not (presence_away and presence_clears):
                    return targets  # a manual override is never shaved
            vacation_now = vacation_until is not None and ts < float(vacation_until) and vacation_temp is not None
            shaped_heat, shaped_cool = heat, cool
            if store_runs:
                run_now = next((r for r in store_runs if r[0] <= ts < r[1]), None)
                run_next = None if run_now is not None else next((r for r in store_runs if r[0] > ts), None)
                if heat is not None and not heat_solver:
                    if run_now is not None:
                        if not mold_active:
                            shaped_heat = _heat_floor(heat)
                    elif run_next is not None and legacy_decay is not None and not vacation_now:
                        # Pre-charge only when the run is close enough to matter.
                        # Natural coast from the plain target may already cover the
                        # run; if not, limit charging to the max-coast lead window
                        # (bounded by tou_coast_max_minutes) so we never cap-and-hold
                        # all day for an infeasible long run.
                        floor_end = _heat_floor(heat)
                        alpha, t_out = legacy_decay
                        if alpha > 0 and t_out < floor_end < heat:
                            run_dur_h = max((run_next[1] - run_next[0]) / 3600.0, 0.0)
                            plain_coast_h = math.log((heat - t_out) / (floor_end - t_out)) / alpha
                            if plain_coast_h < run_dur_h:
                                max_target = min(heat + swing, heat_max)
                                if max_target > heat:
                                    max_coast_h = (
                                        math.log((max_target - t_out) / (floor_end - t_out)) / alpha
                                        if max_target > floor_end
                                        else 0.0
                                    )
                                    if max_coast_h > 0:
                                        lead_h = min(max_coast_h, coast_cap_minutes / 60.0)
                                        charge_start = run_next[0] - lead_h * 3600.0
                                        if ts >= charge_start:
                                            exponent = min(
                                                alpha * (run_next[1] - ts) / 3600.0,
                                                TOU_ARRIVAL_EXPONENT_CAP,
                                            )
                                            needed = t_out + (floor_end - t_out) * math.exp(exponent)
                                            if needed > max_target:
                                                shaped_heat = max_target
                                                _LOGGER.debug(
                                                    "TOU precharge heat capped (infeasible full run): area=%s run=(%.0f,%.0f) plain=%s floor=%s alpha=%.4f t_out=%s plain_coast_h=%.3f max_coast_h=%.3f needed=%.2f max_target=%s charge_start=%.0f ts=%.0f",
                                                    area_id,
                                                    run_next[0],
                                                    run_next[1],
                                                    heat,
                                                    floor_end,
                                                    alpha,
                                                    t_out,
                                                    plain_coast_h,
                                                    max_coast_h,
                                                    needed,
                                                    max_target,
                                                    charge_start,
                                                    ts,
                                                )
                                            else:
                                                shaped_heat = min(max(needed, heat), max_target)
                                                _LOGGER.debug(
                                                    "TOU precharge heat: area=%s run=(%.0f,%.0f) plain=%s floor=%s alpha=%.4f t_out=%s plain_coast_h=%.3f max_coast_h=%.3f needed=%.2f applied=%s charge_start=%.0f ts=%.0f",
                                                    area_id,
                                                    run_next[0],
                                                    run_next[1],
                                                    heat,
                                                    floor_end,
                                                    alpha,
                                                    t_out,
                                                    plain_coast_h,
                                                    max_coast_h,
                                                    needed,
                                                    shaped_heat,
                                                    charge_start,
                                                    ts,
                                                )
                if cool is not None and not cool_solver:
                    if run_now is not None:
                        shaped_cool = _cool_ceiling(cool)
                    elif run_next is not None and legacy_decay is not None and not vacation_now:
                        ceil_end = _cool_ceiling(cool)
                        alpha, t_out = legacy_decay
                        if alpha > 0 and t_out > ceil_end > cool:
                            run_dur_h = max((run_next[1] - run_next[0]) / 3600.0, 0.0)
                            plain_coast_h = math.log((cool - t_out) / (ceil_end - t_out)) / alpha
                            if plain_coast_h < run_dur_h:
                                min_target = max(cool - swing, cool_min)
                                if min_target < cool:
                                    max_coast_h = (
                                        math.log((min_target - t_out) / (ceil_end - t_out)) / alpha
                                        if min_target < ceil_end
                                        else 0.0
                                    )
                                    if max_coast_h > 0:
                                        lead_h = min(max_coast_h, coast_cap_minutes / 60.0)
                                        charge_start = run_next[0] - lead_h * 3600.0
                                        if ts >= charge_start:
                                            exponent = min(
                                                alpha * (run_next[1] - ts) / 3600.0,
                                                TOU_ARRIVAL_EXPONENT_CAP,
                                            )
                                            needed = t_out + (ceil_end - t_out) * math.exp(exponent)
                                            if needed < min_target:
                                                shaped_cool = min_target
                                                _LOGGER.debug(
                                                    "TOU precharge cool capped (infeasible full run): area=%s run=(%.0f,%.0f) plain=%s ceil=%s alpha=%.4f t_out=%s plain_coast_h=%.3f max_coast_h=%.3f needed=%.2f min_target=%s charge_start=%.0f ts=%.0f",
                                                    area_id,
                                                    run_next[0],
                                                    run_next[1],
                                                    cool,
                                                    ceil_end,
                                                    alpha,
                                                    t_out,
                                                    plain_coast_h,
                                                    max_coast_h,
                                                    needed,
                                                    min_target,
                                                    charge_start,
                                                    ts,
                                                )
                                            else:
                                                shaped_cool = max(min(needed, cool), min_target)
                                                _LOGGER.debug(
                                                    "TOU precharge cool: area=%s run=(%.0f,%.0f) plain=%s ceil=%s alpha=%.4f t_out=%s plain_coast_h=%.3f max_coast_h=%.3f needed=%.2f applied=%s charge_start=%.0f ts=%.0f",
                                                    area_id,
                                                    run_next[0],
                                                    run_next[1],
                                                    cool,
                                                    ceil_end,
                                                    alpha,
                                                    t_out,
                                                    plain_coast_h,
                                                    max_coast_h,
                                                    needed,
                                                    shaped_cool,
                                                    charge_start,
                                                    ts,
                                                )
            if heat_solver or cool_solver:
                # Solver envelope: store relaxation inside a run, then the
                # precomputed floor/ceiling (max/min merge over plain).
                in_run = next((r for r in store_runs if r[0] <= ts < r[1]), None)
                if heat is not None and heat_solver:
                    if in_run is not None and not mold_active:
                        shaped_heat = _heat_floor(heat)
                    if not vacation_now and shaped_heat is not None:
                        fl = _plan_floor(heat_plans, ts)
                        if fl is not None:
                            shaped_heat = max(shaped_heat, fl)
                if cool is not None and cool_solver:
                    if in_run is not None:
                        shaped_cool = _cool_ceiling(cool)
                    if shaped_cool is not None:
                        ce = _plan_floor(cool_plans, ts)
                        if ce is not None:
                            shaped_cool = min(shaped_cool, ce)

            def _non_arrive(side_windows: list[dict[str, Any]]) -> list[dict[str, Any]]:
                return [
                    w
                    for w in side_windows
                    if not (
                        isinstance(w["rec"].get("value"), dict)
                        and str(w["rec"]["value"].get("mode")) == "arrive"
                    )
                ]

            def _arrive_wins(side: str, plans: list[tuple[int, SpanPlan]]) -> bool:
                """True when the last active window on this side is an arrive
                record with a covering solver plan: legacy priority semantics
                say the arrive owns this ts, so the (earlier) set/shift
                windows must not replace the solver floor."""
                active = _active_window(tariff_windows[side], ts)
                if active is None:
                    return False
                value = active["rec"].get("value")
                return (
                    isinstance(value, dict)
                    and str(value.get("mode")) == "arrive"
                    and _plan_floor(plans, ts) is not None
                )

            if heat_solver and heat is not None and _arrive_wins("heat", heat_plans):
                heat = shaped_heat
            else:
                heat = _apply_tariff_windows(
                    _non_arrive(tariff_windows["heat"]) if heat_solver else tariff_windows["heat"],
                    ts,
                    targets.heat,
                    shaped_heat,  # type: ignore[arg-type]
                    heat_min,
                    heat_max,
                    mold_active,
                    vacation_now,
                    True,
                    legacy_decay,
                    comfort_heat,
                    eco_heat,
                )
            if cool_solver and cool is not None and _arrive_wins("cool", cool_plans):
                cool = shaped_cool
            else:
                cool = _apply_tariff_windows(
                    _non_arrive(tariff_windows["cool"]) if cool_solver else tariff_windows["cool"],
                    ts,
                    targets.cool,
                    shaped_cool,  # type: ignore[arg-type]
                    cool_min,
                    cool_max,
                    mold_active,
                    vacation_now,
                    False,
                    legacy_decay,
                    comfort_cool,
                    eco_cool,
                )
            return TargetTemps(heat=heat, cool=cool)

        has_to_mode = any(
            isinstance(r.get("value"), dict) and str(r["value"].get("mode")) == "to_mode" for r in records
        )

        def park(ts: float) -> tuple[str, str, float] | None:
            """The change-mode hold at *ts*: (parked mode, rule key, window end).

            A manual override outranks the hold exactly like it outranks the
            temperature records; a rule the user cancelled mid-window (mode or
            temperature changed by hand) stays cancelled until that window's
            end. When both sides parked, the mode keeping most airflow wins.
            """
            if not has_to_mode:
                return None
            if (override_heat is not None or override_cool is not None) and (
                override_until is None or ts < override_until
            ):
                if not (presence_away and presence_clears):
                    return None
            chosen: tuple[int, str, str, float] | None = None
            for side in ("heat", "cool"):
                active = _active_window(tariff_windows[side], ts)
                if active is None:
                    continue
                value = active["rec"].get("value")
                if not isinstance(value, dict) or str(value.get("mode")) != "to_mode":
                    continue
                to = str(value.get("to") or "")
                if to not in TOU_PARK_PRIORITY:
                    continue
                # Side-scoped record ids ("<rule>-heat"/"<rule>-cool") share
                # one cancel key so a hand move ends both sides at once.
                rid = str(active["rec"].get("id") or "r").rsplit("-", 1)[0]
                end = float(active["end"])
                if cancels.get(rid, 0.0) >= end - 0.001:
                    continue
                rank = TOU_PARK_PRIORITY.index(to)
                if chosen is None or rank < chosen[0]:
                    chosen = (rank, to, rid, end)
            if chosen is None:
                return None
            return (chosen[1], chosen[2], chosen[3])

        return TouAdjuster(adjust, park if has_to_mode else None)

    @staticmethod
    def _store_runs(
        timeline: TouTimeline, gap: float, settings: dict[str, Any] | None = None
    ) -> list[tuple[float, float]]:
        """Merge future stretches worth arbitraging across the timeline.

        A segment is expensive when it costs above the off-peak reference
        (multiplier 1.0), a cheaper window exists to arbitrage against, and
        the ratio clears ``gap``. The reference is the cheapest other segment;
        with a single-tier horizon (no future view) it falls back to 1.0, so
        the active expensive tier still relaxes — shaping without lookahead —
        while nothing gets pre-charged (there is no later boundary to aim at).
        Contiguous expensive segments merge into one run: the store layer
        relaxes targets across the whole run and sizes a pre-charge so a
        coasting room lands on its floor as the run ends.
        """
        segs = timeline.segments
        # Free/credit sources keep a floored *weight*, but must not become the
        # arbitrage reference: otherwise every paid tier looks expensive next
        # to them. Use their raw cost to exclude them from the reference set.
        costs = [tou_cost_for_tier(s.tier, settings, s.rate) for s in segs]
        mults = [tou_price_multiplier(s.tier, settings, s.rate) for s in segs]
        runs: list[tuple[float, float]] = []
        for i, seg in enumerate(segs):
            m = mults[i]
            others = [
                weight
                for j, (cost, weight) in enumerate(zip(costs, mults, strict=False))
                if j != i and (cost is None or cost > 0)
            ]
            reference = min(others) if others else 1.0
            cheaper_exists = reference < m if others else m > 1.0
            if m > 1.0 and cheaper_exists and m >= gap * reference:
                if runs and abs(runs[-1][1] - seg.start) < 1.0:
                    runs[-1] = (runs[-1][0], max(runs[-1][1], seg.end))
                else:
                    runs.append((seg.start, seg.end))
        return runs

    @staticmethod
    def _has_tiered_events(timeline: TouTimeline) -> bool:
        tiers = {seg.tier for seg in timeline.segments} - {TOU_TIER_UNKNOWN}
        return len(tiers) > 1

    def make_price_series_builder(
        self,
        room: dict[str, Any],
        settings: dict[str, Any],
        outdoor_forecast: list[dict] | None = None,
    ) -> Callable[[float, int, float], list[float]] | None:
        """Return a (start_ts, n_blocks, dt_minutes) -> multiplier-list builder.

        None when the room does not participate or price weighting is off,
        leaving the RHC optimizer at its flat ``w_energy`` cost. With
        ``tou_cop_weighting`` on, each block's multiplier is divided by the
        COP at that block's forecast outdoor temp (heating Carnot shape,
        nameplate-anchored when device specs exist) and the series is
        normalized to mean 1.
        """
        timeline = self._timeline
        if timeline is None or not settings.get("tou_price_weighting", True):
            return None
        if not room.get("tou_store_enabled", False):
            return None
        cop_on = bool(settings.get("tou_cop_weighting", DEFAULT_TOU_COP_WEIGHTING))
        specs = _device_specs(room) if cop_on else {}
        points = _forecast_points(outdoor_forecast) if cop_on else []
        comfort_heat_raw = room.get("comfort_heat")
        t_hot = (
            float(comfort_heat_raw)
            if isinstance(comfort_heat_raw, (int, float)) and not isinstance(comfort_heat_raw, bool)
            else DEFAULT_COMFORT_HEAT
        )

        def build(start_ts: float, n_blocks: int, dt_minutes: float) -> list[float]:
            step = dt_minutes * 60.0
            values: list[float] = []
            for i in range(n_blocks):
                ts = start_ts + i * step
                value = tou_price_multiplier(timeline.tier_at(ts), settings, timeline.rate_at(ts))
                if cop_on:
                    t_out_b = _forecast_temp_at(points, ts, start_ts)
                    value = _effective_price(value, specs, settings, t_out_b, t_hot, "heat")
                values.append(value)
            if cop_on and values:
                mean = sum(values) / len(values)
                if mean > 0:
                    values = [v / mean for v in values]
            return values

        return build
