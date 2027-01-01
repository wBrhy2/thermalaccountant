"""Runtime adapters for typed heat sources, gas appliances and refrigeration.

Home Assistant entities are read here.  The physical models in ``physics`` do
not import Home Assistant and receive only plain values and provenance.
"""

from __future__ import annotations

import time
from dataclasses import dataclass
from typing import Any

from .gas_ledger import GasLedger

from ..physics.devices import (
    DeviceResult,
    GasApplianceInputs,
    GasApplianceParameters,
    InstantaneousInputs,
    InstantaneousWaterHeaterParameters,
    RefrigerationInputs,
    RefrigerationParameters,
    StoredWaterHeaterInputs,
    StoredWaterHeaterParameters,
    TankState,
    step_gas_appliance,
    step_instantaneous_water_heater,
    step_refrigeration,
    step_stored_water_heater,
)

HEAT_SOURCE_PROVIDER_CONTRACT = 1
_ACTIVE_WATER_HEATER_STATES = frozenset(
    {"electric", "gas", "heat_pump", "high_demand", "performance", "eco", "boost", "on", "heating"}
)
_OFF_STATES = frozenset({"off", "standby", "unavailable", "unknown", "none"})


def _number(value: Any) -> float | None:
    if isinstance(value, bool):
        return None
    try:
        number = float(value)
    except (TypeError, ValueError):
        return None
    if number != number or number in (float("inf"), float("-inf")):
        return None
    return number


def _unit_scale(unit: Any, table: dict[str, float]) -> float | None:
    return table.get(str(unit or "").strip().upper())


def _temperature(value: Any, unit: Any) -> float | None:
    number = _number(value)
    if number is None:
        return None
    scale = _unit_scale(unit, {"C": 1.0, "°C": 1.0, "F": 1.0, "°F": 1.0, "K": 1.0})
    if scale is None:
        return None
    if str(unit or "").strip().upper() in ("F", "°F"):
        return (number - 32.0) * 5.0 / 9.0
    if str(unit or "").strip().upper() == "K":
        return number - 273.15
    return number


def _power(value: Any, unit: Any) -> float | None:
    number = _number(value)
    if number is None:
        return None
    scale = _unit_scale(unit, {"W": 1.0, "KW": 1000.0, "MW": 1_000_000.0})
    return number * scale if scale is not None else None


def _model_nominal(source: dict[str, Any]) -> float | None:
    parameters = source.get("parameters")
    if not isinstance(parameters, dict):
        return None
    return _number(parameters.get("rated_input_w") or parameters.get("nominal_w"))


@dataclass
class AreaHeatResult:
    area_id: str
    gain_w: float = 0.0
    sources: list[dict[str, Any]] | None = None
    missing: list[str] | None = None

    def __post_init__(self) -> None:
        self.sources = [] if self.sources is None else self.sources
        self.missing = [] if self.missing is None else self.missing


