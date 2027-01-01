"""Psychrometric helpers for air density, moisture and condensation risk.

All equations use SI units.  Missing humidity is returned as ``None`` rather
than zero.
"""

from __future__ import annotations

import math

from .models import P_ATM_PA, R_DRY, R_VAPOR


def saturation_vapour_pressure_pa(temp_c: float) -> float:
    """Buck equation over liquid water, valid -40 C to 50 C."""
    return 611.21 * math.exp((18.678 - temp_c / 234.5) * (temp_c / (257.14 + temp_c)))


def humidity_ratio_from_rh(temp_c: float, relative_humidity: float) -> float:
    """kg water per kg dry air from temperature and relative humidity 0..1."""
    rh = min(max(relative_humidity, 0.0), 1.0)
    pv = rh * saturation_vapour_pressure_pa(temp_c)
    return 0.62198 * pv / max(P_ATM_PA - pv, 1.0)


def humidity_ratio_from_dew_point(temp_c: float, dew_point_c: float) -> float:
    pv = saturation_vapour_pressure_pa(min(dew_point_c, temp_c + 0.01))
    return 0.62198 * pv / max(P_ATM_PA - pv, 1.0)


def relative_humidity_from_ratio(temp_c: float, humidity_ratio: float) -> float:
    pv = P_ATM_PA * humidity_ratio / (0.62198 + humidity_ratio)
    psat = max(saturation_vapour_pressure_pa(temp_c), 1.0)
    return min(max(pv / psat, 0.0), 1.0)


def dew_point_from_ratio(temp_c: float, humidity_ratio: float) -> float:
    """Invert the Buck saturation curve with a bounded bisection."""
    if humidity_ratio <= 0.0:
        return -100.0
    target = P_ATM_PA * humidity_ratio / (0.62198 + humidity_ratio)
    lo, hi = -100.0, max(temp_c + 5.0, 60.0)
    for _ in range(60):
        mid = 0.5 * (lo + hi)
        if saturation_vapour_pressure_pa(mid) < target:
            lo = mid
        else:
            hi = mid
    return 0.5 * (lo + hi)


def air_density(temp_c: float, humidity_ratio: float | None = None) -> float:
    """Moist air density kg/m3 at standard pressure."""
    tk = max(temp_c + 273.15, 150.0)
    if humidity_ratio is None:
        return P_ATM_PA / (R_DRY * tk)
    w = max(humidity_ratio, 0.0)
    return P_ATM_PA * (1.0 + w) / (tk * (R_DRY + w * R_VAPOR))


def condensation_risk(
    temp_c: float,
    humidity_ratio: float | None,
    surface_temp_c: float | None,
) -> tuple[float | None, str | None]:
    """Return risk score 0..1 and a reason when the rule is conservative.

    With a surface temperature the margin is surface temperature minus the
    dew point.  Without one, a stated conservative air-temperature rule is used
    (air dew point within 3 K of the air temperature means risk) and the result
    carries ``MISSING_SURFACE_TEMP``.
    """
    if humidity_ratio is None:
        return None, "missing_humidity"
    dew = dew_point_from_ratio(temp_c, humidity_ratio)
    if surface_temp_c is not None:
        margin = max(surface_temp_c - dew, 0.0)
        # 0 K margin -> 1.0, 6 K or more -> 0.0
        return max(0.0, min(1.0, 1.0 - margin / 6.0)), None
    margin = max(temp_c - dew, 0.0)
    risk = max(0.0, min(1.0, 1.0 - margin / 6.0))
    if temp_c - dew <= 3.0:
        risk = max(risk, 0.6)
    return risk, "missing_surface_temp"
