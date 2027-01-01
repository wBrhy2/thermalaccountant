"""Pure thermal device models.

The models exchange heat with named zones as signed watt flows.  Useful heat
sent to a water tank is not a room gain.  Standing loss, combustion jacket
loss, evaporator cooling and refrigeration condenser rejection are separate
flows, so a caller cannot count the same energy twice.
"""

from __future__ import annotations

import math
from dataclasses import dataclass, field
from typing import Any

WATER_SPECIFIC_HEAT_WH_PER_L_K = 1.163
STANDARD_CYLINDER_ASPECT = 2.0


def _finite(value: Any, *, positive: bool = False, non_negative: bool = False) -> float | None:
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        return None
    number = float(value)
    if not math.isfinite(number):
        return None
    if positive and number <= 0:
        return None
    if non_negative and number < 0:
        return None
    return number


def _clean_missing(items: list[str]) -> tuple[str, ...]:
    return tuple(dict.fromkeys(items))


@dataclass(frozen=True)
class ZoneFlow:
    """Signed thermal power flowing into a zone. Positive is a heat gain."""

    zone_id: str
    watts: float
    basis: str = "estimated"


@dataclass
class DeviceResult:
    """One model step. Unavailable results never pretend a missing value is zero."""

    status: str = "ok"
    missing: tuple[str, ...] = ()
    warnings: tuple[str, ...] = ()
    zone_flows: tuple[ZoneFlow, ...] = ()
    water_w: float = 0.0
    fuel_w: float = 0.0
    electric_w: float = 0.0
    fields: dict[str, Any] = field(default_factory=dict)
    state: dict[str, Any] = field(default_factory=dict)

    def as_dict(self) -> dict[str, Any]:
        return {
            "status": self.status,
            "missing": list(self.missing),
            "warnings": list(self.warnings),
            "zone_flows": [
                {"zone_id": flow.zone_id, "watts": round(flow.watts, 3), "basis": flow.basis}
                for flow in self.zone_flows
            ],
            "water_w": round(self.water_w, 3),
            "fuel_w": round(self.fuel_w, 3),
            "electric_w": round(self.electric_w, 3),
            "fields": self.fields,
            "state": self.state,
        }


def tank_loss_coefficient(
    ua_w_k: float | None,
    volume_l: float | None,
    insulation_r: float | None,
    height_m: float | None = None,
    diameter_m: float | None = None,
) -> tuple[float | None, str, tuple[str, ...]]:
    """Return ``(UA, basis, missing)``.

    A direct coefficient always wins.  Volume and insulation need a geometry.
    Missing dimensions may use a documented cylinder with H = 2D.  The caller
    sees that assumption in the returned basis.
    """
    direct = _finite(ua_w_k, non_negative=True)
    if direct is not None:
        return direct, "configured_ua", ()
    volume = _finite(volume_l, positive=True)
    resistance = _finite(insulation_r, positive=True)
    if volume is None:
        return None, "missing", ("tank_loss_coefficient_or_volume",)
    if resistance is None:
        return None, "missing", ("tank_insulation_resistance",)
    volume_m3 = volume / 1000.0
    height = _finite(height_m, positive=True)
    diameter = _finite(diameter_m, positive=True)
    basis = "cylinder_geometry"
    if height is None and diameter is None:
        diameter = (4.0 * volume_m3 / (STANDARD_CYLINDER_ASPECT * math.pi)) ** (1.0 / 3.0)
        height = STANDARD_CYLINDER_ASPECT * diameter
        basis = "standard_cylinder_h_2d"
    elif diameter is None and height is not None:
        diameter = math.sqrt(4.0 * volume_m3 / (math.pi * height))
    elif height is None and diameter is not None:
        height = volume_m3 / (math.pi * (diameter / 2.0) ** 2)
    assert height is not None and diameter is not None
    area = math.pi * diameter * height + math.pi * diameter**2 / 2.0
    return area / resistance, basis, ()


