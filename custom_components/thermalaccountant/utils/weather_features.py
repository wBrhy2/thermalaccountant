"""Weather regressors for the thermal model's forecast channels.

Pure functions (no Home Assistant imports): the same definitions serve the
EKF (current weather during training), the RHC horizon (forecast series) and
the unit tests. Every channel is an additive drive in degC/h of the C=1 model,
linear in its learned coefficient. Missing inputs return a zero regressor and
mark the channel unexcited, so a channel with no data simply stays dark.
"""

from __future__ import annotations

import math
from typing import Any

from ..const import (
    WEATHER_CHANNELS,
    WEATHER_DT_EXCITATION_K,
    WEATHER_HUMIDITY_EXCITATION_GKG,
    WEATHER_PRECIP_EXCITATION,
    WEATHER_PRECIP_NORM_MAX,
    WEATHER_RAIN_TEMP_REF_C,
    WEATHER_RAIN_TEMP_SCALE_C,
    WEATHER_REF_PRECIP_MM,
    WEATHER_REF_WIND_KMH,
    WEATHER_SNOW_MELT_SCALE_C,
    WEATHER_SNOW_MELT_START_C,
    WEATHER_WIND_EXCITATION,
    WEATHER_WIND_NORM_MAX,
)

# Magnus formula constants (matches mold_utils)
_MAGNUS_A = 17.271
_MAGNUS_B = 237.7  # degC
_SEA_LEVEL_PRESSURE_HPA = 1013.25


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


def saturation_vapor_pressure_hpa(temp_c: float) -> float:
    """Saturation vapor pressure over water [hPa]."""
    return 6.112 * math.exp((_MAGNUS_A * temp_c) / (_MAGNUS_B + temp_c))


def absolute_humidity_gkg(temp_c: float, rh_pct: float) -> float:
    """Humidity ratio [g water / kg dry air] from dry-bulb T and relative humidity."""
    rh = max(0.0, min(100.0, float(rh_pct)))
    e = (rh / 100.0) * saturation_vapor_pressure_hpa(temp_c)
    e = min(e, _SEA_LEVEL_PRESSURE_HPA * 0.95)
    w = 0.622 * e / (_SEA_LEVEL_PRESSURE_HPA - e)
    return 1000.0 * w


def _phase_amounts(precip_mm: float | None, precip_type: str | None, t_out: float) -> tuple[float, float]:
    """Rain and snow amounts [mm] for the entry's phase.

    Mixed precipitation splits evenly: freezing rain and sleet are both a
    rain-cooling and an ice/melt process. An unknown phase with an amount
    falls back to the outdoor temperature (snow at or below 0 C).
    """
    if precip_mm is None or precip_mm <= 0.0:
        return 0.0, 0.0
    phase = (precip_type or "").strip().lower()
    if phase in ("rain", "rainy", "pouring", "lightning-rainy"):
        return precip_mm, 0.0
    if phase in ("snow", "snowy"):
        return 0.0, precip_mm
    if phase in ("mixed", "sleet", "snowy-rainy", "hail"):
        return 0.5 * precip_mm, 0.5 * precip_mm
    if phase in ("", "none", "unknown"):
        return (0.0, precip_mm) if t_out <= 0.0 else (precip_mm, 0.0)
    return precip_mm, 0.0