class HeatSourceManager:
    """Own model state and turn configured devices into zone heat flows."""

    def __init__(self) -> None:
        self._tank_state: dict[str, TankState] = {}
        self._meters: dict[str, tuple[float, float]] = {}
        self.dirty = False
        self.provider_error: str | None = None
        self._snapshots: dict[str, dict[str, Any]] = {}
        self._gains: dict[str, float] = {}
        self._last_fuel: dict[str, float] = {}
        self.gas = GasLedger()

    # --------------------------------------------------------------- provider

    def _provider(self, hass: Any) -> Any | None:
        data = hass.data.get("energyaccountant") if hasattr(hass, "data") else None
        provider = None
        if isinstance(data, dict):
            provider = data.get("heat_source_provider")
            if provider is None and isinstance(data.get("providers"), dict):
                provider = data["providers"].get("heat_sources")
        elif data is not None:
            provider = getattr(data, "heat_source_provider", None)
        if provider is None:
            return None
        version = getattr(provider, "contract_version", None)
        if version != HEAT_SOURCE_PROVIDER_CONTRACT:
            self.provider_error = f"unsupported_provider_contract:{version}"
            return None
        self.provider_error = None
        return provider

    def _provider_sources(self, hass: Any) -> list[dict[str, Any]]:
        provider = self._provider(hass)
        if provider is None:
            return []
        getter = getattr(provider, "get_heat_sources", None)
        if not callable(getter):
            self.provider_error = "provider_missing_get_heat_sources"
            return []
        try:
            raw = getter()
        except Exception:  # noqa: BLE001 - a peer provider must not break thermal control
            self.provider_error = "provider_read_failed"
            return []
        if not isinstance(raw, list):
            self.provider_error = "provider_payload_not_list"
            return []
        return [dict(item) for item in raw if isinstance(item, dict) and item.get("source_id")]

    # ------------------------------------------------------------- entity I/O

    @staticmethod
    def _state(hass: Any, entity_id: str | None) -> Any | None:
        if not entity_id:
            return None
        state = hass.states.get(entity_id)
        if state is None or str(state.state) in ("unavailable", "unknown"):
            return None
        return state

    def _temperature_entity(self, hass: Any, entity_id: str | None) -> float | None:
        state = self._state(hass, entity_id)
        if state is None:
            return None
        attrs = state.attributes or {}
        value = state.state
        if str(state.entity_id).split(".", 1)[0] in ("water_heater", "climate"):
            value = attrs.get("current_temperature")
        return _temperature(value, attrs.get("unit_of_measurement") or "°C")

    def _setpoint_entity(self, hass: Any, entity_id: str | None) -> float | None:
        state = self._state(hass, entity_id)
        if state is None:
            return None
        attrs = state.attributes or {}
        value = attrs.get("temperature") if str(state.entity_id).split(".", 1)[0] in ("climate", "water_heater") else state.state
        return _temperature(value, attrs.get("unit_of_measurement") or "°C")

    def _power_entity(self, hass: Any, entity_id: str | None, key: str, now: float) -> float | None:
        state = self._state(hass, entity_id)
        if state is None:
            return None
        attrs = state.attributes or {}
        unit = str(attrs.get("unit_of_measurement") or "").strip().upper()
        if unit in ("KWH", "WH", "MWH"):
            value = _number(state.state)
            if value is None:
                return None
            factor = {"WH": 1000.0, "KWH": 1_000_000.0, "MWH": 1_000_000_000.0}[unit]
            energy_wh = value * factor / 1000.0
            previous = self._meters.get(key)
            self._meters[key] = (energy_wh, now)
            if previous is None or now <= previous[1] or energy_wh < previous[0]:
                return None
            return (energy_wh - previous[0]) * 3600.0 / (now - previous[1])
        return _power(state.state, unit or "W")

    def _flow_entity(self, hass: Any, entity_id: str | None) -> float | None:
        state = self._state(hass, entity_id)
        if state is None:
            return None
        attrs = state.attributes or {}
        unit = str(attrs.get("unit_of_measurement") or "").strip().upper()
        value = _number(state.state)
        if value is None:
            return None
        if unit in ("M3/H", "M³/H"):
            return value
        if unit in ("L/MIN", "L/MIN."):
            return value
        if unit in ("L/H",):
            return value / 60.0
        return value

    def _binary_entity(self, hass: Any, entity_id: str | None) -> bool | None:
        state = self._state(hass, entity_id)
        if state is None:
            return None
        state_value = str(state.state).strip().lower()
        if state_value in _OFF_STATES:
            return False
        domain = str(state.entity_id).split(".", 1)[0]
        if domain == "water_heater":
            return state_value in _ACTIVE_WATER_HEATER_STATES
        if domain == "climate":
            action = str((state.attributes or {}).get("hvac_action") or "").lower()
            return action == "heating" or state_value in ("heat", "heat_cool", "auto")
        return True

    def _modulation_entity(self, hass: Any, entity_id: str | None) -> float | None:
        value = self._number_entity(hass, entity_id)
        if value is None:
            return None
        if value > 1.0:
            value /= 100.0
        return max(0.0, min(1.0, value))

    def _number_entity(self, hass: Any, entity_id: str | None) -> float | None:
        state = self._state(hass, entity_id)
        return _number(state.state) if state is not None else None

    # --------------------------------------------------------------- settings

    @staticmethod
    def _parameters(source: dict[str, Any]) -> dict[str, Any]:
        value = source.get("parameters")
        return dict(value) if isinstance(value, dict) else {}

    def _readings(
        self,
        hass: Any,
        source: dict[str, Any],
        now: float,
        room_temp: float | None,
    ) -> tuple[dict[str, Any], set[str]]:
        entities = source.get("entities") if isinstance(source.get("entities"), dict) else {}
        readings = source.get("readings") if isinstance(source.get("readings"), dict) else {}
        out: dict[str, Any] = {key: value for key, value in readings.items()}
        measured: set[str] = set()
        roles = {
            "tank_temp_c": self._temperature_entity,
            "setpoint_c": self._setpoint_entity,
            "ambient_c": self._temperature_entity,
            "cold_temp_c": self._temperature_entity,
            "draw_power_w": lambda h, e: self._power_entity(h, e, f"{source['source_id']}:draw", now),
        }
        for role, reader in roles.items():
            value = reader(hass, entities.get(role))
            if value is not None:
                out[role] = value
                measured.add(role)
        for role, key in (
            ("input_power_w", "input"),
            ("fuel_power_w", "fuel"),
            ("electric_power_w", "electric"),
            ("rejected_heat_w", "rejected"),
            ("cold_load_w", "cold_load"),
        ):
            value = self._power_entity(hass, entities.get(role), f"{source['source_id']}:{key}", now)
            if value is not None:
                out[role] = value
                measured.add(role)
        flow = self._flow_entity(hass, entities.get("draw_flow_l_min"))
        if flow is not None:
            out["draw_flow_l_min"] = flow
            measured.add("draw_flow_l_min")
        gas_flow = self._flow_entity(hass, entities.get("gas_flow_m3_h"))
        if gas_flow is not None:
            calorific = _number(self._parameters(source).get("calorific_kwh_per_m3"))
            if calorific is not None and calorific > 0:
                out["input_power_w"] = gas_flow * calorific * 1000.0
                measured.add("input_power_w")
            else:
                out.setdefault("missing", []).append("gas_calorific_value")
        for role in ("heating_on", "burner_on"):
            value = self._binary_entity(hass, entities.get(role))
            if value is not None:
                out[role] = value
                measured.add(role)
        modulation = self._modulation_entity(hass, entities.get("modulation"))
        if modulation is not None:
            out["modulation"] = modulation
            measured.add("modulation")
        if "ambient_c" not in out and room_temp is not None:
            out["ambient_c"] = room_temp
        return out, measured

    # ------------------------------------------------------------------- read

    def read_area(
        self,
        area_id: str,
        room_temp: float | None,
        settings: dict[str, Any],
        hass: Any,
        now: float | None = None,
    ) -> AreaHeatResult:
        now = now if now is not None else time.time()
        result = AreaHeatResult(area_id=area_id)
        local = [dict(item) for item in settings.get("heat_source_devices") or [] if isinstance(item, dict)]
        by_id = {str(item.get("source_id") or item.get("id") or ""): item for item in local if item.get("source_id") or item.get("id")}
        for remote in self._provider_sources(hass):
            source_id = str(remote["source_id"])
            if source_id in by_id:
                # Local description wins. Provider readings can still supply
                # live energy information that is absent locally.
                target = by_id[source_id]
                merged_readings = dict(remote.get("readings") or {})
                merged_readings.update(target.get("readings") or {})
                target["readings"] = merged_readings
            else:
                by_id[source_id] = remote
        for source_id, source in by_id.items():
            area = str(source.get("area_id") or "")
            if area != area_id or source.get("enabled", True) is False:
                continue
            if not source_id:
                continue
            source["source_id"] = source_id
            snapshot, gain = self._read_one(source, room_temp, hass, now)
            result.sources.append(snapshot)
            if snapshot["status"] == "unavailable":
                result.missing.append(f"{source_id}:{','.join(snapshot.get('missing') or [])}")
            result.gain_w += gain
            snapshot["zone_gain_w"] = round(gain, 3)
            nominal = _number(source.get("nominal_w")) or _model_nominal(source) or 1000.0
            snapshot["nominal_w"] = max(1.0, nominal)
            fuel_w = float(snapshot.get("fuel_w") or 0.0)
            previous = self._last_fuel.get(source_id)
            self._last_fuel[source_id] = now
            if fuel_w > 0 and previous is not None and now > previous:
                gas_source_id = str(source.get("gas_source_id") or source_id)
                rate, currency = self._gas_rate(gas_source_id, source, settings, hass)
                self.gas.record(
                    gas_source_id,
                    fuel_w,
                    now - previous,
                    rate_per_kwh=rate,
                    currency=currency,
                    now=now,
                    basis="estimated" if snapshot.get("fields", {}).get("input_basis") == "estimated" else "measured",
                )
            self._snapshots[source_id] = snapshot
        self._gains[area_id] = result.gain_w
        return result

    def _read_one(
        self,
        source: dict[str, Any],
        room_temp: float | None,
        hass: Any,
        now: float,
    ) -> tuple[dict[str, Any], float]:
        source_id = str(source["source_id"])
        model = str(source.get("model") or "")
        params_raw = self._parameters(source)
        readings, measured = self._readings(hass, source, now, room_temp)
        missing_from_io = list(readings.pop("missing", []) or [])
        model_result: DeviceResult
        if model == "stored_water_heater":
            tank = self._tank_state.setdefault(source_id, TankState())
            params = StoredWaterHeaterParameters(
                zone_id=str(source.get("area_id") or ""),
                plant=str(params_raw.get("plant") or "resistance"),
                volume_l=_number(params_raw.get("volume_l")),
                ua_w_k=_number(params_raw.get("ua_w_k")),
                insulation_r_m2k_w=_number(params_raw.get("insulation_r_m2k_w")),
                cylinder_height_m=_number(params_raw.get("cylinder_height_m")),
                cylinder_diameter_m=_number(params_raw.get("cylinder_diameter_m")),
                rated_input_w=_number(params_raw.get("rated_input_w")),
                steady_efficiency=_number(params_raw.get("steady_efficiency")),
                afue=_number(params_raw.get("afue")),
                cop=_number(params_raw.get("cop")),
                evaporator_zone=source.get("evaporator_zone_id") or source.get("evaporator_zone"),
                jacket_loss_room_fraction=float(params_raw.get("jacket_loss_room_fraction") or 0.0),
                initial_temp_c=_number(params_raw.get("initial_temp_c")),
            )
            model_result = step_stored_water_heater(
                params,
                tank,
                StoredWaterHeaterInputs(
                    tank_temp_c=_number(readings.get("tank_temp_c")),
                    setpoint_c=_number(readings.get("setpoint_c")),
                    ambient_c=_number(readings.get("ambient_c")),
                    heating_on=readings.get("heating_on"),
                    measured_input_w=_number(readings.get("input_power_w")),
                    draw_flow_l_min=_number(readings.get("draw_flow_l_min")),
                    cold_temp_c=_number(readings.get("cold_temp_c")),
                    draw_power_w=_number(readings.get("draw_power_w")),
                ),
                dt_h=float(source.get("step_hours") or 5.0 / 60.0),
            )
            if model_result.state:
                self._tank_state[source_id] = TankState(
                    temperature_c=model_result.state.get("temperature_c"),
                    heating=bool(model_result.state.get("heating")),
                    last_update=now,
                )
                self.dirty = True
            if "tank_temp_c" in measured:
                model_result.fields["temperature_source"] = source.get("entities", {}).get("tank_temp_c")
            elif "tank_temp_c" in (source.get("readings") or {}):
                model_result.fields["temperature_source"] = "provider"
            else:
                model_result.fields["temperature_source"] = "model"
        elif model == "instantaneous_water_heater":
            params = InstantaneousWaterHeaterParameters(
                zone_id=str(source.get("area_id") or ""),
                plant=str(params_raw.get("plant") or "resistance"),
                rated_input_w=_number(params_raw.get("rated_input_w")),
                steady_efficiency=_number(params_raw.get("steady_efficiency")),
                afue=_number(params_raw.get("afue")),
                cop=_number(params_raw.get("cop")),
                jacket_loss_room_fraction=float(params_raw.get("jacket_loss_room_fraction") or 0.0),
            )
            model_result = step_instantaneous_water_heater(
                params,
                InstantaneousInputs(
                    flow_l_min=_number(readings.get("draw_flow_l_min")),
                    cold_temp_c=_number(readings.get("cold_temp_c")),
                    heating_on=readings.get("heating_on"),
                    measured_input_w=_number(readings.get("input_power_w")),
                ),
                dt_h=float(source.get("step_hours") or 5.0 / 60.0),
            )
        elif model == "gas_appliance":
            params = GasApplianceParameters(
                zone_id=str(source.get("area_id") or ""),
                category=str(source.get("category") or "gas_appliance"),
                rated_input_w=_number(params_raw.get("rated_input_w")),
                steady_efficiency=_number(params_raw.get("steady_efficiency")),
                afue=_number(params_raw.get("afue")),
                useful_destination=str(params_raw.get("useful_destination") or "room"),
                loss_room_fraction=float(params_raw.get("loss_room_fraction") or 0.0),
            )
            model_result = step_gas_appliance(
                params,
                GasApplianceInputs(
                    fuel_input_w=_number(readings.get("fuel_power_w") or readings.get("input_power_w")),
                    burner_on=readings.get("burner_on"),
                    modulation=_number(readings.get("modulation")),
                ),
                dt_h=float(source.get("step_hours") or 5.0 / 60.0),
            )
        elif model == "refrigeration":
            params = RefrigerationParameters(
                zone_id=str(source.get("area_id") or ""),
                evaporator_zone_id=source.get("evaporator_zone_id"),
                cop=_number(params_raw.get("cop")),
                rated_electric_w=_number(params_raw.get("rated_electric_w")),
            )
            model_result = step_refrigeration(
                params,
                RefrigerationInputs(
                    electric_w=_number(readings.get("electric_power_w")),
                    rejected_heat_w=_number(readings.get("rejected_heat_w")),
                    cold_load_w=_number(readings.get("cold_load_w")),
                ),
                dt_h=float(source.get("step_hours") or 5.0 / 60.0),
            )
        else:
            model_result = DeviceResult(status="unavailable", missing=("unknown_heat_source_model",))
        if missing_from_io:
            model_result.missing = tuple(dict.fromkeys((*model_result.missing, *missing_from_io)))
            model_result.status = "unavailable" if model_result.status == "ok" else model_result.status
        snapshot = model_result.as_dict()
        snapshot.update(
            {
                "source_id": source_id,
                "name": source.get("name") or source_id,
                "category": source.get("category") or model,
                "model": model,
                "area_id": source.get("area_id"),
            }
        )
        area_id = str(source.get("area_id") or "")
        return snapshot, sum(flow.watts for flow in model_result.zone_flows if flow.zone_id == area_id)

    @staticmethod
    def _gas_rate(
        gas_source_id: str,
        source: dict[str, Any],
        settings: dict[str, Any],
        hass: Any,
    ) -> tuple[float | None, str]:
        currency = str(getattr(getattr(hass, "config", None), "currency", None) or settings.get("currency") or "")
        rate = _number(source.get("price_per_kwh"))
        for entry in settings.get("gas_sources") or []:
            if isinstance(entry, dict) and str(entry.get("id") or "") == gas_source_id:
                configured = _number(entry.get("price_per_kwh"))
                if configured is not None:
                    rate = configured
                extra_id = str(entry.get("extra_tier_id") or "")
                if extra_id:
                    for tier in settings.get("tou_extra_tiers") or []:
                        if isinstance(tier, dict) and str(tier.get("id") or "") == extra_id:
                            tier_cost = _number(tier.get("cost"))
                            if tier_cost is not None:
                                rate = tier_cost
                break
        return rate, currency

    # ------------------------------------------------------------ persistence

    def to_dict(self) -> dict[str, Any]:
        return {
            "tanks": {
                key: {"temperature_c": state.temperature_c, "heating": state.heating, "last_update": state.last_update}
                for key, state in self._tank_state.items()
            },
            "meters": {key: list(value) for key, value in self._meters.items()},
            "gas": self.gas.to_dict(),
        }

    def load_state(self, raw: Any) -> None:
        if not isinstance(raw, dict):
            return
        for key, value in dict(raw.get("tanks") or {}).items():
            if isinstance(value, dict):
                self._tank_state[str(key)] = TankState(
                    temperature_c=_number(value.get("temperature_c")),
                    heating=bool(value.get("heating")),
                    last_update=_number(value.get("last_update")),
                )
        for key, value in dict(raw.get("meters") or {}).items():
            if isinstance(value, list) and len(value) == 2:
                energy, stamp = _number(value[0]), _number(value[1])
                if energy is not None and stamp is not None:
                    self._meters[str(key)] = (energy, stamp)
        self._last_fuel = {}
        self.gas.load(raw.get("gas"))

    def snapshot(self) -> dict[str, Any]:
        return {
            "devices": [dict(item) for item in sorted(self._snapshots.values(), key=lambda row: row["source_id"])],
            "provider_error": self.provider_error,
            "gas": self.gas.snapshot(),
        }