@dataclass(frozen=True)
class StoredWaterHeaterParameters:
    """Tank and heating plant.

    ``steady_efficiency`` is the firing efficiency used by the dynamic model.
    AFUE includes standby and cycling losses and therefore is diagnostic only
    for a storage tank.
    """

    zone_id: str
    plant: str = "resistance"  # resistance | gas | heat_pump
    volume_l: float | None = None
    ua_w_k: float | None = None
    insulation_r_m2k_w: float | None = None
    cylinder_height_m: float | None = None
    cylinder_diameter_m: float | None = None
    rated_input_w: float | None = None
    steady_efficiency: float | None = None
    afue: float | None = None
    cop: float | None = None
    evaporator_zone: str | None = None
    jacket_loss_room_fraction: float = 0.0
    hysteresis_k: float = 0.5
    initial_temp_c: float | None = None


@dataclass(frozen=True)
class StoredWaterHeaterInputs:
    tank_temp_c: float | None = None
    setpoint_c: float | None = None
    ambient_c: float | None = None
    heating_on: bool | None = None
    measured_input_w: float | None = None
    draw_flow_l_min: float | None = None
    cold_temp_c: float | None = None
    draw_power_w: float | None = None


@dataclass
class TankState:
    temperature_c: float | None = None
    heating: bool = False
    last_update: float | None = None


def _heating_call(
    tank_c: float,
    setpoint_c: float | None,
    explicit: bool | None,
    previous: bool,
    hysteresis: float,
) -> tuple[bool, tuple[str, ...]]:
    if explicit is not None:
        return explicit, ()
    if setpoint_c is None:
        return False, ("water_setpoint",)
    if previous:
        return tank_c < setpoint_c, ()
    return tank_c <= setpoint_c - hysteresis, ()


def _plant_output(
    plant: str,
    requested: bool,
    measured_w: float | None,
    rated_w: float | None,
    efficiency: float | None,
    cop: float | None,
) -> tuple[float, float, float, float, tuple[str, ...], tuple[str, ...]]:
    """Return water W, fuel W, electric W, evaporator extraction W."""
    missing: list[str] = []
    warnings: list[str] = []
    power = _finite(measured_w, non_negative=True)
    if power is None and requested:
        power = _finite(rated_w, positive=True)
        if power is None:
            missing.append("heating_input_power")
    if not requested and power is None:
        power = 0.0
    assert power is not None
    if plant == "resistance":
        electric = power
        water = power * (efficiency if efficiency is not None else 1.0)
        return water, 0.0, electric, 0.0, _clean_missing(missing), tuple(warnings)
    if plant == "gas":
        fuel = power
        eff = _finite(efficiency, positive=True)
        if eff is None or eff > 1.5:
            missing.append("steady_efficiency")
            return 0.0, fuel, 0.0, 0.0, _clean_missing(missing), tuple(warnings)
        water = fuel * eff
        return water, fuel, 0.0, 0.0, _clean_missing(missing), tuple(warnings)
    if plant == "heat_pump":
        electric = power
        performance = _finite(cop, positive=True)
        if performance is None:
            missing.append("cop")
            return 0.0, 0.0, electric, 0.0, _clean_missing(missing), tuple(warnings)
        water = electric * performance
        extraction = max(0.0, water - electric)
        return water, 0.0, electric, extraction, _clean_missing(missing), tuple(warnings)
    missing.append("water_heater_plant")
    return 0.0, 0.0, 0.0, 0.0, _clean_missing(missing), tuple(warnings)