def weather_features(
    t_room: float,
    t_out: float,
    weather: dict[str, Any] | None,
) -> tuple[tuple[float, ...], tuple[bool, ...]]:
    """Return ``(regressors, excited)`` aligned with ``WEATHER_CHANNELS``.

    ``weather`` keys (all optional; missing means that channel stays dark):
      wind_kmh, humidity_pct, precipitation_mm, precipitation_type,
      indoor_humidity_gkg
    """
    zeros = (0.0,) * len(WEATHER_CHANNELS)
    masks = (False,) * len(WEATHER_CHANNELS)
    if not weather:
        return zeros, masks

    wind = _as_float(weather.get("wind_kmh"))
    wind_excess = 0.0
    if wind is not None:
        wind_excess = max(0.0, (wind - WEATHER_REF_WIND_KMH) / WEATHER_REF_WIND_KMH)
        wind_excess = min(wind_excess, WEATHER_WIND_NORM_MAX)

    rh_out = _as_float(weather.get("humidity_pct"))
    w_out: float | None = None
    if rh_out is not None:
        w_out = absolute_humidity_gkg(t_out, rh_out)
    w_in = _as_float(weather.get("indoor_humidity_gkg"))
    dw = (w_in - w_out) if (w_in is not None and w_out is not None) else None

    precip_mm = _as_float(weather.get("precipitation_mm"))
    precip_type = weather.get("precipitation_type")
    rain_mm, snow_mm = _phase_amounts(precip_mm, precip_type if isinstance(precip_type, str) else None, t_out)
    rain_norm = min(max(rain_mm / WEATHER_REF_PRECIP_MM, 0.0), WEATHER_PRECIP_NORM_MAX)
    snow_norm = min(max(snow_mm / WEATHER_REF_PRECIP_MM, 0.0), WEATHER_PRECIP_NORM_MAX)
    temp_norm = max(-3.0, min(3.0, (t_out - WEATHER_RAIN_TEMP_REF_C) / WEATHER_RAIN_TEMP_SCALE_C))
    melt_norm = max(0.0, min(2.0, (t_out - WEATHER_SNOW_MELT_START_C) / WEATHER_SNOW_MELT_SCALE_C))

    dt = t_room - t_out
    wind_on = wind_excess > 0.0 and abs(dt) >= WEATHER_DT_EXCITATION_K
    hum_on = dw is not None and abs(dw) >= WEATHER_HUMIDITY_EXCITATION_GKG
    rain_on = rain_norm >= WEATHER_PRECIP_EXCITATION
    snow_on = snow_norm >= WEATHER_PRECIP_EXCITATION

    regs = {
        "wind": -dt * wind_excess if (wind is not None and abs(dt) >= WEATHER_DT_EXCITATION_K) else 0.0,
        "humidity": -dw if hum_on and dw is not None else 0.0,
        "humidity_wind": -dw * wind_excess if (hum_on and dw is not None and wind_excess > 0.0) else 0.0,
        "rain": -rain_norm if rain_on else 0.0,
        "rain_temp": -rain_norm * temp_norm if (rain_on and abs(temp_norm) > 0.2) else 0.0,
        "snow": dt * snow_norm if (snow_on and abs(dt) >= WEATHER_DT_EXCITATION_K) else 0.0,
        "snow_melt": -snow_norm * melt_norm if (snow_on and melt_norm > 0.05) else 0.0,
    }
    exc = {
        "wind": wind_on and wind_excess >= WEATHER_WIND_EXCITATION,
        "humidity": hum_on,
        "humidity_wind": hum_on and wind_excess >= WEATHER_WIND_EXCITATION,
        "rain": rain_on,
        "rain_temp": rain_on and abs(temp_norm) > 0.2,
        "snow": snow_on and abs(dt) >= WEATHER_DT_EXCITATION_K,
        "snow_melt": snow_on and melt_norm > 0.05,
    }
    return tuple(regs[name] for name in WEATHER_CHANNELS), tuple(exc[name] for name in WEATHER_CHANNELS)


def weather_from_forecast_entry(
    entry: dict[str, Any] | None,
    indoor_humidity_gkg: float | None = None,
) -> dict[str, Any]:
    """Map a normalized weather forecast entry to the model's weather dict.

    WeatherManager stores canonical units on every entry: temperature [degC],
    humidity [%], wind_speed [km/h], precipitation [mm], precipitation_type.
    """
    if not entry:
        return {"indoor_humidity_gkg": indoor_humidity_gkg}
    return {
        "wind_kmh": _as_float(entry.get("wind_speed")),
        "humidity_pct": _as_float(entry.get("humidity")),
        "precipitation_mm": _as_float(entry.get("precipitation")),
        "precipitation_type": entry.get("precipitation_type"),
        "indoor_humidity_gkg": indoor_humidity_gkg,
    }


def weather_drive(
    deltas: dict[str, float],
    t_room: float,
    t_out: float,
    weather: dict[str, Any] | None,
) -> float:
    """Sum of learned channel drives [degC/h] for one step."""
    if not deltas or not weather:
        return 0.0
    regs, _ = weather_features(t_room, t_out, weather)
    return sum(deltas.get(name, 0.0) * r for name, r in zip(WEATHER_CHANNELS, regs, strict=True))
