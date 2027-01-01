"""Nameplate efficiency, capacity and part-load physics for heat pumps.

Pure functions shared by Time-of-Use cost weighting and the electrical model.
No Home Assistant or coordinator state belongs here.
"""

from __future__ import annotations

from typing import Any, Callable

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
    """Canonical three-slot view of a device spec dict.

    Starts from a copy of every stored key (so AFUE/SEER/BTU specs survive
    normalization) and fills only the slots the device does not itself set,
    deriving them from the legacy ``fuel_type`` / ``electric_type`` pair:

    - ``dual_fuel``: gas heat, electric (heat-pump) cool.
    - gas/oil/propane: that fuel heats; aux and cool stay unspecified.
    - electric + resistance: resistance heat, cool unspecified.
    - electric (or a lone ``electric_type``) otherwise: heat-pump heat and
      heat-pump cool. A wholly unspecified device keeps blank slots, which
      downstream code treats as the generic heat-pump proxy.

    Legacy storage had no aux concept, so ``heat_fuel_aux`` is never derived.
    """
    out = dict(specs)
    legacy_fuel = _fuel_type(specs)
    legacy_electric = str(specs.get("electric_type") or "")

    def _slot(key: str, derived: str) -> None:
        if not out.get(key):
            out[key] = derived

    if legacy_fuel == "dual_fuel":
        _slot("heat_fuel", "gas")
        _slot("cool_fuel", "heat_pump")
    elif legacy_fuel in _FUEL_BURNING:
        _slot("heat_fuel", legacy_fuel)
    elif legacy_electric == "resistance":
        _slot("heat_fuel", "resistance")
    elif legacy_fuel == "electric" or legacy_electric == "heat_pump":
        _slot("heat_fuel", "heat_pump")
        _slot("cool_fuel", "heat_pump")

    for k in ("heat_fuel", "heat_fuel_aux", "cool_fuel"):
        out[k] = str(out.get(k) or "")
    cool_eta = out.get("cool_eta_pct")
    if cool_eta in ("", None):
        out["cool_eta_pct"] = ""
    else:
        try:
            out["cool_eta_pct"] = float(cool_eta)
        except (TypeError, ValueError):
            out["cool_eta_pct"] = ""
    return out


def _slot_active(specs: dict[str, Any], flag_key: str) -> bool:
    """A fuel slot participates unless its ``*_active`` flag is explicitly off."""
    return specs.get(flag_key) is not False


def _active_heat_fuels(specs: dict[str, Any]) -> tuple[str, str]:
    """(heat, aux) fuels after normalization, validity and active flags."""
    normalized = _normalize_fuel_specs(specs)
    hf = str(normalized.get("heat_fuel") or "")
    if hf not in _HEAT_FUELS or not _slot_active(normalized, "heat_active"):
        hf = ""
    aux = str(normalized.get("heat_fuel_aux") or "")
    if aux not in _HEAT_FUELS or not _slot_active(normalized, "heat_aux_active"):
        aux = ""
    return hf, aux


def _active_cool_fuel(specs: dict[str, Any]) -> str:
    """The cooling fuel after normalization, validity and its active flag."""
    normalized = _normalize_fuel_specs(specs)
    cf = str(normalized.get("cool_fuel") or "")
    if cf not in _COOL_FUELS or not _slot_active(normalized, "cool_active"):
        cf = ""
    return cf


def _heat_fuel(specs: dict[str, Any]) -> str:
    """Return the *active* heat fuel for pricing, per the three-slot model."""
    return _active_heat_fuels(specs)[0]


def _heat_aux_fuel(specs: dict[str, Any]) -> str:
    """Return the auxiliary heat fuel, if any (empty = none, or inactive)."""
    return _active_heat_fuels(specs)[1]


def _cool_fuel(specs: dict[str, Any]) -> str:
    """Return the cooling fuel, if any (empty = none, or inactive)."""
    return _active_cool_fuel(specs)


def _cool_eta_pct(specs: dict[str, Any]) -> float | None:
    """Return cooling efficiency percent from the cool slot, or None if absent."""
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
    hf, aux = _active_heat_fuels(specs)
    return hf in _FUEL_BURNING or aux in _FUEL_BURNING


def _is_heat_pump_primary(specs: dict[str, Any]) -> bool:
    """True when the primary active heat fuel is heat_pump."""
    return _active_heat_fuels(specs)[0] == "heat_pump"


def _is_resistance_primary(specs: dict[str, Any]) -> bool:
    """True when the primary active heat fuel is resistance."""
    return _active_heat_fuels(specs)[0] == "resistance"


def _compressor_group_specs(settings: dict[str, Any] | None, entity_id: str) -> dict[str, Any]:
    """Shared exterior-unit specs of the compressor group holding this device.

    Empty when the device belongs to no group (or no settings were given):
    its own stored specs then carry the whole nameplate, as before.
    """
    if not settings or not entity_id:
        return {}
    for group in settings.get("compressor_groups") or []:
        if entity_id in (group.get("members") or []):
            return {key: group[key] for key in COMPRESSOR_GROUP_SPEC_KEYS if group.get(key) not in (None, "")}
    return {}


