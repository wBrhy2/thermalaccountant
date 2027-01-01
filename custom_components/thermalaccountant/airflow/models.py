"""Data structures for the airflow simulation.

The structures are Home Assistant free so the engine can run in tests, in a
forecast, and in a realized backtest with the exact same inputs and equations.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any

# Air properties used throughout the model.
CP_AIR_J_KG_K = 1005.0
R_DRY = 287.05
R_VAPOR = 461.5
P_ATM_PA = 101325.0
G = 9.80665
LATENT_HEAT_VAPOR_J_KG = 2_450_000.0
DEFAULT_OUTDOOR_CO2_PPM = None


@dataclass(frozen=True)
class OpeningState:
    """Live opening state with its provenance.

    ``source`` is one of ``sensor``, ``actuator``, ``assumed``, ``commanded`` or
    ``sensor_open_only``.  A commanded or actuator state is never promoted to a
    measured state.
    """

    state: str | None = None
    fraction: float | None = None
    source: str = "assumed"
    stale: bool = False
    measured_at: float | None = None

    def is_open(self) -> bool:
        return self.state == "open"

    def is_closed(self) -> bool:
        return self.state == "closed"


@dataclass
class ZoneGeometry:
    area_id: str
    name: str
    floor_id: str
    floor_level: int
    floor_area_m2: float
    height_m: float
    volume_m3: float
    z_floor_m: float | None
    z_ref_m: float
    elevation_known: bool
    wall_z: float = 0.0


@dataclass
class OpeningPath:
    """One physical opening or interior door/link in the airflow network."""

    path_id: str
    kind: str  # exterior_window | exterior_door | interior_door | interior_opening | vertical_link
    zone_a: str
    zone_b: str | None
    width_m: float | None
    height_m: float | None
    depth_m: float | None = None
    sill_m: float | None = 0.0
    building_element: str = ""
    operable: bool | None = None
    opening_type: str | None = None
    opening_side: str | None = None
    max_open_fraction: float | None = None
    assumed_open_fraction: float | None = None
    default_state: str | None = None
    shelter_factor: float | None = None
    discharge_coefficient: float | None = None
    sensor_entity: str = ""
    facade_bearing_deg: float | None = None
    boundary_id: str = ""
    z_port_low_a: float | None = None
    z_port_high_a: float | None = None
    z_port_low_b: float | None = None
    z_port_high_b: float | None = None
    z_link_m: float | None = None
    geometry_reasons: list[str] = field(default_factory=list)
    geometry_available: bool = True


@dataclass
class InfiltrationPath:
    zone_id: str
    effective_area_m2: float
    discharge_coefficient: float = 0.6
    z_m: float | None = None
    sealed: bool = False


@dataclass
class MechanicalVentilation:
    """Mechanical supply, exhaust or balanced system."""

    system_id: str
    kind: str  # supply | exhaust | balanced
    supply_zones: list[str] = field(default_factory=list)
    exhaust_zones: list[str] = field(default_factory=list)
    flow_m3_s: float | None = None
    running: bool | None = None
    entity_reports_only_on_off: bool = False
    has_heat_recovery: bool = False
    has_moisture_recovery: bool = False
    recovery_sensible: float | None = None
    recovery_latent: float | None = None
    reported_state: str | None = None
    flow_source: str = "configured"
    state_entity: str = ""


@dataclass
class FanCurve:
    free_flow_m3_s: float
    shutoff_pressure_pa: float


@dataclass
class FanSpec:
    fan_id: str
    kind: str  # internal | doorway | ceiling
    from_zone: str | None = None
    to_zone: str | None = None
    direction_known: bool = True
    flow_m3_s: float | None = None
    fan_curve: FanCurve | None = None
    rated_flow_only: bool = False
    zone_id: str | None = None
    running: bool | None = None
    reported_state: str | None = None
    state_entity: str = ""


@dataclass
class AirflowNetwork:
    zones: dict[str, ZoneGeometry]
    paths: list[OpeningPath]
    north_calibrated: bool
    north_angle_deg: float
    floor_elevations_known: bool
    infiltration: list[InfiltrationPath] = field(default_factory=list)
    mechanicals: list[MechanicalVentilation] = field(default_factory=list)
    fans: list[FanSpec] = field(default_factory=list)
    map_reasons: list[str] = field(default_factory=list)


@dataclass
class ZoneState:
    area_id: str
    temp_c: float
    humidity_ratio: float | None = None  # kg water / kg dry air
    co2_ppm: float | None = None
    surface_temp_c: float | None = None
    c_j_per_k: float | None = None
    pressure_pa: float = 0.0
    air_speed_m_s: float = 0.0  # zone internal mixing from a ceiling fan or similar
    h_convection_factor: float = 1.0


@dataclass
class WeatherStep:
    timestamp: float
    outdoor_temp_c: float
    wind_speed_ms: float | None = None
    wind_direction_deg: float | None = None  # meteorological: direction the wind comes from
    reference_height_m: float = 10.0
    wind_profile_alpha: float = 0.2
    gust_speed_ms: float | None = None
    rain: bool | float = False
    outdoor_humidity_ratio: float | None = None
    outdoor_co2_ppm: float | None = None
    tariff_per_kwh: float | None = None
    forecast_sigma_c: float | None = None  # weather uncertainty indication
    forecast_sigma_wind_ms: float | None = None


@dataclass
class ScenarioConfig:
    dt_s: float = 900.0
    conditioning: bool = True
    heat_setpoint_c: float = 20.0
    cool_setpoint_c: float = 24.0
    comfort_band_c: tuple[float, float] = (19.0, 25.0)
    heating_cop: float = 3.0
    cooling_cop: float = 3.0
    default_assumed_open_fraction: float = 0.5
    max_steps: int = 10_000
    solver_max_iterations: int = 80
    solver_tolerance: float = 1e-8
    uncertainty_samples: int = 9
    uncertainty_opening_fraction: tuple[float, float] | None = None
    uncertainty_discharge: tuple[float, float] | None = None
    uncertainty_shelter: tuple[float, float] | None = None
    uncertainty_weather_temp_c: float = 0.0
    uncertainty_sensor_bias_c: float = 0.0


@dataclass
class PortFlow:
    port_id: str
    height_m: float
    from_zone: str | None
    to_zone: str | None
    mass_flow_kg_s: float | None
    volume_flow_m3_s: float | None
    sensible_heat_w: float | None = None
    moisture_kg_s: float | None = None
    latent_heat_w: float | None = None
    co2_kg_s: float | None = None
    reason: str | None = None


@dataclass
class PathFlow:
    path_id: str
    kind: str
    status: str
    reason: str | None = None
    from_zone: str | None = None
    to_zone: str | None = None
    mass_flow_kg_s: float | None = 0.0  # signed net from_zone -> to_zone
    volume_flow_m3_s: float | None = 0.0
    sensible_heat_w: float | None = 0.0
    moisture_kg_s: float | None = None
    latent_heat_w: float | None = None
    co2_kg_s: float | None = None
    exchange_volume_flow_m3_s: float | None = None
    effective_area_m2: float | None = None
    open_fraction: float | None = None
    state_source: str | None = None
    reasons: list[str] = field(default_factory=list)
    ports: list[PortFlow] = field(default_factory=list)


@dataclass
class ZoneResult:
    area_id: str
    temp_c: float
    temp_change_k: float
    humidity_ratio: float | None = None
    humidity_change: float | None = None
    co2_ppm: float | None = None
    co2_change: float | None = None
    outdoor_air_fraction: float | None = None
    pressure_pa: float = 0.0
    sensible_net_w: float = 0.0
    moisture_net_kg_s: float | None = None
    co2_net_kg_s: float | None = None
    heating_energy_j: float = 0.0
    cooling_energy_j: float = 0.0
    condensation_risk: float | None = None
    condensation_reasons: list[str] = field(default_factory=list)
    available: bool = True
    reasons: list[str] = field(default_factory=list)


@dataclass
class StepDiagnostics:
    converged: bool = True
    iterations: int = 0
    residual: float = 0.0
    fallback: bool = False
    reason: str | None = None
    wind_available: bool = False
    complete: bool = True
    missing: list[str] = field(default_factory=list)
    single_sided_paths: list[str] = field(default_factory=list)
    excluded_thermal_channels: list[str] = field(default_factory=list)


@dataclass
class StepResult:
    index: int
    timestamp: float
    dt_s: float
    weather: WeatherStep
    paths: list[PathFlow]
    zones: dict[str, ZoneResult]
    diagnostics: StepDiagnostics


@dataclass
class SimulationResult:
    steps: list[StepResult]
    initial_zones: dict[str, ZoneResult]
    model_reasons: list[str] = field(default_factory=list)
    active: bool = True

    def last_zones(self) -> dict[str, ZoneResult]:
        if not self.steps:
            return self.initial_zones
        return self.steps[-1].zones


@dataclass
class ProductRange:
    low: float | None
    base: float | None
    high: float | None
    unit: str
    confidence: str = "medium"
    reasons: list[str] = field(default_factory=list)
    available: bool = True

    def as_dict(self) -> dict[str, Any]:
        return {
            "low": self.low,
            "base": self.base,
            "high": self.high,
            "unit": self.unit,
            "confidence": self.confidence,
            "reasons": list(self.reasons),
            "available": self.available,
        }


@dataclass
class ScenarioSummary:
    horizon_s: float
    energy_kwh: ProductRange
    cost: ProductRange
    comfort: ProductRange
    peak_demand_kw: ProductRange
    condensation_risk: ProductRange
    air_quality: ProductRange
    confidence: str
    reasons: list[str] = field(default_factory=list)
    missing: list[str] = field(default_factory=list)