def step_stored_water_heater(
    params: StoredWaterHeaterParameters,
    state: TankState,
    inputs: StoredWaterHeaterInputs,
    dt_h: float,
) -> DeviceResult:
    """Advance one lumped tank by decay, recovery and an observed or supplied draw."""
    dt = _finite(dt_h, positive=True)
    if dt is None:
        return DeviceResult(status="unavailable", missing=("positive_time_step",), state=state.__dict__.copy())
    tank = _finite(inputs.tank_temp_c)
    observed = tank is not None
    if tank is None:
        tank = _finite(state.temperature_c)
    if tank is None:
        tank = _finite(params.initial_temp_c)
    if tank is None:
        return DeviceResult(
            status="unavailable",
            missing=("tank_temperature",),
            state=state.__dict__.copy(),
        )
    volume = _finite(params.volume_l, positive=True)
    capacity = volume * WATER_SPECIFIC_HEAT_WH_PER_L_K if volume is not None else None
    if capacity is None:
        return DeviceResult(status="unavailable", missing=("tank_volume",), state=state.__dict__.copy())
    ua, loss_basis, ua_missing = tank_loss_coefficient(
        params.ua_w_k,
        params.volume_l,
        params.insulation_r_m2k_w,
        params.cylinder_height_m,
        params.cylinder_diameter_m,
    )
    ambient = _finite(inputs.ambient_c)
    missing = list(ua_missing)
    if ua is None:
        standing_w = 0.0
    elif ambient is None:
        missing.append("ambient_temperature")
        standing_w = 0.0
    else:
        standing_w = max(0.0, ua * (tank - ambient))

    heating, call_missing = _heating_call(
        tank,
        _finite(inputs.setpoint_c),
        inputs.heating_on,
        state.heating,
        max(0.0, params.hysteresis_k),
    )
    missing.extend(item for item in call_missing if inputs.heating_on is None)
    water_w, fuel_w, electric_w, extraction_w, plant_missing, plant_warnings = _plant_output(
        params.plant,
        heating,
        inputs.measured_input_w,
        params.rated_input_w,
        params.steady_efficiency,
        params.cop,
    )
    missing.extend(plant_missing)

    draw_w = 0.0
    warnings = list(plant_warnings)
    flow = _finite(inputs.draw_flow_l_min, non_negative=True)
    cold = _finite(inputs.cold_temp_c)
    direct_draw = _finite(inputs.draw_power_w, non_negative=True)
    if direct_draw is not None:
        draw_w = direct_draw
    elif flow is not None and flow > 0:
        if cold is None:
            missing.append("cold_water_temperature")
        else:
            draw_w = max(0.0, flow * 60.0 * WATER_SPECIFIC_HEAT_WH_PER_L_K * (tank - cold))
    elif flow is None:
        warnings.append("hot_water_draw_signal_missing")

    net_w = water_w - standing_w - draw_w
    calculated_c = tank + net_w * dt / capacity
    unexplained_w = 0.0
    if observed:
        unexplained_w = capacity * (tank - calculated_c) / dt
        next_c = tank
    else:
        next_c = calculated_c

    loss_to_room = max(0.0, fuel_w - water_w) * max(0.0, params.jacket_loss_room_fraction)
    room_w = standing_w + loss_to_room
    flows: list[ZoneFlow] = [ZoneFlow(params.zone_id, room_w, "estimated" if not observed else "measured")]
    if params.plant == "heat_pump" and params.evaporator_zone == params.zone_id:
        flows.append(ZoneFlow(params.zone_id, -extraction_w, "estimated"))

    status = "ok" if not missing else "unavailable"
    fields = {
        "tank_temperature_c": round(next_c, 4),
        "decay_w": round(standing_w, 3),
        "heating_power_w": round(water_w, 3),
        "standing_loss_w": round(standing_w, 3),
        "gas_input_w": round(fuel_w, 3),
        "electric_input_w": round(electric_w, 3),
        "draw_w": round(draw_w, 3),
        "unexplained_w": round(unexplained_w, 3),
        "loss_basis": loss_basis,
        "heating_basis": "measured" if inputs.heating_on is not None else "inferred",
    }
    return DeviceResult(
        status=status,
        missing=_clean_missing(missing),
        warnings=_clean_missing(warnings),
        zone_flows=tuple(flows),
        water_w=water_w,
        fuel_w=fuel_w,
        electric_w=electric_w,
        fields=fields,
        state={"temperature_c": next_c, "heating": heating},
    )