def _device_specs(room: dict[str, Any], settings: dict[str, Any] | None = None) -> dict[str, Any]:
    """Effective nameplate specs for pricing this room's heating/cooling.

    The room's compressor device wins. Specs stored on its compressor group
    (the shared exterior unit) override the same keys stored on the device,
    which only fill gaps - that keeps pre-migration per-device values working
    until the first group save strips them. ``btu_head`` is not a group key,
    so the per-head-unit value always comes from the device itself.
    """
    fallback: dict[str, Any] = {}
    for dev in room.get("devices") or []:
        if not isinstance(dev, dict):
            continue
        own = {k: dev[k] for k in DEVICE_SPEC_KEYS if dev.get(k) not in (None, "")}
        group_specs = _compressor_group_specs(settings, str(dev.get("entity_id") or ""))
        specs = {**own, **group_specs}
        if not specs:
            continue
        if any(key in specs for key in COMPRESSOR_GROUP_SPEC_KEYS):
            return specs
        if not fallback:
            fallback = specs
    return fallback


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
    outdoor temperature (ratio 1.0). Heat-pump heat - declared, legacy
    electric, or the unspecified generic proxy - derates from the
    low-temp BTU rating when the nameplate gives one.
    """
    hf, aux = _active_heat_fuels(specs)
    if hf in _FUEL_BURNING or hf == "resistance":
        return 1.0
    if hf == "" and aux in (*_FUEL_BURNING, "resistance"):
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


def _afue_eta(specs: dict[str, Any]) -> float:
    """Constant fuel-burning efficiency from AFUE (80% legacy-furnace default)."""
    afue = _spec_float(specs, "afue_pct")
    return 0.80 if afue is None else min(max(afue / 100.0, 0.4), 1.0)


def _aux_cutoff_c(specs: dict[str, Any]) -> float:
    """Outdoor temp at/below which the aux heat takes over from a heat pump."""
    low_pt = _spec_float(specs, "min_operating_temp_c")
    return low_pt if low_pt is not None else -50.0


def _efficiency_at(t_out_c: float, specs: dict[str, Any], t_hot_c: float, mode: str = "heat") -> float:
    """Delivered efficiency at outdoor temp, by active fuel slot and mode.

    Heat: fuel-burning is constant AFUE; a heat pump with a burning or
    resistance aux switches to that aux at/below the min operating temp;
    resistance is 1.0; heat pump (or unspecified) follows the Carnot-scaled
    COP curve with the low-temp capacity derate. Cooling: fuel-fired uses
    cool_eta_pct, heat pump follows the mirrored COP curve, and a pure
    resistance device without SEER specs is neutral 1.0.
    """
    hf, aux = _active_heat_fuels(specs)
    if mode == "heat":
        if hf in _FUEL_BURNING:
            return _afue_eta(specs)
        if hf == "heat_pump" and aux in _FUEL_BURNING and t_out_c <= _aux_cutoff_c(specs):
            return _afue_eta(specs)
        if hf == "heat_pump" and aux == "resistance" and t_out_c <= _aux_cutoff_c(specs):
            return 1.0
        if hf == "resistance":
            return 1.0
        if hf == "" and aux in _FUEL_BURNING and t_out_c <= _aux_cutoff_c(specs):
            return _afue_eta(specs)
        if hf == "" and aux == "resistance" and t_out_c <= _aux_cutoff_c(specs):
            return 1.0
        eta = _cop_eta(specs)
        t_hot_k = t_hot_c + 273.15
        lift = max(t_hot_k - (t_out_c + 273.15), 1.0)
        cop = eta * (t_hot_k / lift) * (0.7 + 0.3 * _capacity_ratio(t_out_c, specs))
        return min(max(cop, 0.8), 10.0)

    # cooling
    cf = _active_cool_fuel(specs)
    if cf in _FUEL_BURNING:
        cool_eta = _cool_eta_pct(specs)
        if cool_eta is None:
            return 1.0
        return min(max(cool_eta / 100.0, 0.1), 2.0)
    if cf == "" and hf == "resistance" and not (_spec_float(specs, "seer2") or _spec_float(specs, "seer")):
        return 1.0
    eta = _cop_eta(specs)
    t_cold_k = t_hot_c + 273.15
    lift = max((t_out_c + 273.15) - t_cold_k, 1.0)
    cop = eta * t_cold_k / lift
    return min(max(cop, 0.8), 10.0)


def _cop_at(t_out_c: float, specs: dict[str, Any], t_hot_c: float, mode: str = "heat") -> float:
    """COP at outdoor temp (heating: hot side t_hot_c); see _efficiency_at."""
    return _efficiency_at(t_out_c, specs, t_hot_c, mode)


def _partload_penalty(specs: dict[str, Any]) -> Callable[[float], float] | None:
    """Efficiency penalty vs power fraction, by modulation type (or None).

    Burner staging wins over compressor type: single-stage prefers
    completing blocks (the fixed-speed shape), two-stage has a mild
    mid-load sweet spot, modulating is inverter-like with a turndown
    penalty at very low fire. Resistance heat without staging info takes
    the fixed-speed shape; compressor type shapes the rest.
    """
    burner = str(specs.get("burner_stages") or "")
    if burner == "single_stage":
        return lambda f: 1.0 + 0.6 * (1.0 - f)
    if burner == "two_stage":
        return lambda f: 1.0 + 0.25 * (f - 0.65) ** 2
    if burner == "modulating":
        return lambda f: 1.0 + 0.35 * (f - 0.6) ** 2 + 1.2 * max(0.0, 0.35 - f)
    hf, aux = _active_heat_fuels(specs)
    if hf == "resistance" or aux == "resistance" or _is_resistance(specs):
        return lambda f: 1.0 + 0.6 * (1.0 - f)
    kind = str(specs.get("inverter_type") or "")
    if kind == "inverter":
        return lambda f: 1.0 + 0.35 * (f - 0.6) ** 2
    if kind == "dual_stage":
        return lambda f: 1.0 + 0.2 * (f - 0.5) ** 2
    if kind == "fixed_speed":
        return lambda f: 1.0 + 0.6 * (1.0 - f)
    return None
