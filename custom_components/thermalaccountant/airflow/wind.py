"""Facade orientation, wind pressure coefficients and single-sided correlation.

Documented coefficients and their valid ranges:

* ``CP_WINDWARD = 0.8`` and ``CP_LEEWARD = 0.4`` with
  ``Cp(theta) = 0.8 cos(theta)`` for windward incidence and
  ``Cp(theta) = -0.4 |cos(theta)|`` for leeward incidence.  ``theta`` is the
  angle between the wind-from direction and the facade outward normal.  Valid
  range for low-rise facades is -0.6 to 1.0.  A constant Cp for every facade
  is deliberately not used.
* Wind speed profile ``u(z) = u_ref (z / z_ref) ** alpha`` with default
  ``alpha = 0.2``, valid 0.1 (open) to 0.4 (dense urban).  Reference height
  defaults to 10 m and is recorded with the weather input.
* ``shelter_factor`` multiplies the dynamic pressure.  It is optional, valid
  0.3 to 1.0.  Without it the model uses 0.8 and carries a 0.5 to 1.0
  uncertainty range.
* Single-sided openings use
  ``Q = A_eff sqrt((C_w u_eff f(theta))^2 + (C_b sqrt(g H |dT| / T))^2)``
  with ``C_w = 0.15`` (0.05 to 0.35), ``C_b = 0.35`` (0.2 to 0.5) and
  ``f(theta) = 0.6 + 0.4 |cos(theta)|``.  The angle factor stays above zero
  when the wind is parallel to the facade.  Valid ranges: wind 0 to 25 m/s,
  opening height 0.2 to 3 m, temperature difference -30 to 30 K.  This is a
  bounded engineering correlation, not a room flow solution.
"""

from __future__ import annotations

import math

from .models import G

CP_WINDWARD = 0.8
CP_LEEWARD = 0.4
CP_MIN_VALID = -0.6
CP_MAX_VALID = 1.0
DEFAULT_SHELTER = 0.8
DEFAULT_SHELTER_RANGE = (0.5, 1.0)
SINGLE_SIDED_CW = 0.15
SINGLE_SIDED_CB = 0.35
SINGLE_SIDED_CW_RANGE = (0.05, 0.35)
SINGLE_SIDED_CB_RANGE = (0.2, 0.5)
WIND_ALPHA_VALID = (0.1, 0.4)


def pressure_coefficient(cos_incidence: float) -> float:
    """Directional Cp from the cosine of wind incidence on a facade."""
    c = max(-1.0, min(1.0, cos_incidence))
    if c >= 0.0:
        return CP_WINDWARD * c
    return -CP_LEEWARD * (-c)


def facade_bearing_deg(dx: float, dy: float, north_angle_deg: float) -> float:
    """Compass bearing of a map-space vector.

    Map x grows east and y grows south.  ``north_angle_deg`` is the clockwise
    angle from screen up to north, matching the house map rose.  The result is
    derived geometry, never a stored cardinal label.
    """
    n = math.radians(north_angle_deg)
    north_x, north_y = math.sin(n), -math.cos(n)
    east_x, east_y = math.cos(n), math.sin(n)
    north_component = dx * north_x + dy * north_y
    east_component = dx * east_x + dy * east_y
    return math.degrees(math.atan2(east_component, north_component)) % 360.0


def wind_speed_at_height(
    speed_ref_ms: float,
    height_m: float,
    reference_height_m: float,
    alpha: float,
) -> float:
    """Power-law profile with bounded heights and exponent."""
    alpha = max(0.05, min(0.5, alpha))
    z = max(height_m, 0.5)
    z_ref = max(reference_height_m, 0.5)
    return max(speed_ref_ms, 0.0) * (z / z_ref) ** alpha


def wind_pressure_pa(
    speed_ref_ms: float,
    wind_from_deg: float,
    facade_bearing: float,
    height_m: float,
    reference_height_m: float,
    alpha: float,
    air_density_kg_m3: float,
    shelter_factor: float | None = None,
) -> float:
    """Gauge wind pressure on a facade at an opening height."""
    shelter = DEFAULT_SHELTER if shelter_factor is None else max(0.0, min(1.0, shelter_factor))
    u = wind_speed_at_height(speed_ref_ms, height_m, reference_height_m, alpha)
    delta = math.radians(wind_from_deg - facade_bearing)
    cp = pressure_coefficient(math.cos(delta))
    return 0.5 * air_density_kg_m3 * u * u * cp * shelter


def single_sided_exchange_m3_s(
    effective_area_m2: float,
    height_m: float,
    indoor_temp_c: float,
    outdoor_temp_c: float,
    wind_speed_at_opening_ms: float,
    wind_from_deg: float | None,
    facade_bearing: float | None,
) -> float:
    """Bidirectional single-opening exchange magnitude in m3/s.

    The wind term needs both direction and calibrated orientation.  When they
    are unavailable only the buoyancy term is evaluated; the caller records
    the missing wind reason.
    """
    if effective_area_m2 <= 0.0 or height_m <= 0.0:
        return 0.0
    t_mean_k = max(0.5 * (indoor_temp_c + outdoor_temp_c) + 273.15, 150.0)
    delta_t = abs(indoor_temp_c - outdoor_temp_c)
    buoyancy_velocity = SINGLE_SIDED_CB * math.sqrt(G * height_m * delta_t / t_mean_k)
    wind_velocity = 0.0
    if wind_from_deg is not None and facade_bearing is not None:
        cos_delta = math.cos(math.radians(wind_from_deg - facade_bearing))
        angle_factor = 0.6 + 0.4 * abs(cos_delta)
        wind_velocity = SINGLE_SIDED_CW * max(wind_speed_at_opening_ms, 0.0) * angle_factor
    return effective_area_m2 * math.hypot(wind_velocity, buoyancy_velocity)