@dataclass(frozen=True)
class InstantaneousWaterHeaterParameters:
    """Flow heater. There is deliberately no tank capacity or loss coefficient."""

    zone_id: str
    plant: str = "resistance"
    rated_input_w: float | None = None
    steady_efficiency: float | None = None
    afue: float | None = None
    cop: float | None = None
    jacket_loss_room_fraction: float = 0.0


@dataclass(frozen=True)
class InstantaneousInputs:
    flow_l_min: float | None = None
    cold_temp_c: float | None = None
    heating_on: bool | None = None
    measured_input_w: float | None = None


def step_instantaneous_water_heater(
    params: InstantaneousWaterHeaterParameters,
    inputs: InstantaneousInputs,
    dt_h: float,
) -> DeviceResult:
    """Heat flowing water only. No storage decay exists in this model."""
    dt = _finite(dt_h, positive=True)
    if dt is None:
        return DeviceResult(status="unavailable", missing=("positive_time_step",))
    flow = _finite(inputs.flow_l_min, non_negative=True)
    if flow is None:
        return DeviceResult(
            status="unavailable",
            missing=("hot_water_flow",),
            warnings=("instantaneous_heater_has_no_standing_loss",),
        )
    requested = (inputs.heating_on if inputs.heating_on is not None else flow > 0) and flow > 0
    water_w, fuel_w, electric_w, extraction_w, missing, warnings = _plant_output(
        params.plant,
        requested,
        inputs.measured_input_w,
        params.rated_input_w,
        params.steady_efficiency,
        params.cop,
    )
    jacket = max(0.0, fuel_w - water_w) * max(0.0, params.jacket_loss_room_fraction)
    flows = []
    if jacket:
        flows.append(ZoneFlow(params.zone_id, jacket, "estimated"))
    if params.plant == "heat_pump" and extraction_w:
        # A tankless heat pump takes heat from its surrounding zone.
        flows.append(ZoneFlow(params.zone_id, -extraction_w, "estimated"))
    fields = {
        "decay_w": 0.0,
        "standing_loss_w": 0.0,
        "heating_power_w": round(water_w, 3),
        "gas_input_w": round(fuel_w, 3),
        "electric_input_w": round(electric_w, 3),
        "mode": "instantaneous",
    }
    return DeviceResult(
        status="ok" if not missing else "unavailable",
        missing=_clean_missing(missing),
        warnings=tuple(warnings),
        zone_flows=tuple(flows),
        water_w=water_w,
        fuel_w=fuel_w,
        electric_w=electric_w,
        fields=fields,
        state={},
    )


@dataclass(frozen=True)
class GasApplianceParameters:
    zone_id: str
    category: str = "gas_appliance"
    rated_input_w: float | None = None
    steady_efficiency: float | None = None
    afue: float | None = None
    useful_destination: str = "room"  # room | water | outside
    loss_room_fraction: float = 0.0


@dataclass(frozen=True)
class GasApplianceInputs:
    fuel_input_w: float | None = None
    burner_on: bool | None = None
    modulation: float | None = None


