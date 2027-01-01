"""Weather forecast manager for ThermalAccountant."""

from __future__ import annotations

import logging
import math
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.util.unit_conversion import DistanceConverter, SpeedConverter

from ..utils.sensor_utils import read_sensor_value
from ..utils.temp_utils import celsius_to_ha_temp, ha_temp_to_celsius, ha_temp_unit_str

_LOGGER = logging.getLogger(__name__)

# Split sources for "My weather forecast doesn't include everything":
# forecast entry key -> global setting naming the entity that supplies it.
# The entity is either a weather.* entity (its hourly forecast carries the
# field) or a plain sensor (its current reading holds for the coming hours).
SPLIT_FORECAST_FIELDS = {
    "temperature": "forecast_temp_entity",
    "cloud_coverage": "forecast_cloud_entity",
    "wind_speed": "forecast_wind_entity",
    "humidity": "forecast_humidity_entity",
    "precipitation": "forecast_precipitation_entity",
}

# Weather condition -> precipitation phase used by the thermal model.
_CONDITION_PHASE = {
    "snowy": "snow",
    "snowy-rainy": "mixed",
    "rainy": "rain",
    "pouring": "rain",
    "lightning-rainy": "rain",
    "hail": "mixed",
}

_SPEED_UNITS = {
    "km/h",
    "m/s",
    "mph",
    "ft/s",
    "kn",
    "knots",
    "in/s",
    "mm/s",
    "m/min",
}
_LENGTH_UNITS = {"mm", "in", "cm", "m", "ft", "yd", "mi", "km"}


def _attrs(state: Any) -> dict:
    attrs = getattr(state, "attributes", None)
    return attrs if isinstance(attrs, dict) else {}


def _as_float(value: Any) -> float | None:
    if isinstance(value, bool) or value is None:
        return None
    if isinstance(value, (int, float)):
        v = float(value)
    else:
        try:
            v = float(value)
        except (TypeError, ValueError):
            return None
    return v if math.isfinite(v) else None


def _convert_speed_to_kmh(hass: HomeAssistant, entity_state: Any, value: float) -> float:
    """Weather/sensor wind speed is returned in its configured unit; model uses km/h."""
    attrs = _attrs(entity_state)
    unit = attrs.get("wind_speed_unit") or attrs.get("unit_of_measurement")
    if not isinstance(unit, str) or unit not in _SPEED_UNITS:
        cfg_unit = getattr(getattr(getattr(hass, "config", None), "units", None), "wind_speed_unit", None)
        unit = cfg_unit if isinstance(cfg_unit, str) and cfg_unit in _SPEED_UNITS else "km/h"
    if unit == "km/h":
        return value
    try:
        return float(SpeedConverter.convert(value, unit, "km/h"))
    except (TypeError, ValueError):
        return value


def _convert_precip_to_mm(hass: HomeAssistant, entity_state: Any, value: float) -> float:
    """Weather/sensor precipitation is returned in its configured unit; model uses mm."""
    attrs = _attrs(entity_state)
    unit = attrs.get("precipitation_unit") or attrs.get("unit_of_measurement")
    if not isinstance(unit, str) or unit not in _LENGTH_UNITS:
        cfg_unit = getattr(getattr(getattr(hass, "config", None), "units", None), "precipitation_unit", None)
        unit = cfg_unit if isinstance(cfg_unit, str) and cfg_unit in _LENGTH_UNITS else "mm"
    if unit == "mm":
        return value
    try:
        return float(DistanceConverter.convert(value, unit, "mm"))
    except (TypeError, ValueError):
        return value


def _precip_type(condition: Any, precip_mm: float | None, temp_c: float | None) -> str | None:
    if isinstance(condition, str):
        phase = _CONDITION_PHASE.get(condition.strip().lower())
        if phase:
            return phase
    if precip_mm is not None:
        if precip_mm <= 0.0:
            return "none"
        if temp_c is not None:
            return "snow" if temp_c <= 0.0 else "rain"
        return None
    return None