def step_gas_appliance(
    params: GasApplianceParameters,
    inputs: GasApplianceInputs,
    dt_h: float,
) -> DeviceResult:
    """Split fuel into useful heat and losses with explicit destinations."""
    dt = _finite(dt_h, positive=True)
    if dt is None:
        return DeviceResult(status="unavailable", missing=("positive_time_step",))
    fuel = _finite(inputs.fuel_input_w, non_negative=True)
    estimate = False
    if fuel is None:
        modulation = _finite(inputs.modulation, non_negative=True)
        rated = _finite(params.rated_input_w, positive=True)
        on = inputs.burner_on
        if modulation is not None and rated is not None:
            fuel = rated * min(1.0, modulation)
            estimate = True
        elif on and rated is not None:
            fuel = rated
            estimate = True
    missing: list[str] = []
    if fuel is None:
        missing.append("fuel_input")
        fuel = 0.0
    efficiency = _finite(params.steady_efficiency, positive=True)
    basis = "steady"
    if efficiency is None:
        afue = _finite(params.afue, positive=True)
        if afue is not None and afue <= 1.5:
            efficiency = afue
            basis = "seasonal_afue"
        else:
            missing.append("efficiency_or_afue")
            efficiency = None
    delivered = fuel * efficiency if efficiency is not None else 0.0
    loss = max(0.0, fuel - delivered)
    room_fraction = min(1.0, max(0.0, params.loss_room_fraction))
    room_w = loss * room_fraction
    if params.useful_destination == "room":
        room_w += delivered
    water_w = delivered if params.useful_destination == "water" else 0.0
    if params.useful_destination not in ("room", "water", "outside"):
        missing.append("useful_heat_destination")
    flows = (ZoneFlow(params.zone_id, room_w, "estimated" if estimate else "measured"),) if room_w else ()
    fields = {
        "gas_input_w": round(fuel, 3),
        "delivered_heat_w": round(delivered, 3),
        "room_gain_w": round(room_w, 3),
        "jacket_or_exhaust_room_w": round(loss * room_fraction, 3),
        "outside_loss_w": round(loss * (1.0 - room_fraction), 3),
        "efficiency": efficiency,
        "efficiency_basis": basis,
        "input_basis": "estimated" if estimate else "measured",
    }
    return DeviceResult(
        status="ok" if not missing else "unavailable",
        missing=_clean_missing(missing),
        warnings=("fuel_input_estimated",) if estimate else (),
        zone_flows=flows,
        water_w=water_w,
        fuel_w=fuel,
        fields=fields,
        state={},
    )


@dataclass(frozen=True)
class RefrigerationParameters:
    zone_id: str
    evaporator_zone_id: str | None = None
    cop: float | None = None
    rated_electric_w: float | None = None


@dataclass(frozen=True)
class RefrigerationInputs:
    electric_w: float | None = None
    rejected_heat_w: float | None = None
    cold_load_w: float | None = None


def step_refrigeration(
    params: RefrigerationParameters,
    inputs: RefrigerationInputs,
    dt_h: float,
) -> DeviceResult:
    """Place condenser work and evaporator extraction in their real zones."""
    dt = _finite(dt_h, positive=True)
    if dt is None:
        return DeviceResult(status="unavailable", missing=("positive_time_step",))
    electric = _finite(inputs.electric_w, non_negative=True)
    rejected = _finite(inputs.rejected_heat_w, non_negative=True)
    if electric is None and rejected is None:
        return DeviceResult(status="unavailable", missing=("refrigeration_electric_input",))
    if electric is None and rejected is not None:
        electric = 0.0
    assert electric is not None
    missing: list[str] = []
    cop = _finite(params.cop, positive=True)
    if rejected is None:
        if cop is not None:
            rejected = electric * (1.0 + cop)
        else:
            rejected = electric
            missing.append("refrigeration_cop_or_rejected_heat")
    extraction = max(0.0, rejected - electric)
    evaporator_zone = params.evaporator_zone_id or params.zone_id
    cold_load = _finite(inputs.cold_load_w, non_negative=True) or 0.0
    flows: list[ZoneFlow] = []
    if evaporator_zone == params.zone_id:
        # Heat removed from this room is returned to it. Only compressor work
        # and cold load introduced from outside are net gains.
        flows.append(ZoneFlow(params.zone_id, electric + cold_load, "estimated"))
    else:
        flows.append(ZoneFlow(params.zone_id, rejected, "estimated"))
        flows.append(ZoneFlow(evaporator_zone, -extraction, "estimated"))
        if cold_load:
            flows.append(ZoneFlow(params.zone_id, cold_load, "estimated"))
    fields = {
        "electric_input_w": round(electric, 3),
        "rejected_heat_w": round(rejected, 3),
        "evaporator_extraction_w": round(extraction, 3),
        "net_room_gain_w": round(electric + cold_load if evaporator_zone == params.zone_id else rejected + cold_load, 3),
    }
    return DeviceResult(
        status="ok" if not missing else "unavailable",
        missing=_clean_missing(missing),
        zone_flows=tuple(flows),
        electric_w=electric,
        fields=fields,
        state={},
    )