class WeatherManager:
    """Manages weather forecast retrieval and conversion."""

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        self._outdoor_forecast: list[dict] = []

    @property
    def forecast(self) -> list[dict]:
        """Return the current outdoor forecast."""
        return self._outdoor_forecast

    async def async_read_forecast(self, settings: dict) -> list[dict]:
        """Read weather forecast from configured weather entity.

        With ``weather_split_enabled``, each field first checks its own
        source (temperature, cloud coverage, wind); whatever it delivers
        overrides the main ``weather_entity`` field by field. Sources that
        are unset or carry nothing fall back to the main forecast, and the
        downstream fallback logic stays untouched.
        """
        base = await self._fetch_weather_forecast(settings.get("weather_entity", ""))
        if not settings.get("weather_split_enabled"):
            self._outdoor_forecast = base
            return base
        merged = list(base)
        for field, setting in SPLIT_FORECAST_FIELDS.items():
            entity_id = settings.get(setting, "")
            if not entity_id:
                continue
            series = await self._read_field_series(entity_id, field)
            if series is None:
                continue
            merged = self._overlay(merged, series, field)
        self._outdoor_forecast = merged
        return merged

    async def _fetch_weather_forecast(self, weather_entity: str) -> list[dict]:
        """Hourly forecast entries of a weather entity, temperatures in Celsius.

        Returns an empty list when the entity is not configured or not
        available, and on total retrieval failure.
        """
        if not weather_entity:
            return []

        # Calling get_forecasts on a missing/unavailable entity makes HA core
        # log a warning (e.g. during startup before the weather integration
        # has loaded, see #326) — skip until the entity is available.
        entity_state = self.hass.states.get(weather_entity)
        if entity_state is None or entity_state.state in ("unavailable", "unknown"):
            _LOGGER.debug(
                "Weather entity %s not available, skipping forecast read",
                weather_entity,
            )
            return []

        # Modern approach: use weather.get_forecasts service (HA 2024.6+)
        try:
            response = await self.hass.services.async_call(
                "weather",
                "get_forecasts",
                {"entity_id": weather_entity, "type": "hourly"},
                blocking=True,
                return_response=True,
            )
            entity_data = response.get(weather_entity, {}) if isinstance(response, dict) else {}  # type: ignore[union-attr]
            forecasts = entity_data.get("forecast", []) if isinstance(entity_data, dict) else []
            if isinstance(forecasts, list) and forecasts:
                return self._normalize_forecasts(forecasts, entity_state)  # type: ignore[arg-type]
        except Exception:  # noqa: BLE001
            _LOGGER.debug(
                "weather.get_forecasts service call failed for %s, falling back to state attributes",
                weather_entity,
            )

        # Fallback: read deprecated state attribute (older HA versions)
        state = self.hass.states.get(weather_entity)
        if state is None:
            return []
        forecast = _attrs(state).get("forecast")
        if isinstance(forecast, list):
            return self._normalize_forecasts(forecast, state)
        return []

    async def _read_field_series(self, entity_id: str, field: str) -> list[dict] | float | None:
        """Split-source values for one forecast field.

        A weather entity yields its forecast entries (aligned by their
        ``datetime`` downstream); any other entity yields a single scalar
        that holds flat across the horizon. ``None`` when the source
        carries nothing usable this cycle, which keeps the main forecast.
        """
        if entity_id.startswith("weather."):
            series = await self._fetch_weather_forecast(entity_id)
            return series or None
        return self._read_scalar_field(entity_id, field)

    def _read_scalar_field(self, entity_id: str, field: str, *, quiet: bool = False) -> float | None:
        """Read a non-weather split source's scalar value in model units."""
        raw = read_sensor_value(
            self.hass,
            entity_id,
            "global",
            field.replace("_", " "),
            log_errors=not quiet,
        )
        if raw is None:
            return None
        if field == "temperature":
            converted = ha_temp_to_celsius(self.hass, raw, entity_id=entity_id)
            return converted if converted is not None else None
        if field == "precipitation":
            state = self.hass.states.get(entity_id)
            return _convert_precip_to_mm(self.hass, state, raw)
        if field == "humidity":
            return max(0.0, min(100.0, raw))
        if field == "wind_speed":
            state = self.hass.states.get(entity_id)
            return _convert_speed_to_kmh(self.hass, state, raw)
        return raw

    async def async_check_split_sources(self, sources: dict[str, str]) -> dict[str, dict]:
        """Report whether each split source yields a usable value for its field.

        ``sources`` maps a forecast field (keys of ``SPLIT_FORECAST_FIELDS``) to
        the selected entity. Each field comes back as ``{"available": True,
        "value": <display value>, "unit": "<display unit>"}`` when the entity
        has a value for that field, else ``{"available": False}``. Used by the
        settings panel to flag split sources that return nothing for their
        forecast type, and to show the current or upcoming value in normal use.
        """
        results: dict[str, dict] = {}
        weather_cache: dict[str, list[dict]] = {}
        for field, entity_id in sources.items():
            if field not in SPLIT_FORECAST_FIELDS or not entity_id:
                results[field] = {"available": False}
                continue
            value: float | None = None
            if entity_id.startswith("weather."):
                if entity_id not in weather_cache:
                    weather_cache[entity_id] = await self._fetch_weather_forecast(entity_id)
                for entry in weather_cache[entity_id]:
                    candidate = _as_float(entry.get(field))
                    if candidate is not None:
                        value = candidate
                        break
            else:
                value = self._read_scalar_field(entity_id, field, quiet=True)
            if value is None or not math.isfinite(value):
                results[field] = {"available": False}
                continue
            display, unit = self._display_split_value(field, value)
            results[field] = {"available": True, "value": display, "unit": unit}
        return results

    def _display_split_value(self, field: str, value: float) -> tuple[float, str]:
        """Canonical model value -> settings display value and unit."""
        units = getattr(getattr(self.hass, "config", None), "units", None)
        if field == "temperature":
            return round(float(celsius_to_ha_temp(self.hass, value)), 1), ha_temp_unit_str(self.hass)
        if field in ("humidity", "cloud_coverage"):
            return round(value, 1), "%"
        if field == "wind_speed":
            unit = getattr(units, "wind_speed_unit", None)
            if not isinstance(unit, str) or unit not in _SPEED_UNITS:
                unit = "km/h"
            if unit != "km/h":
                try:
                    value = float(SpeedConverter.convert(value, "km/h", unit))
                except (TypeError, ValueError):
                    unit = "km/h"
            return round(value, 1), unit
        if field == "precipitation":
            unit = getattr(units, "precipitation_unit", None)
            if not isinstance(unit, str) or unit not in _LENGTH_UNITS:
                unit = "mm"
            if unit != "mm":
                try:
                    value = float(DistanceConverter.convert(value, "mm", unit))
                except (TypeError, ValueError):
                    unit = "mm"
            return round(value, 2), f"{unit}/h"
        return round(value, 1), ""

    @staticmethod
    def _overlay(merged: list[dict], series: list[dict] | float, field: str) -> list[dict]:
        """Apply one split source's values onto the merged forecast list."""
        out = [dict(f) for f in merged]
        if isinstance(series, (int, float)):
            value = float(series)
            if not out:
                # No main forecast: a single flat entry, which consumers
                # expand and pad across the horizon.
                return [{field: value}]
            for entry in out:
                entry[field] = value
            return out
        if not series:
            return out
        if not out:
            # Main forecast unavailable: the split source carries the horizon.
            return [dict(f) for f in series]
        base_by_dt = {f.get("datetime"): f for f in out if f.get("datetime") is not None}
        aligns = bool(base_by_dt) and any(f.get("datetime") is not None for f in series)
        for i, entry in enumerate(series):
            entry_value = entry.get(field)
            if entry_value is None:
                continue
            if aligns:
                target = base_by_dt.get(entry.get("datetime"))
            elif i < len(out):
                target = out[i]
            else:
                continue
            if target is not None:
                target[field] = entry_value
                if field == "precipitation" and entry.get("precipitation_type") is not None:
                    target["precipitation_type"] = entry["precipitation_type"]
        return out

    def resolve_current_cloud(self, settings: dict) -> float | None:
        """Current cloud coverage: split sensor → weather entity → None."""
        if settings.get("weather_split_enabled"):
            value = read_sensor_value(self.hass, settings.get("current_cloud_sensor"), "global", "cloud coverage")
            if value is not None:
                return value
        return self._current_weather_attribute(settings, "cloud_coverage")

    def resolve_current_wind(self, settings: dict) -> float | None:
        """Current wind speed [km/h]: split sensor → weather entity → None."""
        if settings.get("weather_split_enabled"):
            sensor_id = settings.get("current_wind_sensor")
            value = read_sensor_value(self.hass, sensor_id, "global", "wind speed")
            if value is not None:
                return _convert_speed_to_kmh(self.hass, self.hass.states.get(sensor_id), value)
        weather_entity = settings.get("weather_entity")
        if not weather_entity:
            return None
        state = self.hass.states.get(weather_entity)
        if state is None:
            return None
        value = _as_float(_attrs(state).get("wind_speed"))
        if value is None:
            return None
        return _convert_speed_to_kmh(self.hass, state, value)

    def resolve_current_humidity(self, settings: dict) -> float | None:
        """Current outdoor relative humidity [%]: configured sensor → weather attribute → None."""
        value = read_sensor_value(self.hass, settings.get("outdoor_humidity_sensor"), "global", "outdoor humidity")
        if value is not None:
            return max(0.0, min(100.0, value))
        return self._current_weather_attribute(settings, "humidity")

    def resolve_current_precipitation(self, settings: dict) -> tuple[float | None, str | None]:
        """Current precipitation (mm/h, phase): weather attribute or first forecast hour."""
        weather_entity = settings.get("weather_entity")
        if weather_entity:
            state = self.hass.states.get(weather_entity)
            if state is not None:
                attrs = _attrs(state)
                raw = _as_float(attrs.get("precipitation"))
                if raw is not None:
                    mm_val = _convert_precip_to_mm(self.hass, state, raw)
                    cond = attrs.get("condition", getattr(state, "state", None))
                    temp = _as_float(attrs.get("temperature"))
                    return mm_val, _precip_type(cond, mm_val, temp)
        if self._outdoor_forecast:
            first = self._outdoor_forecast[0]
            mm = _as_float(first.get("precipitation"))
            ptype = first.get("precipitation_type")
            return mm, ptype if isinstance(ptype, str) else None
        return None, None

    def _current_weather_attribute(self, settings: dict, key: str) -> float | None:
        weather_entity = settings.get("weather_entity")
        if not weather_entity:
            return None
        state = self.hass.states.get(weather_entity)
        if state is None:
            return None
        value = _attrs(state).get(key)
        if isinstance(value, (int, float)) and not isinstance(value, bool):
            return float(value)
        return None

    def _normalize_forecasts(self, forecasts: list[dict], entity_state: Any) -> list[dict]:
        """Canonical forecast fields for every consumer.

        Temperatures are Celsius, humidity and probability are percent, wind
        speed is km/h and precipitation is mm, independent of the weather
        entity's native or configured display units. A derived
        ``precipitation_type`` (rain / snow / mixed / none) travels with the
        amount, since melting snow and cold rain mean opposite things to the
        envelope.
        """
        result: list[dict] = []
        for f in forecasts:
            if not isinstance(f, dict):
                continue
            entry = dict(f)
            temp_c: float | None = None
            if "temperature" in entry:
                raw = _as_float(entry.get("temperature"))
                if raw is not None:
                    temp_c = ha_temp_to_celsius(self.hass, raw)
                    entry["temperature"] = temp_c
            if "humidity" in entry:
                h = _as_float(entry.get("humidity"))
                if h is not None:
                    entry["humidity"] = max(0.0, min(100.0, h))
            if "wind_speed" in entry:
                v = _as_float(entry.get("wind_speed"))
                if v is not None:
                    entry["wind_speed"] = _convert_speed_to_kmh(self.hass, entity_state, v)
            if "precipitation" in entry:
                p = _as_float(entry.get("precipitation"))
                if p is not None:
                    entry["precipitation"] = _convert_precip_to_mm(self.hass, entity_state, p)
            if "precipitation_probability" in entry:
                prob = _as_float(entry.get("precipitation_probability"))
                if prob is not None:
                    entry["precipitation_probability"] = max(0.0, min(100.0, prob))
            cond = entry.get("condition")
            pval = _as_float(entry.get("precipitation"))
            if cond is not None or pval is not None:
                ptype = _precip_type(cond, pval, temp_c)
                if ptype is not None:
                    entry["precipitation_type"] = ptype
            result.append(entry)
        return result

    def _convert_forecast_temps(self, forecasts: list[dict]) -> list[dict]:
        """Backward-compatible alias: normalize forecast temperatures to Celsius."""
        return self._normalize_forecasts(forecasts, None)

    @staticmethod
    def extract_series(forecast: list[dict], key: str) -> list[float | None] | None:
        """Extract one numeric forecast field, None where missing or absent entirely."""
        if not forecast:
            return None
        series: list[float | None] = []
        for entry in forecast:
            value = _as_float(entry.get(key))
            series.append(value)
        return series if any(v is not None for v in series) else None

    @staticmethod
    def extract_cloud_series(forecast: list[dict]) -> list[float | None] | None:
        """Extract cloud_coverage values from forecast entries.

        Returns None if no cloud data is available (clear-sky fallback).
        """
        return WeatherManager.extract_series(forecast, "cloud_coverage")

    @staticmethod
    def extract_humidity_series(forecast: list[dict]) -> list[float | None] | None:
        """Extract outdoor relative humidity [%] per forecast hour."""
        return WeatherManager.extract_series(forecast, "humidity")

    @staticmethod
    def extract_wind_series(forecast: list[dict]) -> list[float | None] | None:
        """Extract wind speed [km/h] per forecast hour."""
        return WeatherManager.extract_series(forecast, "wind_speed")

    @staticmethod
    def extract_precipitation_series(forecast: list[dict]) -> list[float | None] | None:
        """Extract precipitation amount [mm/h] per forecast hour."""
        return WeatherManager.extract_series(forecast, "precipitation")

    @staticmethod
    def extract_precipitation_type_series(forecast: list[dict]) -> list[str | None] | None:
        """Extract precipitation phase (rain / snow / mixed / none) per forecast hour."""
        if not forecast:
            return None
        series: list[str | None] = []
        for entry in forecast:
            ptype = entry.get("precipitation_type")
            series.append(ptype if isinstance(ptype, str) else None)
        return series if any(v is not None for v in series) else None
