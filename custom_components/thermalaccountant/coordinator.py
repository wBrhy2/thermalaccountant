"""DataUpdateCoordinator for ThermalAccountant."""

from __future__ import annotations

import logging
import math
import time
from collections import deque
from collections.abc import Iterable
from datetime import datetime, timedelta
from functools import partial
from typing import Any

from homeassistant.components.persistent_notification import async_create as async_create_notification
from homeassistant.components.persistent_notification import async_dismiss as async_dismiss_notification
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import CoreState, HomeAssistant
from homeassistant.helpers import area_registry as ar
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator
from homeassistant.util import dt as dt_util

from .const import (
    AC_COOLING_BOOST_TARGET,
    AC_HEATING_BOOST_TARGET,
    ACTIVITY_LOG_FILENAME,
    ACTIVITY_LOG_PLAN_BLOCKS,
    C_REF_WH_PER_K_DEFAULT,
    CLIMATE_CONTROL_MODES,
    CLIMATE_MODE_AUTO,
    CLIMATE_MODE_COOL_ONLY,
    CLIMATE_MODE_HEAT_ONLY,
    CLIMATE_MODE_OFF,
    CLIMATE_PARK_HVAC,
    CLIMATE_PARK_MODE_TO_LIVE,
    CLIMATE_PARK_MODES,
    COMPRESSOR_STATE_SETTLE_SECONDS,
    DEFAULT_ACTIVITY_LOG_ENABLED,
    DEFAULT_CO2_THRESHOLD,
    DEFAULT_COMFORT_COOL,
    DEFAULT_COMFORT_HEAT,
    DEFAULT_ECO_COOL,
    DEFAULT_ECO_HEAT,
    DEFAULT_OUTDOOR_COOLING_MIN,
    DEFAULT_OUTDOOR_HEATING_MAX,
    DOMAIN,
    HEATING_BOOST_TARGET,
    HEATING_SYSTEM_RADIATOR,
    HISTORY_DIR_NAME,
    HISTORY_ROTATE_CYCLES,
    HISTORY_WRITE_CYCLES,
    MAX_PREDICTION_DELTA,
    MAX_SENSOR_STALENESS,
    MAX_TARGET_TEMP,
    MIN_POWER_FRACTION,
    MIN_TARGET_TEMP,
    MODE_COOLING,
    MODE_FAN,
    MODE_HEATING,
    MODE_IDLE,
    MODEL_COMPLEXITY_DEFAULT,
    MODEL_COMPLEXITY_LEVELS,
    OUTDOOR_UNAVAILABLE_NOTIFICATION_ID,
    OUTDOOR_UNAVAILABLE_NOTIFY_CYCLES,
    OVERRIDE_CUSTOM,
    OVERRIDE_TURN_ON_REFRESH_DELAY_S,
    PRIOR_RHC_SETPOINT_DELTA_C,
    SCHEDULE_STATE_ON,
    SENSOR_AGREEMENT_BAND_C,
    SENSOR_FROZEN_MINUTES_DEFAULT,
    SENSOR_STALE_MINUTES_DEFAULT,
    TARGET_REASON_AWAY,
    TARGET_REASON_OVERRIDE,
    TARGET_REASON_VACANT,
    TARGET_REASON_VACATION,
    TEMP_ROLLING_WINDOW_MIN_DEFAULT,
    THERMAL_SAVE_CYCLES,
    TOU_ARRIVAL_MIN_CONFIDENCE,
    TOU_TIER_UNKNOWN,
    UPDATE_INTERVAL,
    TargetTemps,
    _any_known_cost,
    build_override_live,
    energy_cost_reference,
    is_override_active,
    is_override_suppressed,
    make_thermalaccountant_context,
    tou_cost_for_tier,
)
from .control.direct_valve import async_release_orphaned_valves, async_release_valve, held_opening
from .control.residual_heat import compute_residual_heat, mean_rebound, residual_tau
from .control.rhc_controller import (
    DEFAULT_OUTDOOR_TEMP_FALLBACK,
    RHCController,
    ac_heating_excluded,
    async_idle_device,
    boost_cap_ha,
    check_acs_can_heat,
    get_can_heat_cool,
    infer_running_mode,
    is_hold_throttled,
    is_rhc_active,
)
from .control.solar import compute_q_solar_norm, solar_azimuth, solar_elevation
from .control.thermal_model import RoomModelManager, interior_regressor
from .control.zone_flow import compute_flow_coupling
from .control.zone_graph import ZoneGraph
from .managers.ac_coil_dry_manager import AcCoilDryManager, CoilDryRoomResult
from .managers.air_quality_manager import AirQualityTracker, VentilationController
from .managers.ancillary_heat_tracker import AncillaryHeatTracker
from .managers.compressor_group_manager import (
    CompressorGroupConfig,
    CompressorGroupManager,
    CompressorGroupState,
    resolve_master_action,
)
from .managers.config_sync import ConfigSyncManager
from .managers.cover_orchestrator import CoverOrchestrator, CoverResult
from .managers.delivery_manager import MAX_ATTEMPTS, DeliveryManager
from .managers.device_efficiency import (
    _FUEL_BURNING,
    _active_cool_fuel,
    _active_heat_fuels,
    _aux_cutoff_c,
    _efficiency_at,
)
from .managers.device_setpoint_tracker import DeviceSetpointTracker
from .managers.ekf_training_manager import EkfTrainingManager
from .managers.energy_ledger import EnergyLedger
from .managers.frozen_source_manager import FrozenSourceManager
from .managers.head_offset_tracker import _STATE_OF_ACTION, HeadOffsetTracker
from .managers.heat_source_manager import HeatSourceManager
from .managers.heat_source_orchestrator import HeatSourcePlan, evaluate_heat_sources
from .managers.mold_manager import MoldManager
from .managers.recent_temps import RECENT_WINDOW_S, RecentTemps
from .managers.residual_heat_tracker import AcReboundTracker, ResidualHeatLearner, ResidualHeatTracker
from .managers.savings_tracker import (
    SavingsTracker,
    actual_specs,
    baseline_specs,
    baseline_targets,
    simulate_thermostat,
)
from .managers.sensor_group_manager import SensorGroupResolver
from .managers.sensor_offset_tracker import SensorOffsetTracker
from .managers.tou_manager import TouManager
from .managers.tou_segment_solver import SolverDynamics
from .managers.valve_manager import ValveManager
from .managers.weather_manager import WeatherManager
from .managers.window_manager import WindowManager
from .manual_actions.manager import ManualActionManager, action_event_id, action_room_ids
from .manual_actions.rules import evaluate_manual_action_advice, interior_door_pairs
from .opportunities.manager import OpportunityManager
from .surveys.geometry import survey_elements
from .surveys.manager import SurveyManager
from .utils.activity_log import (
    KIND_COIL_DRY,
    KIND_COMPRESSOR,
    KIND_MODE,
    KIND_MOLD,
    KIND_OVERRIDE,
    KIND_PRESENCE,
    KIND_PRICE,
    KIND_REASON,
    KIND_RHC,
    KIND_SENSOR,
    KIND_SETPOINT,
    KIND_TARGET,
    KIND_WINDOW,
    ActivityLog,
)
from .utils.area_utils import REST_SWITCHED_OFF, rooms_with_area
from .utils.device_utils import (
    build_rooms_devices_map,
    configured_valves,
    get_ac_eids,
    get_all_entity_ids,
    get_direct_setpoint_eids,
    get_setpoint_offset,
    get_setpoint_offsets,
    get_trv_eids,
    get_valve_entities,
    room_contributes_to_group,
)
from .utils.history_store import HistoryStore
from .utils.notification_utils import (
    async_attempt_delivery,
    create_persistent_for_entry,
    dismiss_manual_action_prompt,
    dismiss_persistent_id,
    dismiss_sensor_stall_notification,
    dismiss_survey_prompt,
    filter_eligible_targets,
    manual_action_notification_id,
    sensor_stall_notification_id,
    survey_prompt_notification_id,
)
from .utils.presence_utils import is_room_vacant, room_manually_held
from .utils.price_utils import PriceSignal
from .utils.schedule_utils import (
    band_in_force,
    cap_to_eco,
    device_override_hold_label,
    override_hold_until,
    price_shifted,
    resolve_schedule_index,
    set_band_sides,
)
from .utils.sensor_group_utils import group_sensors, group_switch, known_group_sensors
from .utils.sensor_utils import read_sensor_value
from .utils.temp_utils import celsius_delta_to_ha, ha_temp_to_celsius, ha_temp_unit_str
from .utils.weather_features import absolute_humidity_gkg
from .virtual_openings import (
    VirtualOpeningManager,
    mapped_virtual_door_pairs,
)

_LOGGER = logging.getLogger(__name__)


def _get_area_name(hass: HomeAssistant, area_id: str) -> str:
    """Get human-readable area name from area registry."""
    try:
        area_reg = ar.async_get(hass)
        area = area_reg.async_get_area(area_id)
        return area.name if area else area_id
    except Exception:  # noqa: BLE001
        return area_id


# Per-room entity unique_id suffixes (uid = ``{DOMAIN}_{area_id}{suffix}``).
# All suffixes end differently, so a given uid maps to exactly one
# (area_id, suffix) pair — enabling unambiguous exact matching.
ROOM_ENTITY_SUFFIXES = (
    "_climate",
    "_target_temp",
    "_mode",
    "_override",
    "_climate_control",
    "_manual_action",
    "_manual_action_active",
    "_manual_action_end",
    "_manual_window",
    "_manual_window_active",
    "_manual_window_end",
    "_cover_auto",
    "_cover_paused",
    "_air_quality",
    "_virtual_window",
)
MANUAL_FAN_UID_PREFIX = f"{DOMAIN}_manual_fan_"
# Suffixes only valid when the room has covers configured.
COVER_ENTITY_SUFFIXES = ("_cover_auto", "_cover_paused")
# Suffixes only valid when the room has a CO2 or VOC sensor (#267).
AIR_QUALITY_ENTITY_SUFFIXES = ("_air_quality",)


def has_air_quality_sensor(room: dict) -> bool:
    """Whether a room judges its air (CO2 or VOC sensor, not outdoor) and gets the air quality entity."""
    return bool(
        room.get("co2_sensor")
        or room.get("voc_sensor")
        or room.get("backup_co2_sensors")
        or room.get("backup_voc_sensors")
    ) and not room.get("is_outdoor", False)


# Device states in which a compressor can be running (fan_only and off do not run it)
_COMPRESSOR_STATES = ("heat", "cool", "heat_cool", "auto", "dry")
# hvac modes in which an AC's reading teaches the learned sensor offset (HeadOffsetTracker)
_HEAD_OFFSET_HVAC_MODES = ("heat", "cool", "heat_cool", "auto")


def _within_boost_cap(setpoint: float, cap: float | None, floor: float) -> float:
    """A displayed heating setpoint trimmed like the sent one: to the device's cap, never below *floor* (#507)."""
    if cap is None:
        return setpoint
    return min(setpoint, max(cap, floor))


def _setpoint_side(attr: str, state: Any, device_type: str, climate_mode: str) -> str | None:
    """Which side of the room band a device setpoint stands for: "heat", "cool" or None if unclear."""
    if attr == "target_temp_low":
        return "heat"
    if attr == "target_temp_high":
        return "cool"
    if device_type == "trv" or state.state == "heat":
        return "heat"
    if state.state in ("cool", "dry"):
        return "cool"
    action = state.attributes.get("hvac_action")
    if state.state in ("heat_cool", "auto") and action in ("heating", "preheating"):
        return "heat"
    if state.state in ("heat_cool", "auto") and action == "cooling":
        return "cool"
    if climate_mode == CLIMATE_MODE_HEAT_ONLY:
        return "heat"
    if climate_mode == CLIMATE_MODE_COOL_ONLY:
        return "cool"
    return None


def _manual_fan_uid_pair(uid: str) -> tuple[str, str] | None:
    """Room pair carried by a manual fan helper unique_id, else None."""
    if not uid.startswith(MANUAL_FAN_UID_PREFIX):
        return None
    rest = uid[len(MANUAL_FAN_UID_PREFIX) :]
    for suffix in ("_active", "_end"):
        if rest.endswith(suffix):
            rest = rest[: -len(suffix)]
            break
    if ":" not in rest:
        return None
    first, _, second = rest.partition(":")
    if not first or not second or first == second:
        return None
    return (first, second) if first < second else (second, first)


def _match_room_entity(parts: str, rooms: dict) -> tuple[str, str] | None:
    """Match ``parts`` (a uid without the ``{DOMAIN}_`` prefix) to an owning room.

    Returns ``(area_id, suffix)`` when ``parts`` equals ``{area_id}{suffix}`` for
    an existing room and a known per-room suffix, else ``None``.

    Uses exact matching rather than prefix ``startswith`` so a shorter area_id
    (e.g. ``bedroom``) never falsely claims a longer room's entity
    (``bedroom_2_l_override``). (#340)
    """
    for area_id in rooms:
        for suffix in ROOM_ENTITY_SUFFIXES:
            if parts == f"{area_id}{suffix}":
                return area_id, suffix
    return None


_NO_AIR_QUALITY: dict[str, Any] = {
    "co2": None,
    "voc": None,
    "air_quality_bad": False,
    "air_quality_reason": None,
    "ventilation_active": False,
}


def _resolve_model_complexity(room: dict, settings: dict) -> int:
    """Model complexity ceiling for a room: its override, else the global setting.

    Out-of-range or missing values fall back to the full level, which is
    today's behavior: every channel trains and the best fit serves.
    """
    room_max = room.get("model_complexity_max")
    if isinstance(room_max, int) and not isinstance(room_max, bool) and room_max in MODEL_COMPLEXITY_LEVELS:
        return room_max
    level = settings.get("model_complexity", MODEL_COMPLEXITY_DEFAULT)
    if isinstance(level, int) and not isinstance(level, bool) and level in MODEL_COMPLEXITY_LEVELS:
        return level
    return MODEL_COMPLEXITY_DEFAULT


def _orchestrated_training_power(heat_source_plan: HeatSourcePlan) -> float:
    """Power fraction the EKF trains an orchestrated heating step with.

    Mean over the devices that actually heat. Parked devices (pf 0) used to count
    too, so an AC heating alone next to a parked TRV was booked at half its power
    and the model learned twice its heating rate.
    """
    active = [c.power_fraction for c in heat_source_plan.commands if c.active]
    return sum(active) / len(active) if active else 0.0


class ThermalAccountantCoordinator(DataUpdateCoordinator):
    """Central coordinator for ThermalAccountant room data and state."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        """Initialize the coordinator."""
        super().__init__(
            hass,
            _LOGGER,
            name=DOMAIN,
            update_interval=timedelta(seconds=UPDATE_INTERVAL),
        )
        self.entry = entry
        self.rooms: dict = {}
        self.outdoor_temp: float | None = None
        self.outdoor_temp_effective: float | None = None
        self.outdoor_temp_source: str = "none"
        self.outdoor_humidity: float | None = None
        self.outdoor_wind: float | None = None
        self.outdoor_precip_mm: float | None = None
        self.outdoor_precip_type: str | None = None
        self._outdoor_unavailable_cycles: int = 0
        self._outdoor_warning_sent: bool = False
        self._window_manager = WindowManager()
        self._previous_modes: dict[str, str] = {}
        # Activity log (opt-in): the 24 h decision buffer plus its per-room
        # previous-state snapshot for the change detector.
        self._activity_log = ActivityLog(self.hass.config.path(f".storage/{ACTIVITY_LOG_FILENAME}"))
        self._activity_enabled = False
        self._activity_prev: dict[str, dict] = {}
        self._model_manager: RoomModelManager = RoomModelManager()
        self._model_loaded = False
        self._thermal_save_count: int = 0
        self._history_store: HistoryStore | None = None
        self._history_write_count: int = 0
        self._history_rotate_count: int = 0
        self._pending_predictions: dict[str, float] = {}
        self._prediction_forecasts: dict[str, list[dict]] = {}
        self._weather_manager = WeatherManager(hass)
        # Time-of-Use tariff awareness (tier timeline for the TOU layers and snapshot)
        self._tou_manager = TouManager(hass)
        self._current_q_solar: float = 0.0
        # Valve protection (anti-seize)
        self._valve_manager = ValveManager(hass)
        # Mold risk tracking
        self._mold_manager = MoldManager(hass)
        # Residual heat tracking (heating → idle transition)
        self._residual_tracker = ResidualHeatTracker()
        # Learns each room's residual scale from the afterglow after every run
        self._residual_learner = ResidualHeatLearner()
        # AC rebound charge (air pulled below the building mass while cooling)
        self._rebound_tracker = AcReboundTracker()
        # Ancillary heat sources (ovens, water heaters, dryers): duty capture for the thermal model
        self._ancillary_tracker = AncillaryHeatTracker()
        self._heat_sources = HeatSourceManager()
        self._config_sync = ConfigSyncManager(self)
        self._config_sync_dirty = False
        # Joules ledger (plan §B6): the model's own flows summed through C_ref,
        # so energy in and energy out are auditable independently of equilibrium
        self._energy_ledger = EnergyLedger()
        # Lifetime savings against a plain day/night thermostat (settings["savings"])
        self._savings = SavingsTracker()
        self._opportunities = OpportunityManager()
        self._surveys = SurveyManager()
        self._manual_actions = ManualActionManager()
        self._deliveries = DeliveryManager()
        self._virtual_openings = VirtualOpeningManager()
        # Last delivered thermal output per room, read by the electrical estimator.
        # This is a power snapshot, separate from the diagnostic Wh ledger.
        self._thermal_delivery: dict[str, dict[str, Any]] = {}
        # Interior boundaries: adjacency over rooms + virtual zones, door states,
        # hallway temperature estimates (control/zone_graph.py; model terms come
        # with complexity level 4)
        self._zone_graph = ZoneGraph()
        # Inputs the model learned from this cycle, recorded for the analytics backtest
        self._model_inputs: dict[str, dict[str, float]] = {}
        # Offset of each AC's own sensor from the room sensor while it runs (setpoints in the device's frame)
        self._head_offsets = HeadOffsetTracker()
        self._sensor_offsets = SensorOffsetTracker()
        self._frozen = FrozenSourceManager()
        self._sensor_groups = SensorGroupResolver(hass, self._sensor_offsets, self._frozen)
        self._temp_sources_state: dict[str, dict] = {}
        # Setpoints changed on the devices themselves, taken over as an override where the room opts in (#259).
        # Kept across reloads: a setpoint sent just before one may be reported just after it.
        self.device_setpoints: DeviceSetpointTracker = hass.data.setdefault(DOMAIN, {}).setdefault(
            "device_setpoints", DeviceSetpointTracker(time.monotonic)
        )
        # EKF training accumulation
        self._ekf_training = EkfTrainingManager(self._model_manager)
        # Cover/blind automatic control
        from .managers.cover_manager import CoverManager

        self._cover_manager = CoverManager()
        self._cover_orchestrator = CoverOrchestrator(hass, self._cover_manager, self._model_manager)
        # Compressor group management (min-run / min-off protection)
        self._compressor_manager = CompressorGroupManager()
        # AC evaporator drying (anti-odour): bounded fan run after cooling
        self._coil_dry_manager = AcCoilDryManager(hass)
        # Heat source orchestration state (per room)
        self._heat_source_states: dict[str, str] = {}
        # Track which rooms already have entity platform entities registered
        self._entity_areas: set[str] = set()
        # Global tariff sensors are created when Time-of-Use is first enabled
        self._tou_entities_added: bool = False
        # Min-run enforcement: timestamp when current non-idle mode started
        self._mode_on_since: dict[str, float] = {}
        # When the room last went idle; a setback device stays on for a while after it (#255)
        self._idle_since: dict[str, float] = {}
        # Power of each room's last heating/cooling tick; a compressor hold keeps that run's setpoint (#452)
        self._last_run_pf: dict[str, float] = {}
        # Rooms whose previous mode no longer needs seeding from the devices (see infer_running_mode)
        self._mode_seeded: set[str] = set()
        # Sensor dropout fallback: last valid temperature per room
        self._last_valid_temps: dict[str, tuple[float, float]] = {}  # {area_id: (celsius, monotonic_ts)}
        # Rolling samples behind the readout temperature (display only): every
        # fresh view value this cycle, trimmed to the configured window.
        self._readout_samples: dict[str, deque[tuple[float, float]]] = {}
        self.recent_temps = RecentTemps()
        # Startup guard: rooms with at least one valid temperature reading since
        # coordinator start. Full Control rooms send no device commands until then
        # (prevents the off/on bounce after HA restart while sensors are unavailable).
        # Capped at MAX_SENSOR_STALENESS after start so a never-reporting sensor
        # falls back to the same safety shutdown as a mid-operation dropout.
        self._had_valid_temp: set[str] = set()
        self._startup_ts: float = time.monotonic()
        self._startup_guard_warned: set[str] = set()
        # Out-of-range schedule block temps already warned about (#395).
        # Keyed by (area_id, field, raw value) so the coordinator's 30s cycle
        # does not flood the log with the same typo.
        self._block_temp_warned: set[tuple[str, str, str]] = set()
        # monotonic time at which the override entity seeded an override per room (#447)
        self._override_seeded_at: dict[str, float] = {}
        # Rooms whose devices the next cycle switches off (room climate entity set to off)
        self._rooms_to_switch_off: set[str] = set()
        # Per-room change-mode rule bookkeeping: the rule window currently
        # parked, so a hand-picked mode can cancel it until that window ends.
        self._tou_mode_holds: dict[str, dict[str, Any]] = {}
        # Rooms deleted in the panel: devices and last targets, switched off by the next cycle
        self._deleted_rooms_to_switch_off: dict[str, tuple[list[dict], TargetTemps]] = {}
        # Rooms off through their climate entity: their valves go back without the room target (#413)
        self._rooms_switched_off: set[str] = set()
        # Zone of no room woken for a group's master (#135), per group; switched off with the master
        self._woken_zones: dict[str, str] = {}
        self._switch_entity_areas: set[str] = set()
        self._climate_control_switch_areas: set[str] = set()
        self._binary_sensor_entity_areas: set[str] = set()
        self._air_quality_entity_areas: set[str] = set()
        self._climate_entity_areas: set[str] = set()
        # Air quality per room (CO2/VOC with hysteresis) and the ventilation ThermalAccountant runs for it (#267)
        self._air_quality = AirQualityTracker()
        self._ventilation = VentilationController(hass)
        # Per-entity cache of schedule blocks; fallback when schedule.get_schedule fails (#308)
        self._schedule_blocks_cache: dict[str, dict] = {}
        # Entity platform callbacks, set by platform async_setup_entry
        self.async_add_entities: Any = None
        self.async_add_switch_entities: Any = None
        self.async_add_climate_entities: Any = None
        self.async_add_binary_sensor_entities: Any = None
        self.async_add_button_entities: Any = None
        self._manual_action_binary_areas: set[str] = set()
        self._manual_action_button_areas: set[str] = set()
        self._manual_action_fan_sensor_pairs: set[tuple[str, str]] = set()
        self._manual_action_fan_binary_pairs: set[tuple[str, str]] = set()
        self._manual_action_fan_button_pairs: set[tuple[str, str]] = set()
        self._virtual_opening_window_areas: set[str] = set()
        self._virtual_opening_door_pairs: set[tuple[str, str]] = set()

    def survey_context(self, settings: dict | None = None) -> dict[str, Any]:
        """Current weather and room temperatures for survey preflight and calibration."""
        store = self.hass.data[DOMAIN]["store"]
        settings = settings if settings is not None else store.get_settings()
        now = time.time()
        room_temps: dict[str, float] = {}
        for area_id, state in (self.rooms or {}).items():
            temp = state.get("current_temp") if isinstance(state, dict) else None
            if isinstance(temp, (int, float)):
                room_temps[str(area_id)] = float(temp)
        cloud = self._weather_manager.resolve_current_cloud(settings)
        wind_kmh = self.outdoor_wind
        wind = float(wind_kmh) / 3.6 if isinstance(wind_kmh, (int, float)) else None
        precip_type = (self.outdoor_precip_type or "").lower()
        precip_mm = self.outdoor_precip_mm or 0.0
        precipitating = float(precip_mm) > 0.05 or any(
            word in precip_type for word in ("rain", "snow", "hail", "sleet", "shower")
        )
        lat, lon = self.hass.config.latitude, self.hass.config.longitude
        return {
            "now": now,
            "room_temperatures": room_temps,
            "outdoor_temperature": self.outdoor_temp_effective,
            "wind_ms": wind,
            "cloud_pct": cloud,
            "precipitating": precipitating,
            "sun_elevation_deg": solar_elevation(lat, lon, now),
            "sun_azimuth_deg": solar_azimuth(lat, lon, now),
        }

    def survey_room_ua(self, store: Any) -> dict[str, float]:
        """Learned whole-room conductance in W/K, for surveyed loss shares."""
        values: dict[str, float] = {}
        for area_id, room in (store.get_rooms() or {}).items():
            if not isinstance(room, dict):
                continue
            try:
                model = self._model_manager.get_model(area_id)
                c_ref = float(room.get("c_ref_wh_per_k") or C_REF_WH_PER_K_DEFAULT)
                ua = float(model.U) * c_ref
            except Exception:  # noqa: BLE001
                continue
            if math.isfinite(ua) and ua > 0.0:
                values[area_id] = ua
        return values

    async def async_tick_sequences(self) -> None:
        """One interval-driven pass for surveys, manual actions and expiry cleanup."""
        await self.async_tick_surveys()
        await self.async_tick_manual_actions()
        await self.async_clear_expired_targets()

    async def async_tick_surveys(self) -> None:
        """Evaluate live calibration opportunities and advance the prompt gate."""
        store = self.hass.data[DOMAIN]["store"]
        settings = store.get_settings()
        elements = survey_elements(store.get_map())
        context = self.survey_context(settings)
        targets = settings.get("mold_prevention_notify_targets", [])
        eligible = [str(t["entity_id"]) for t in filter_eligible_targets(self.hass, targets)]
        now = time.time()
        outcome = self._surveys.tick(elements, context, now, eligible)
        for prompt_id in outcome.get("dismiss") or []:
            dismiss_survey_prompt(self.hass, prompt_id)
            self._cancel_delivery(f"survey_prompt:{prompt_id}")
        prompt = outcome.get("send")
        if prompt and bool(settings.get("mold_notifications_enabled", True)):
            self._enqueue_survey_prompt(prompt, now)
        if outcome.get("changed") or self._surveys.dirty or self._deliveries.dirty:
            await store.async_save_settings(
                {"surveys": self._surveys.to_dict(), "deliveries": self._deliveries.to_dict()}
            )
            self._surveys.dirty = False
            self._deliveries.dirty = False
        await self.async_process_deliveries(now)

    async def async_process_deliveries(self, now: float | None = None, limit: int = 4) -> None:
        """Deliver due outbox entries with a bounded timeout and persisted retry."""
        store = self.hass.data[DOMAIN]["store"]
        now = time.time() if now is None else now
        due = self._deliveries.due(now, limit)
        if not due:
            if self._deliveries.dirty:
                await store.async_save_settings({"deliveries": self._deliveries.to_dict()})
                self._deliveries.dirty = False
            return
        for entry in due:
            entry_id = str(entry.get("id") or "")
            targets = [str(target) for target in entry.get("targets") or [] if target]
            if not targets:
                if not entry.get("persistent_created"):
                    create_persistent_for_entry(self.hass, entry)
                self._deliveries.mark_delivered(entry_id, now)
                continue
            sent, error = await async_attempt_delivery(self.hass, entry)
            if sent:
                if entry.get("persistent_created") and not entry.get("keep_persistent"):
                    dismiss_persistent_id(self.hass, str(entry.get("notification_id") or entry_id))
                self._deliveries.mark_delivered(entry_id, now)
                continue
            attempts = self._deliveries.mark_failed(entry_id, error, now)
            if not entry.get("persistent_created"):
                create_persistent_for_entry(self.hass, entry)
                self._deliveries.set_persistent_created(entry_id, True)
            if attempts >= MAX_ATTEMPTS:
                self._deliveries.mark_delivered(entry_id, now)
        await store.async_save_settings({"deliveries": self._deliveries.to_dict()})
        self._deliveries.dirty = False

    def _cancel_delivery(self, entry_id: str) -> None:
        if self._deliveries.cancel(entry_id) is not None:
            pass

    def _enqueue_survey_prompt(self, prompt: dict[str, Any], now: float) -> None:
        prompt_id = str(prompt.get("id") or "")
        target = str(prompt.get("notify_target") or "")
        notification_id = survey_prompt_notification_id(prompt_id)
        self._deliveries.enqueue(
            {
                "id": f"survey_prompt:{prompt_id}",
                "kind": "survey_prompt",
                "source_id": prompt_id,
                "title": str(prompt.get("title") or "ThermalAccountant"),
                "message": str(prompt.get("message") or ""),
                "notification_id": notification_id,
                "targets": [target] if target else [],
                "extra_data": {
                    "url": "/thermalaccountant/surveys",
                    "clickAction": "/thermalaccountant/surveys",
                },
                "created_at": now,
            },
            now,
        )

    def _enqueue_manual_prompt(self, prompt: dict[str, Any], now: float) -> None:
        prompt_id = str(prompt.get("id") or "")
        target = str(prompt.get("notify_target") or "")
        notification_id = manual_action_notification_id(prompt_id)
        self._deliveries.enqueue(
            {
                "id": f"manual_prompt:{prompt_id}",
                "kind": "manual_prompt",
                "source_id": prompt_id,
                "title": str(prompt.get("title") or "ThermalAccountant"),
                "message": str(prompt.get("message") or ""),
                "notification_id": notification_id,
                "targets": [target] if target else [],
                "extra_data": {
                    "actions": [
                        {
                            "action": action_event_id(prompt_id, "done"),
                            "title": str(prompt.get("action_label") or "Done"),
                        },
                        {
                            "action": action_event_id(prompt_id, "dismiss"),
                            "title": str(prompt.get("dismiss_label") or "Dismiss"),
                        },
                    ],
                    "url": "/thermalaccountant",
                    "clickAction": "/thermalaccountant",
                },
                "created_at": now,
            },
            now,
        )

    def _enqueue_manual_notice(self, notice: dict[str, Any], now: float) -> None:
        notice_id = str(notice.get("id") or "")
        target = str(notice.get("target_entity") or "")
        notification_id = f"thermalaccountant_manual_notice_{notice_id}"
        self._deliveries.enqueue(
            {
                "id": f"manual_notice:{notice_id}",
                "kind": "manual_notice",
                "source_id": notice_id,
                "title": str(notice.get("title") or "ThermalAccountant"),
                "message": str(notice.get("message") or ""),
                "notification_id": notification_id,
                "targets": [target] if target else [],
                "extra_data": {"tag": notification_id},
                "created_at": now,
            },
            now,
        )

    def manual_action_context(self, settings: dict | None = None) -> dict[str, Any]:
        """Room facts, map and weather needed to evaluate manual actions live."""
        store = self.hass.data[DOMAIN]["store"]
        settings = settings if settings is not None else store.get_settings()
        now = time.time()
        rooms: dict[str, dict[str, Any]] = {}
        stored = store.get_rooms() or {}
        live_states = self.rooms or {}
        for area_id, room in stored.items():
            if not isinstance(room, dict) or room.get("is_outdoor"):
                continue
            live = live_states.get(area_id)
            current_temp = live.get("current_temp") if isinstance(live, dict) else None
            rooms[str(area_id)] = {**room, "current_temp": current_temp}
        wind_kmh = self.outdoor_wind
        wind_ms = float(wind_kmh) / 3.6 if isinstance(wind_kmh, (int, float)) else None
        precip_type = (self.outdoor_precip_type or "").lower()
        precip_mm = self.outdoor_precip_mm or 0.0
        precipitating = float(precip_mm) > 0.05 or any(
            word in precip_type for word in ("rain", "snow", "hail", "sleet", "shower")
        )
        return {
            "now": now,
            "rooms": rooms,
            "outdoor_temperature": self.outdoor_temp_effective,
            "wind_ms": wind_ms,
            "precipitating": precipitating,
        }

    async def async_tick_manual_actions(self) -> None:
        """Evaluate live manual-action advice and advance its prompt gate."""
        store = self.hass.data[DOMAIN]["store"]
        settings = store.get_settings()
        context = self.manual_action_context(settings)
        try:
            map_data = store.get_map()
        except Exception:  # noqa: BLE001
            map_data = None
        now = time.time()
        for session in self._manual_actions.sessions().values():
            self._open_manual_window_session(session, now)
        advice = evaluate_manual_action_advice(
            context["rooms"],
            map_data,
            context,
            self._manual_actions.sessions(),
            now,
        )
        targets = settings.get("mold_prevention_notify_targets", [])
        eligible = [str(target["entity_id"]) for target in filter_eligible_targets(self.hass, targets)]
        notifications_enabled = bool(settings.get("mold_notifications_enabled", True))
        outcome = self._manual_actions.tick(advice, now, eligible if notifications_enabled else [])
        for prompt in outcome.get("dismiss") or []:
            prompt_id = str(prompt.get("id") or "")
            dismiss_manual_action_prompt(self.hass, prompt_id)
            self._cancel_delivery(f"manual_prompt:{prompt_id}")
        if notifications_enabled:
            for prompt in outcome.get("send") or []:
                self._enqueue_manual_prompt(prompt, now)
            for notice in outcome.get("notices") or []:
                self._enqueue_manual_notice(notice, now)
        for session in outcome.get("ended_sessions") or []:
            self._close_manual_window_session(session, now)
        self.ensure_manual_action_fan_entities()
        self.ensure_virtual_opening_entities()
        if (
            outcome.get("changed")
            or self._manual_actions.dirty
            or self._deliveries.dirty
            or self._virtual_openings.dirty
        ):
            await store.async_save_settings(
                {
                    "manual_actions": self._manual_actions.to_dict(),
                    "deliveries": self._deliveries.to_dict(),
                    "virtual_openings": self._virtual_openings.to_dict(),
                }
            )
            self._manual_actions.dirty = False
            self._deliveries.dirty = False
            self._virtual_openings.dirty = False
        await self.async_process_deliveries(now)
        if outcome.get("changed"):
            self.async_update_listeners()
        if outcome.get("notices"):
            # An automatic timeout or a vanished room released the climate hold.
            await self.async_request_refresh()

    def _close_manual_window_session(self, session: dict[str, Any], now: float) -> None:
        if session.get("kind") != "window":
            return
        session_id = str(session.get("id") or "")
        area_id = str(session.get("room_id") or "")
        if area_id:
            self._virtual_openings.close_session_window(area_id, session_id, now=now)

    def _open_manual_window_session(self, session: dict[str, Any], now: float) -> None:
        if session.get("kind") != "window":
            return
        area_id = str(session.get("room_id") or "")
        session_id = str(session.get("id") or "")
        if area_id and session_id:
            self._virtual_openings.ensure_session_window(area_id, session_id, now=now)

    async def async_respond_manual_action(
        self, prompt_id: str, action: str, now: float | None = None
    ) -> dict[str, Any]:
        """Apply a Done or Dismiss response and restore or hold climate control at once."""
        store = self.hass.data[DOMAIN]["store"]
        now = time.time() if now is None else now
        outcome = self._manual_actions.respond_prompt(prompt_id, action, now)
        dismiss_manual_action_prompt(self.hass, prompt_id)
        self._cancel_delivery(f"manual_prompt:{prompt_id}")
        session = outcome.get("session")
        if isinstance(session, dict):
            if outcome.get("result") == "started":
                self._open_manual_window_session(session, now)
            elif outcome.get("result") == "stopped":
                self._close_manual_window_session(session, now)
        await store.async_save_settings(
            {
                "manual_actions": self._manual_actions.to_dict(),
                "deliveries": self._deliveries.to_dict(),
                "virtual_openings": self._virtual_openings.to_dict(),
            }
        )
        self._manual_actions.dirty = False
        self._deliveries.dirty = False
        self._virtual_openings.dirty = False
        self.async_update_listeners()
        await self.async_request_refresh()
        return outcome

    async def async_finish_manual_action(self, session_id: str, now: float | None = None) -> dict[str, Any]:
        """End an active session early, for example after closing the window sooner."""
        store = self.hass.data[DOMAIN]["store"]
        now = time.time() if now is None else now
        outcome = self._manual_actions.finish_session(session_id, now)
        prompt = outcome.get("prompt")
        if isinstance(prompt, dict):
            prompt_id = str(prompt.get("id") or "")
            dismiss_manual_action_prompt(self.hass, prompt_id)
            self._cancel_delivery(f"manual_prompt:{prompt_id}")
        session = outcome.get("session")
        if isinstance(session, dict):
            self._close_manual_window_session(session, now)
        await store.async_save_settings(
            {
                "manual_actions": self._manual_actions.to_dict(),
                "deliveries": self._deliveries.to_dict(),
                "virtual_openings": self._virtual_openings.to_dict(),
            }
        )
        self._manual_actions.dirty = False
        self._deliveries.dirty = False
        self._virtual_openings.dirty = False
        self.async_update_listeners()
        await self.async_request_refresh()
        return outcome

    def manual_action_room_summary(self, area_id: str) -> dict[str, Any]:
        """Entity-facing state for every manual action involving a room."""
        return self._manual_actions.summary_for_room(area_id)

    def manual_action_key_summary(self, key: str) -> dict[str, Any]:
        """Entity-facing state for one manual action key."""
        return self._manual_actions.summary_for_key(key)

    def manual_action_fan_pairs(self) -> set[tuple[str, str]]:
        """Mapped interior door pairs plus any pair with a pending or active fan action."""
        pairs: set[tuple[str, str]] = set()
        try:
            map_data = self.hass.data[DOMAIN]["store"].get_map()
            pairs.update(interior_door_pairs(map_data))
        except Exception:  # noqa: BLE001
            pass
        for key in self._manual_actions.keys():
            if not key.startswith("fan:"):
                continue
            rooms = action_room_ids(key)
            if len(rooms) == 2:
                first, second = sorted(rooms)
                pairs.add((first, second))
        return pairs

    async def _after_manual_action_termination(self, outcome: dict[str, Any], now: float) -> None:
        store = self.hass.data[DOMAIN]["store"]
        for prompt in outcome.get("prompts") or []:
            prompt_id = str(prompt.get("id") or "")
            dismiss_manual_action_prompt(self.hass, prompt_id)
            self._cancel_delivery(f"manual_prompt:{prompt_id}")
        for session in outcome.get("sessions") or []:
            self._close_manual_window_session(session, now)
        await store.async_save_settings(
            {
                "manual_actions": self._manual_actions.to_dict(),
                "deliveries": self._deliveries.to_dict(),
                "virtual_openings": self._virtual_openings.to_dict(),
            }
        )
        self._manual_actions.dirty = False
        self._deliveries.dirty = False
        self._virtual_openings.dirty = False
        self.async_update_listeners()
        await self.async_request_refresh()

    async def async_terminate_manual_action_key(self, key: str, now: float | None = None) -> dict[str, Any]:
        """End a prompt or session for one manual action key from a dashboard button."""
        now = time.time() if now is None else now
        outcome = self._manual_actions.terminate_key(key, now)
        await self._after_manual_action_termination(outcome, now)
        return outcome

    async def async_terminate_manual_action_room(self, area_id: str, now: float | None = None) -> dict[str, Any]:
        """End every prompt and session involving one room from a dashboard button."""
        now = time.time() if now is None else now
        outcome = self._manual_actions.terminate_room(area_id, now)
        await self._after_manual_action_termination(outcome, now)
        return outcome

    async def async_sync_manual_action_dashboard_cards(self) -> bool:
        """Ensure the storage dashboard has the map and room cards when opted in.

        Returns False when no storage dashboard is available or saving failed.
        """
        from homeassistant.components.lovelace.const import LOVELACE_DATA, MODE_STORAGE, ConfigNotFound

        from .manual_actions.dashboard_cards import merge_dashboard_cards

        lovelace = self.hass.data.get(LOVELACE_DATA)
        if lovelace is None:
            return False
        dashboards = getattr(lovelace, "dashboards", None) or {}
        config_obj = dashboards.get("lovelace") or dashboards.get(None)
        if config_obj is None or getattr(config_obj, "mode", None) != MODE_STORAGE:
            return False
        try:
            config = await config_obj.async_load(False)
        except ConfigNotFound:
            config = None
        except Exception as err:  # noqa: BLE001
            _LOGGER.debug("Could not read the dashboard config for interactive cards: %r", err)
            return False
        store = self.hass.data[DOMAIN]["store"]
        rooms = rooms_with_area(self.hass, store.get_rooms())
        merged, changed = merge_dashboard_cards(config, list(rooms))
        if not changed:
            return True
        try:
            await config_obj.async_save(merged)
        except Exception as err:  # noqa: BLE001
            _LOGGER.warning("Could not save the ThermalAccountant interactive cards: %r", err)
            return False
        return True

    def virtual_opening_is_open(self, key: str) -> bool:
        opening = self._virtual_openings.opening(key)
        return bool(opening and opening.get("state") == "open")

    async def async_set_virtual_opening(
        self,
        kind: str,
        is_open: bool,
        *,
        area_id: str = "",
        first: str = "",
        second: str = "",
        source: str = "user",
        now: float | None = None,
    ) -> None:
        """Set a user-visible virtual window/door state and persist it."""
        store = self.hass.data[DOMAIN]["store"]
        now = time.time() if now is None else now
        if kind == "window":
            self._virtual_openings.set_window_open(area_id, is_open, source=source, now=now)
        elif kind == "door":
            self._virtual_openings.set_door_open(first, second, is_open, source=source, now=now)
        else:
            raise ValueError("bad_virtual_opening_kind")
        await store.async_save_settings({"virtual_openings": self._virtual_openings.to_dict()})
        self._virtual_openings.dirty = False
        self.async_update_listeners()
        await self.async_request_refresh()

    def ensure_virtual_opening_entities(self) -> None:
        """Add switch entities for newly created virtual window or door states."""
        add_entities = getattr(self, "async_add_switch_entities", None)
        if not callable(add_entities):
            return
        try:
            from .switch import (
                _create_virtual_door_switch,
                _create_virtual_window_switch,
            )

            store = self.hass.data[DOMAIN]["store"]
            rooms = rooms_with_area(self.hass, store.get_rooms())
            map_data = store.get_map()
        except Exception:  # noqa: BLE001
            return
        entities = []
        for area_id, room in rooms.items():
            if room.get("window_sensors") or room.get("is_outdoor"):
                continue
            if area_id in self._virtual_opening_window_areas:
                continue
            entities.append(_create_virtual_window_switch(self, area_id))
            self._virtual_opening_window_areas.add(area_id)
        for first, second in mapped_virtual_door_pairs(map_data):
            if first not in rooms or second not in rooms:
                continue
            if (first, second) in self._virtual_opening_door_pairs:
                continue
            entities.append(_create_virtual_door_switch(self, first, second))
            self._virtual_opening_door_pairs.add((first, second))
        if entities:
            add_entities(entities)

    def ensure_manual_action_fan_entities(self) -> None:
        """Create fan-pair helper entities for newly mapped or newly active pairs."""
        pairs = self.manual_action_fan_pairs()
        new_sensor = pairs - self._manual_action_fan_sensor_pairs
        if new_sensor and hasattr(self, "async_add_entities") and self.async_add_entities:
            from .sensor import _create_fan_manual_action_entities

            entities = []
            for first, second in sorted(new_sensor):
                entities.extend(_create_fan_manual_action_entities(self, first, second))
            if entities:
                self.async_add_entities(entities)
            self._manual_action_fan_sensor_pairs.update(new_sensor)
        new_binary = pairs - self._manual_action_fan_binary_pairs
        if new_binary and hasattr(self, "async_add_binary_sensor_entities") and self.async_add_binary_sensor_entities:
            from .binary_sensor import _create_fan_manual_action_entities as create_fan_binaries

            entities = []
            for first, second in sorted(new_binary):
                entities.extend(create_fan_binaries(self, first, second))
            if entities:
                self.async_add_binary_sensor_entities(entities)
            self._manual_action_fan_binary_pairs.update(new_binary)
        new_button = pairs - self._manual_action_fan_button_pairs
        if new_button and hasattr(self, "async_add_button_entities") and self.async_add_button_entities:
            from .button import _create_fan_manual_action_entities as create_fan_buttons

            entities = []
            for first, second in sorted(new_button):
                entities.extend(create_fan_buttons(self, first, second))
            if entities:
                self.async_add_button_entities(entities)
            self._manual_action_fan_button_pairs.update(new_button)

    async def _async_update_data(self) -> dict:
        """Fetch and compute state for all rooms.

        This is the central loop that:
        1. Reads current temperatures from sensor entities
        2. Evaluates active schedule for each room
        3. Determines heating/cooling action per room
        4. Applies climate control commands
        5. Returns state dict consumed by sensor entities
        """
        store = self.hass.data[DOMAIN]["store"]
        await self.async_clear_expired_targets()
        stored_rooms = store.get_rooms()
        rooms = rooms_with_area(self.hass, stored_rooms)

        # Read outdoor sensors from global settings
        settings = store.get_settings()
        if self._config_sync.enabled:
            self._config_sync.sync_local_changes(settings)
            await self._config_sync.async_exchange()
            await self._config_sync.async_apply_remote_to_settings()
            await self._config_sync.async_flush()
            settings = store.get_settings()
        # Activity log (opt-in): switching it off deletes the buffer, so no
        # room decisions linger anywhere after the feature is off.
        activity_enabled = bool(settings.get("activity_log_enabled", DEFAULT_ACTIVITY_LOG_ENABLED))
        if self._activity_enabled and not activity_enabled:
            self._activity_log.delete()
            self._activity_prev.clear()
        self._activity_enabled = activity_enabled
        outdoor_sensor_id = settings.get("outdoor_temp_sensor")
        raw_outdoor = read_sensor_value(self.hass, outdoor_sensor_id, "global", "outdoor temperature")
        self.outdoor_temp = (
            ha_temp_to_celsius(self.hass, raw_outdoor, entity_id=outdoor_sensor_id) if raw_outdoor is not None else None
        )
        self.outdoor_humidity = read_sensor_value(
            self.hass, settings.get("outdoor_humidity_sensor"), "global", "outdoor humidity"
        )

        # Effective outdoor temperature: sensor → weather entity → none.
        # The EKF must not train with a degenerate fallback (e.g. room temp);
        # see _async_process_room where this gates EKF updates.
        self.outdoor_temp_effective, self.outdoor_temp_source = self._resolve_outdoor_temp(settings)
        self._update_outdoor_unavailable_notification(settings)

        # Load compressor groups from settings (every cycle, cheap)
        self._compressor_manager.load_groups(settings.get("compressor_groups", []))

        # Load thermal model and valve actuation data from store (once)
        if not self._model_loaded:
            thermal_data = store.get_thermal_data()
            if thermal_data:
                self._model_manager = RoomModelManager.from_dict(thermal_data)
                self._ekf_training._model_manager = self._model_manager
                self._cover_orchestrator._model_manager = self._model_manager
            self._valve_manager.load_actuation_data(settings.get("valve_last_actuation", {}))
            self._coil_dry_manager.load_state(settings.get("coil_dry_state", {}))
            self._head_offsets.load_state(settings.get("ac_head_offsets", {}))
            self._sensor_offsets.load_state(settings.get("sensor_cal_offsets", {}))
            self._ventilation.load_state(settings.get("ventilation_state", {}))
            self._ancillary_tracker.load_state(settings.get("ancillary_heat_state", {}))
            self._heat_sources.load_state(settings.get("heat_source_state", {}))
            self._config_sync.load(settings)
            self._energy_ledger.load_state(settings.get("energy_ledger", {}))
            self._savings.load_state(settings.get("savings", {}))
            self._opportunities.load_state(settings.get("opportunities", {}))
            self._surveys.load_state(settings.get("surveys", {}))
            self._manual_actions.load_state(settings.get("manual_actions", {}))
            self._deliveries.load_state(settings.get("deliveries", {}))
            self._virtual_openings.load_state(settings.get("virtual_openings", {}))
            self._model_loaded = True

        # Initialize history store (once)
        if self._history_store is None:
            self._history_store = HistoryStore(self.hass.config.path(f".storage/{HISTORY_DIR_NAME}"))

        room_states: dict[str, dict] = {}

        # Read the weather forecast once for all rooms (electricity prices: see the TOU timeline)
        outdoor_forecast = await self._weather_manager.async_read_forecast(settings)

        # Update cover orchestrator with cloud forecast for solar trajectory prediction
        self._cover_orchestrator.set_cloud_series(WeatherManager.extract_cloud_series(outdoor_forecast))

        # Compute solar irradiance once per cycle. Current cloud coverage:
        # split sensor → weather entity → clear sky.
        cloud_coverage = self._weather_manager.resolve_current_cloud(settings)
        self.outdoor_wind = self._weather_manager.resolve_current_wind(settings)
        if self.outdoor_humidity is None:
            self.outdoor_humidity = self._weather_manager.resolve_current_humidity(settings)
        self.outdoor_precip_mm, self.outdoor_precip_type = self._weather_manager.resolve_current_precipitation(settings)
        self._current_q_solar = compute_q_solar_norm(
            self.hass.config.latitude,
            self.hass.config.longitude,
            time.time(),
            cloud_coverage,
        )

        # Time-of-Use: build the tariff tier timeline once per cycle for all rooms.
        # A failed build must never freeze the chain on a stale timeline (yesterday's
        # 15 h target freeze on the live instance): log loudly, run one cycle on
        # nothing but the currently reported tier.
        try:
            await self._tou_manager.async_build_timeline(settings, history_loader=self._async_load_price_history)
        except Exception:  # noqa: BLE001
            _LOGGER.exception("TOU timeline build failed; running this cycle on the reported tier alone")
            self._tou_manager.emergency_timeline(settings)

        await self._async_switch_resting_rooms_off(stored_rooms, rooms, settings)
        await self._async_switch_deleted_rooms_off(settings)

        for area_id, room in rooms.items():
            # Live, not this cycle's snapshot: an area or room deleted while the cycle awaited another room
            if not rooms_with_area(self.hass, {area_id: room}) or store.get_room(area_id) is None:
                continue
            try:
                room_state = await self._async_process_room(room, settings, outdoor_forecast)
            except Exception:  # noqa: BLE001
                _LOGGER.exception("Room '%s': processing failed, skipping", area_id)
                continue
            if not self._room_still_runs(area_id):
                continue
            if self._activity_enabled:
                self._activity_observe(area_id, room_state, time.time())
            room_states[area_id] = room_state

        # Zone graph (interior boundaries): refresh at cycle end from this
        # cycle's resolved temps — edge set with mirror fallback, door states,
        # and the hallway estimates. Model consumers read it on the next cycle
        # (at most one cycle stale at 30 s); M2 feeds diagnostics only.
        try:
            graph_temps = {a: rs.get("current_temp") for a, rs in room_states.items()}
            now_ts = time.time()
            map_data = store.get_map()
            self._zone_graph.rebuild(rooms, store.get_zones(), graph_temps, map_data)
            self._zone_graph.update_door_states(self.hass.states.get, now_ts, self._virtual_openings.door_state)

            def _flow_fn(node_temps: dict[str, float]) -> object | None:
                return compute_flow_coupling(
                    map_data,
                    self._zone_graph,
                    node_temps,
                    outdoor_temp_c=self.outdoor_temp_effective,
                    wind_kmh=self.outdoor_wind,
                    state_getter=self.hass.states.get,
                    now=now_ts,
                )

            self._zone_graph.update_temps(
                graph_temps,
                self.outdoor_temp_effective,
                now_ts,
                flow_fn=_flow_fn if self._zone_graph.estimated_node_ids() else None,
            )
            # Diagnostics and the map visualizer report the learned effective
            # conductance (independent deltas, or the shared joint correction
            # where level 6 serves), not the nominal declaration.
            diag_gains: dict[tuple[str, str], float] = {}
            for diag_area, diag_room in rooms.items():
                diag_c = float(diag_room.get("c_ref_wh_per_k") or C_REF_WH_PER_K_DEFAULT)
                view = {ch: g0 + d for ch, g0, _law, d in self._model_manager.interior_view(diag_area)}
                for edge in self._zone_graph.boundaries(diag_area):
                    g_eff = view.get(edge.active_channel)
                    if g_eff is not None:
                        diag_gains[(diag_area, edge.edge_id)] = g_eff * diag_c
            self._zone_graph.set_diagnostic_gains(diag_gains)
        except Exception:  # noqa: BLE001
            _LOGGER.debug("Zone graph update failed", exc_info=True)

        # M6: partial pooling across the house - rooms with sparse evidence for
        # a doorway kind borrow the mean learned by the other rooms of that kind.
        try:
            self._model_manager.refresh_structure_pool()
        except Exception:  # noqa: BLE001
            _LOGGER.debug("Structure pool refresh failed", exc_info=True)

        await self._async_reconcile_ventilation(settings, room_states)

        # Control master devices based on aggregate room demand
        await self._async_control_master_devices(room_states, rooms, settings)
        # Against the live config, not this cycle's snapshot: a save during the cycle released
        # a valve the snapshot may just have pinned again
        try:
            await async_release_orphaned_valves(
                self.hass, configured_valves(rooms_with_area(self.hass, store.get_rooms()))
            )
        except Exception:  # noqa: BLE001
            _LOGGER.warning("Releasing unconfigured valves failed", exc_info=True)

        await self._async_record_recent_temps(room_states)

        # Activity log: keep the on-disk buffer warm (throttled inside, and
        # only while the feature is on). A failed write loses a restart cache,
        # never a live decision.
        if self._activity_enabled:
            try:
                await self.hass.async_add_executor_job(self._activity_log.save_if_due, time.time())
            except Exception:  # noqa: BLE001
                _LOGGER.debug("Activity log save failed", exc_info=True)

        # Lifetime savings against a plain day/night thermostat (diagnostic only:
        # never consulted by control; a failure loses this cycle, not the plan).
        try:
            self._sample_savings(room_states, rooms, settings, time.time())
        except Exception:  # noqa: BLE001
            _LOGGER.debug("Savings sample failed", exc_info=True)

        # Record to history store (throttled)
        learning_disabled = set(settings.get("learning_disabled_rooms", []))
        self._history_write_count += 1
        if self._history_write_count >= HISTORY_WRITE_CYCLES and self._history_store:
            self._history_write_count = 0
            # From the forecast slot where there is one: an Octopus event entity's state is a time
            price_now = self.price_signal.price_at(time.time()) if self.price_signal else None
            for area_id, rs in room_states.items():
                if area_id in learning_disabled:
                    continue
                current_temp = rs.get("current_temp")
                mode = rs.get("mode", MODE_IDLE)
                target_temp = rs.get("target_temp")
                # Use the prediction made *last* write cycle for the
                # current timestamp — this compares "what the model
                # predicted would happen" vs "what actually happened".
                predicted = self._pending_predictions.pop(area_id, None)
                try:
                    await self.hass.async_add_executor_job(
                        self._history_store.record,
                        area_id,
                        {
                            "room_temp": rs.get("current_temp_raw", current_temp),
                            "outdoor_temp": self.outdoor_temp_effective,
                            "target_temp": target_temp,
                            "mode": mode,
                            "predicted_temp": predicted,
                            "window_open": rs.get("window_open", False),
                            "heating_power": rs.get("heating_power", 0),
                            "solar_irradiance": round(self._current_q_solar, 3),
                            "blind_position": rs.get("blind_position"),
                            "cover_reason": rs.get("cover_reason", ""),
                            "temp_source": rs.get("temp_source", ""),
                            "device_setpoint": rs.get("device_setpoint"),
                            "occupancy": rs.get("q_occupancy", 0.0) > 0,
                            "humidity": rs.get("current_humidity"),
                            "heat_target": rs.get("heat_target"),
                            "cool_target": rs.get("cool_target"),
                            "target_reason": rs.get("target_reason", ""),
                            "mold_boost": rs.get("mold_boost") or "",
                            "price": price_now if price_now is not None else "",
                            "price_level": rs.get("price_level") or "",
                            # Signed like the heat side; a cool-only room moves its cool side the other way
                            "price_shift": (rs.get("price_shift_heat") or -(rs.get("price_shift_cool") or 0.0)) or "",
                            "co2": rs.get("co2"),
                            **self._model_inputs.get(area_id, {}),
                        },
                    )
                except Exception:  # noqa: BLE001
                    _LOGGER.warning("History record failed for '%s'", area_id)
                # Compute prediction for the *next* write cycle (~3 min ahead)
                room_config = rooms.get(area_id, {})
                if (
                    current_temp is not None
                    and self.outdoor_temp_effective is not None
                    and not room_config.get("is_outdoor", False)
                ):
                    try:
                        is_window_open = rs.get("window_open", False)
                        if is_window_open:
                            raw_pred = self._model_manager.predict_window_open(
                                area_id,
                                current_temp,
                                self.outdoor_temp_effective,
                                3.0,
                            )
                        else:
                            model = self._model_manager.get_model(area_id)
                            hp = rs.get("heating_power", 100) / 100.0
                            Q = (
                                hp * model.Q_heat
                                if mode == "heating"
                                else (-hp * model.Q_cool if mode == "cooling" else 0.0)
                            )
                            pred_weather = self._current_weather(current_temp, rs.get("current_humidity"))
                            raw_pred = model.predict(
                                current_temp,
                                self.outdoor_temp_effective,
                                Q,
                                3.0,
                                q_solar=self._current_q_solar * rs.get("shading_factor", 1.0),
                                q_aux=rs.get("q_aux", 0.0),
                                q_rebound=mean_rebound(
                                    self._rebound_tracker.get_charge(area_id), model.cooling_drive(Q), 3.0
                                ),
                                q_weather=model.weather_drive(current_temp, self.outdoor_temp_effective, pred_weather),
                            )
                        # Sanity clamp: prevent unrealistic jumps in one prediction step
                        clamped = max(
                            current_temp - MAX_PREDICTION_DELTA, min(current_temp + MAX_PREDICTION_DELTA, raw_pred)
                        )
                        self._pending_predictions[area_id] = round(clamped, 2)
                    except Exception:  # noqa: BLE001
                        pass

        # Save thermal data periodically
        self._thermal_save_count += 1
        if self._thermal_save_count >= THERMAL_SAVE_CYCLES:
            self._thermal_save_count = 0
            self._note_confidence_days(room_states)
            await store.async_save_thermal_data(self._model_manager.to_dict())

        # Ancillary heat source duties (piggyback on the thermal save cycle)
        if self._ancillary_tracker.dirty and self._thermal_save_count == 0:
            await store.async_save_settings({"ancillary_heat_state": self._ancillary_tracker.to_dict()})
            self._ancillary_tracker.dirty = False
        if self._heat_sources.dirty and self._thermal_save_count == 0:
            await store.async_save_settings({"heat_source_state": self._heat_sources.to_dict()})
            self._heat_sources.dirty = False
        await self._config_sync.async_flush()

        if self._energy_ledger.dirty and self._thermal_save_count == 0:
            self._energy_ledger.prune()
            await store.async_save_settings({"energy_ledger": self._energy_ledger.to_dict()})
            self._energy_ledger.dirty = False

        if self._savings.dirty and self._thermal_save_count == 0:
            await store.async_save_settings({"savings": self._savings.to_dict()})
            self._savings.dirty = False

        if self._opportunities.dirty and self._thermal_save_count == 0:
            await store.async_save_settings({"opportunities": self._opportunities.to_dict()})
            self._opportunities.dirty = False

        if self._surveys.dirty and self._thermal_save_count == 0:
            await store.async_save_settings({"surveys": self._surveys.to_dict()})
            self._surveys.dirty = False

        if self._manual_actions.dirty and self._thermal_save_count == 0:
            await store.async_save_settings({"manual_actions": self._manual_actions.to_dict()})
            self._manual_actions.dirty = False

        if self._deliveries.dirty and self._thermal_save_count == 0:
            await store.async_save_settings({"deliveries": self._deliveries.to_dict()})
            self._deliveries.dirty = False

        if self._virtual_openings.dirty and self._thermal_save_count == 0:
            await store.async_save_settings({"virtual_openings": self._virtual_openings.to_dict()})
            self._virtual_openings.dirty = False

        # Rotate history periodically
        self._history_rotate_count += 1
        if self._history_rotate_count >= HISTORY_ROTATE_CYCLES and self._history_store:
            self._history_rotate_count = 0
            for area_id in rooms:
                try:
                    await self.hass.async_add_executor_job(self._history_store.rotate, area_id)
                except Exception:  # noqa: BLE001
                    _LOGGER.warning("History rotation failed for '%s'", area_id)

        # Valve protection: finish active cycles (runs every tick, cheap).
        # Pass a {eid: devices[]} map so idle_action is respected when the
        # cycle closes (idle_action="low" TRVs stay awake instead of being
        # hard-turned-off).
        await self._valve_manager.async_finish_cycles(build_rooms_devices_map(rooms))

        # Valve protection: check for stale valves (throttled)
        if self._valve_manager.should_run_cycle_check():
            await self._valve_manager.async_check_and_cycle(rooms, settings)

        # Persist valve actuation timestamps (piggyback on thermal save cycle)
        if self._valve_manager.actuation_dirty and self._thermal_save_count == 0:
            await store.async_save_settings({"valve_last_actuation": self._valve_manager.get_actuation_data()})
            self._valve_manager.actuation_dirty = False

        # Against every stored room: a resting room keeps what it learned (#494)
        self._head_offsets.prune(set(build_rooms_devices_map(stored_rooms)))
        self.device_setpoints.prune(set(build_rooms_devices_map(stored_rooms)))
        # Persist learned AC sensor offsets (piggyback on thermal save cycle)
        if self._head_offsets.dirty and self._thermal_save_count == 0:
            await store.async_save_settings({"ac_head_offsets": self._head_offsets.get_state()})
            self._head_offsets.dirty = False
        # Learned sensor calibration: keep only entities any room still lists,
        # across every sensor group, then persist on the same tick.
        self._sensor_offsets.prune(known_group_sensors(stored_rooms))
        if self._sensor_offsets.dirty and self._thermal_save_count == 0:
            await store.async_save_settings({"sensor_cal_offsets": self._sensor_offsets.get_state()})
            self._sensor_offsets.dirty = False

        # Coil dry: drop state for devices no longer configured anywhere
        self._coil_dry_manager.prune(set(build_rooms_devices_map(stored_rooms)))

        # Persist coil dry state on change — a 20 min run is far shorter than
        # the 15 min thermal save cycle, so this must not piggyback on it.
        if self._coil_dry_manager.state_dirty:
            await store.async_save_settings({"coil_dry_state": self._coil_dry_manager.get_state()})
            self._coil_dry_manager.state_dirty = False

        self.rooms = room_states
        data: dict[str, Any] = {"rooms": room_states}
        tou_snapshot = self._tou_manager.snapshot()
        if tou_snapshot.get("enabled"):
            data["tou"] = tou_snapshot
            self._maybe_add_tou_entities()
        return data

    def _maybe_add_tou_entities(self) -> None:
        """Create the global tariff sensors the first time TOU reports enabled."""
        if self._tou_entities_added or self.async_add_entities is None:
            return
        from .sensor import _create_global_entities

        self.async_add_entities(_create_global_entities(self))
        self._tou_entities_added = True

    @staticmethod
    def _last_seen_age_s(value: object) -> float | None:
        """Age from a device ``last_seen`` attribute: epoch s/ms or ISO-8601.

        Naive timestamps are read in the system zone; a stamp in the future
        (a zone mismatch) clamps to fresh instead of inventing staleness.
        """
        ts: float | None = None
        if isinstance(value, bool):
            return None
        if isinstance(value, (int, float)):
            ts = float(value) / 1000.0 if value > 1e11 else float(value)
        elif isinstance(value, str) and value:
            try:
                ts = datetime.fromisoformat(value.replace("Z", "+00:00")).timestamp()
            except ValueError:
                return None
        if ts is None:
            return None
        return max(0.0, time.time() - ts)

    @staticmethod
    def _entity_report_age(state: object) -> float | None:
        """Seconds since the entity last reported. None = no usable timestamp.

        A ``last_seen`` attribute (Zigbee2MQTT publishes it when enabled) is
        the device's own measurement clock and wins over the bus stamps: a
        retained replay or an availability write moves ``last_reported``
        without the device saying anything new. Otherwise use
        ``last_reported``, which advances on every genuine state write even
        when the value repeats - exactly what ``last_updated``-based
        staleness checks get wrong for a change-only sensor in a stable
        room. Non-datetime timestamps (odd platforms, test doubles) mean
        "unknown", not "ancient".
        """
        attrs = getattr(state, "attributes", None)
        if isinstance(attrs, dict):
            age = ThermalAccountantCoordinator._last_seen_age_s(attrs.get("last_seen"))
            if age is not None:
                return age
        ts = getattr(state, "last_reported", None) or getattr(state, "last_updated", None)
        if not isinstance(ts, datetime):
            return None
        try:
            return max(0.0, time.time() - ts.timestamp())
        except (TypeError, ValueError, OSError):
            return None

    def _temperature_view(self, room: dict, entity_id: str, kind: str, auto_cal: bool) -> dict | None:
        """One ranked temperature view, or None when it cannot speak this cycle.

        Any ranked entity is a full source: plain sensors and input numbers
        report through their state, a climate unit through its own
        ``current_temperature``. A unit's reading is room temperature at the
        unit's spot; where the room also carries another instrument, the
        head-offset learner knows the steady, mode-dependent difference
        between the spots and converts with it. ``corrected`` says whether a
        learned value backs that conversion this cycle.
        """
        state = self.hass.states.get(entity_id)
        if state is None or state.state in ("unavailable", "unknown"):
            return None
        attrs = state.attributes or {}
        unit = entity_id.startswith("climate.")
        raw = attrs.get("current_temperature") if unit else state.state
        try:
            base_c = ha_temp_to_celsius(self.hass, float(raw), entity_id=entity_id)
        except (TypeError, ValueError):
            return None
        corrected = False
        head, head_n = 0.0, 0
        if unit:
            intent = _STATE_OF_ACTION.get(str(attrs.get("hvac_action") or ""), "idle")
            head, head_n = self._head_offsets.peek(entity_id, intent)
            if auto_cal and self._head_offsets.has(entity_id, intent):
                base_c -= head
                corrected = True
        try:
            manual = float((room.get("sensor_calibration") or {}).get(entity_id, 0) or 0)
        except (TypeError, ValueError):
            manual = 0.0
        learned = self._sensor_offsets.get(entity_id) if auto_cal else 0.0
        return {
            "kind": kind,
            "entity": entity_id,
            "value": base_c + manual + learned,
            "raw_c": base_c,
            "manual": round(manual, 2),
            "learned": round(learned, 2),
            "learned_raw": round(self._sensor_offsets.peek(entity_id) if auto_cal else 0.0, 2),
            "learned_n": self._sensor_offsets.count(entity_id) if auto_cal else 0,
            "head": round(head, 2),
            "head_n": head_n,
            "age": self._entity_report_age(state),
            "unit": unit,
            "corrected": corrected,
        }

    def _read_room_sensors(
        self,
        room: dict,
        area_id: str,
        settings: dict,
        groups: dict | None = None,
    ) -> tuple[float | None, float | None, float | None, bool]:
        """Read the room's temperature through its ranked views, plus humidity.

        Priority order is truth order: the first source that reported within
        the staleness window is the room's truth - sensors, input numbers and
        climate units alike - corrected by head offset, manual calibration and
        learned offsets. A higher-priority source that has gone quiet is kept
        in place when a fresh source agrees with it within the band - a stable
        room freezes change-only reporting without freezing the room. Nothing
        fresh means the newest view still steers comfort, but training stops:
        regulation against a story and learning physics from one are different
        risks.

        Returns (current_temp, current_temp_raw, current_humidity,
        has_external_sensor); ``current_temp_raw`` carries the calibrated
        reading of the active view whenever that view is fresh - the feed
        the model and the other instruments' corrections train on.
        """
        temp_sensor_id = room.get("temperature_sensor")
        backup_ids = [str(e) for e in room.get("backup_temperature_sensors", []) if e]
        has_external_sensor = bool(temp_sensor_id) or bool(backup_ids)

        stale_s = float(settings.get("sensor_stale_minutes", SENSOR_STALE_MINUTES_DEFAULT)) * 60.0
        manual = room.get("sensor_calibration") or {}
        cal_from = room.get("sensor_calibrate_from") or {}
        auto_cal = group_switch(room, "temp", "auto_calibrate", settings)

        current_temp: float | None = None
        current_temp_raw: float | None = None
        src_kind: str | None = None
        src_entity: str | None = None
        src_age_min: float | None = None
        details: list[dict] = []

        if not has_external_sensor:
            # Managed mode: the device's own reading is all there is (unchanged).
            raw_dev = self._read_device_temp(room)
            current_temp = ha_temp_to_celsius(self.hass, raw_dev) if raw_dev is not None else None
            current_temp_raw = current_temp
            src_kind = "managed" if current_temp is not None else None
        else:
            entries: list[dict] = []
            for kind, eid in [("primary", str(temp_sensor_id) if temp_sensor_id else None)] + [
                ("backup", e) for e in backup_ids
            ]:
                if not eid:
                    continue
                entry = self._temperature_view(room, str(eid), kind, auto_cal)
                if entry is not None:
                    entries.append(entry)

            def _fresh(e: dict) -> bool:
                return e["age"] is None or e["age"] < stale_s

            def _trainable(e: dict) -> bool:
                """A view physics may learn from: any fresh source.

                A unit's own sensor is a full instrument: it is what the
                device itself regulates on, so the model learns from it the
                same way, in the same frame the room is steered in. Where a
                head offset has been learned, the view already speaks the
                room's frame and training uses that value.
                """
                return _fresh(e)

            # A suspended source is out of every decision this cycle: it keeps
            # showing in the readout (flagged), it never holds truth and never feeds.
            for e in entries:
                e["suspended"] = self._frozen.is_suspended(e["entity"])
            usable = [e for e in entries if not e["suspended"]]

            fresh_views = [e for e in usable if _fresh(e)]
            active: dict | None = None
            if fresh_views:
                active = fresh_views[0]
                # A quiet higher-priority view agreeing with the fresh pick is
                # a stable room, not a dead sensor: the priority order holds.
                idx = usable.index(active)
                for higher in usable[:idx]:
                    if not _fresh(higher) and abs(higher["value"] - active["value"]) <= SENSOR_AGREEMENT_BAND_C:
                        active = higher
                        break
            elif usable:
                # Stale readings still steer comfort (as any controller reading a
                # quiet sensor always did) - the trainable gate below simply stops
                # the model from learning from them.
                active = usable[0]

            if active is not None:
                current_temp = active["value"]
                src_kind, src_entity = active["kind"], active["entity"]
                src_age_min = round(active["age"] / 60.0, 1) if active["age"] is not None else None
                if _trainable(active):
                    current_temp_raw = current_temp
                if auto_cal and current_temp_raw is not None:
                    # Every fresh view that is not the truth right now
                    # gets measured against it - unless the room names a
                    # calibrate-from reference, which is then the master while it
                    # reports fresh. Corrections are measured against the
                    # truth view: the room's value wherever a learned head
                    # offset converts a unit's reading.
                    by_entity = {e["entity"]: e for e in entries}
                    for cand in entries:
                        if cand is active or cand["suspended"] or not _trainable(cand):
                            continue
                        base = current_temp
                        ref_id = str(cal_from.get(cand["entity"]) or "")
                        if ref_id and ref_id != cand["entity"]:
                            ref = by_entity.get(ref_id)
                            if ref is not None and not ref["suspended"] and _trainable(ref):
                                base = ref["value"]
                        self._sensor_offsets.observe(
                            cand["entity"], base - (cand["raw_c"] + float(manual.get(cand["entity"], 0) or 0))
                        )
                        # Refresh the display fields the same cycle they are measured; the applied
                        # correction in ``value`` still arrives next cycle, gated or not.
                        cand["learned"] = round(self._sensor_offsets.get(cand["entity"]), 2)
                        cand["learned_raw"] = round(self._sensor_offsets.peek(cand["entity"]), 2)
                        cand["learned_n"] = self._sensor_offsets.count(cand["entity"])
                # Built after the observe pass so learning progress reaches the panel
                # in the same cycle it was measured.
                details = [
                    {
                        "entity": e["entity"],
                        "kind": e["kind"],
                        "value": round(e["value"], 2),
                        "age_min": round(e["age"] / 60.0, 1) if e["age"] is not None else None,
                        "manual": e.get("manual", 0.0),
                        "learned": e.get("learned", 0.0),
                        "learned_raw": e.get("learned_raw", 0.0),
                        "learned_n": e.get("learned_n", 0),
                        "head": e.get("head", 0.0),
                        "head_n": e.get("head_n", 0),
                        "unit": e.get("unit", False),
                        "corrected": e.get("corrected", False),
                        "suspended": e.get("suspended", False),
                        "active": e is active,
                    }
                    for e in entries
                ]

        # --- Sensor dropout fallback: use cached temp if fresh enough ---
        if current_temp is not None:
            self._last_valid_temps[area_id] = (current_temp, time.monotonic())
            self._had_valid_temp.add(area_id)
        elif area_id in self._last_valid_temps:
            cached_temp, cached_ts = self._last_valid_temps[area_id]
            if time.monotonic() - cached_ts < MAX_SENSOR_STALENESS:
                current_temp = cached_temp
                src_kind, src_entity = "cache", None
                src_age_min = round((time.monotonic() - cached_ts) / 60.0, 1)
                _LOGGER.debug(
                    "Room '%s': sensor unavailable, using cached temp %.1f°C (age %.0fs)",
                    area_id,
                    cached_temp,
                    time.monotonic() - cached_ts,
                )
            else:
                del self._last_valid_temps[area_id]

        if current_temp is None:
            src_kind, src_entity, src_age_min = None, None, None
        # Rolling window behind the readout temperature: instruments jitter
        # between cycles (an AC's own sensor moves with its airflow); the
        # displayed value is the mean of the window, while control and
        # learning keep using the live view value. A cache fallback feeds
        # nothing: a stuck cache must not masquerade as a stable room.
        readout_smoothed: float | None = None
        window_min = float(settings.get("temp_readout_window_min", TEMP_ROLLING_WINDOW_MIN_DEFAULT))
        samples = self._readout_samples.setdefault(area_id, deque())
        if window_min <= 0 or src_kind == "cache":
            if window_min <= 0:
                samples.clear()
        elif current_temp is not None:
            now_ts = time.time()
            samples.append((now_ts, current_temp))
        if samples:
            cutoff = time.time() - window_min * 60.0
            while samples and samples[0][0] < cutoff:
                samples.popleft()
        if samples:
            readout_smoothed = round(sum(v for _, v in samples) / len(samples), 2)
        self._temp_sources_state[area_id] = {
            "temp_source": src_kind,
            "temp_source_entity": src_entity,
            "temp_source_age_min": src_age_min,
            "temp_source_details": details,
            "current_temp_smoothed": readout_smoothed,
            "sensor_suspended": {
                d["entity"]: self._frozen.reason(d["entity"]) or "" for d in details if d.get("suspended")
            },
        }

        if groups is not None:
            current_humidity = (groups.get("humidity") or {}).get("value")
        else:
            current_humidity = read_sensor_value(self.hass, room.get("humidity_sensor"), area_id, "humidity")

        return current_temp, current_temp_raw, current_humidity, has_external_sensor

    def _view_name(self, entity_id: str) -> str:
        state = self.hass.states.get(entity_id)
        if state is not None:
            return str(state.attributes.get("friendly_name") or entity_id)
        return entity_id

    def _report_group_events(self, area_id: str, settings: dict, events: list) -> None:
        """Log, notify and record group-source suspensions and revivals."""
        for kind, action, eid, reason in events:
            if action == "resume":
                dismiss_sensor_stall_notification(self.hass, eid)
                if self._activity_enabled:
                    self._activity_log.record(
                        area_id, time.time(), KIND_SENSOR, f"{self._view_name(eid)} resumed: changes again"
                    )
                _LOGGER.info("ThermalAccountant: %s source %s resumed after movement", kind, eid)
                continue
            if self._activity_enabled:
                self._activity_log.record(
                    area_id, time.time(), KIND_SENSOR, f"{self._view_name(eid)} suspended: {reason}"
                )
            _LOGGER.warning("ThermalAccountant: suspended %s source '%s': %s", kind, eid, reason)
            self._enqueue_stall_notification(
                area_id,
                eid,
                self._view_name(eid),
                reason,
                settings.get("mold_prevention_notify_targets", []),
            )

    def _enqueue_stall_notification(
        self,
        area_id: str,
        entity_id: str,
        entity_name: str,
        reason: str,
        targets: list[dict],
    ) -> None:
        now = time.time()
        title = "ThermalAccountant: sensor suspended"
        message = (
            f"{entity_name} was suspended as a temperature source in this room: {reason}. "
            "It returns automatically once it reports a change."
        )
        notification_id = sensor_stall_notification_id(entity_id)
        eligible = filter_eligible_targets(self.hass, targets)
        recipients = [str(target["entity_id"]) for target in eligible if target.get("entity_id")]
        entry = {
            "id": f"sensor_stall:{entity_id}",
            "kind": "sensor_stall",
            "source_id": entity_id,
            "title": title,
            "message": message,
            "notification_id": notification_id,
            "targets": recipients,
            "extra_data": {"tag": f"stall_{entity_id}"},
            "created_at": now,
            "persistent_created": True,
            "keep_persistent": True,
        }
        create_persistent_for_entry(self.hass, entry)
        if recipients:
            self._deliveries.enqueue(entry, now)
            self._deliveries.set_persistent_created(entry["id"], True)

    def _enqueue_mold_notification(
        self,
        area_id: str,
        area_name: str,
        targets: list[dict],
        *,
        message: str,
        title: str,
        tag_suffix: str = "risk",
    ) -> None:
        now = time.time()
        notification_id = f"thermalaccountant_mold_{area_id}_{tag_suffix}"
        eligible = filter_eligible_targets(self.hass, targets)
        recipients = [str(target["entity_id"]) for target in eligible if target.get("entity_id")]
        self._deliveries.enqueue(
            {
                "id": f"mold:{area_id}:{tag_suffix}:{int(now * 1000)}",
                "kind": "mold",
                "source_id": f"{area_id}:{tag_suffix}",
                "title": title,
                "message": message,
                "notification_id": notification_id,
                "targets": recipients,
                "extra_data": None,
                "created_at": now,
            },
            now,
        )

    def _cancel_mold_deliveries(self, area_id: str, tag_suffix: str) -> None:
        prefix = f"mold:{area_id}:{tag_suffix}:"
        for entry in self._deliveries.pending():
            if str(entry.get("id") or "").startswith(prefix):
                self._deliveries.cancel(str(entry.get("id")))

    def _ventilation_entity(self, room: dict) -> str:
        """The first ventilation entity in the group that is not suspended."""
        for eid in group_sensors(room, "ventilation"):
            if not self._frozen.is_suspended(eid):
                return eid
        return ""

    def _update_frozen_watch(
        self,
        area_id: str,
        room: dict,
        settings: dict,
        room_state: dict,
        mode: str,
        targets: TargetTemps,
        now: float | None = None,
    ) -> None:
        """Judge the controlling view's liveliness against the room's drive (opt-in).

        No timestamp catches a retained MQTT replay - it is stamped fresh. The
        physics can: a source holding its number through minutes of active
        heating or cooling while the room is measurably off target is not
        measuring. It gets suspended (the next ranked view takes over), the
        house is told once, and the source returns on its own the moment it
        moves again. Freezing *on* target is equilibrium, not a suspect.
        """
        now = time.time() if now is None else now
        ranked = [str(e) for e in (room.get("temperature_sensor"), *room.get("backup_temperature_sensors", [])) if e]
        # Revival first: a suspended instrument that moves again is trusted again.
        # Compare the same calibrated quantity the verdict was made on, so a
        # manual offset cannot masquerade as movement.
        bases: dict[str, float] = {}
        for eid in ranked:
            if self._frozen.is_suspended(eid):
                view = self._temperature_view(room, eid, "probe", False)
                if view is not None:
                    bases[eid] = view["value"]
        for _, eid in self._frozen.resume_check(bases):
            dismiss_sensor_stall_notification(self.hass, eid)
            if self._activity_enabled:
                self._activity_log.record(area_id, now, KIND_SENSOR, f"{self._view_name(eid)} resumed: changes again")
            _LOGGER.info("ThermalAccountant: temperature source %s resumed after movement", eid)

        enabled = group_switch(room, "temp", "frozen_check", settings)
        if not enabled:
            # Switching the check off must not strand a suspended source.
            for eid in ranked:
                if self._frozen.is_suspended(eid):
                    self._frozen.clear(eid)
                    dismiss_sensor_stall_notification(self.hass, eid)
            room_state["sensor_suspended"] = {}
            return

        side = mode if mode in (MODE_HEATING, MODE_COOLING) else None
        target = targets.heat if side == MODE_HEATING else targets.cool if side == MODE_COOLING else None
        events = self._frozen.update(
            area_id,
            room_state.get("temp_source_entity"),
            room_state.get("current_temp"),
            side,
            target,
            True,
            float(settings.get("sensor_frozen_minutes", SENSOR_FROZEN_MINUTES_DEFAULT)),
            now,
        )
        for _, eid, reason in events:
            if self._activity_enabled:
                self._activity_log.record(area_id, now, KIND_SENSOR, f"{self._view_name(eid)} suspended: {reason}")
            _LOGGER.warning("ThermalAccountant: suspended temperature source '%s' in room: %s", eid, reason)
            self._enqueue_stall_notification(
                area_id,
                eid,
                self._view_name(eid),
                reason,
                # ThermalAccountant's single push-recipient list (named for mold, used for all).
                settings.get("mold_prevention_notify_targets", []),
            )
        # Same-cycle visibility for the panel, including just-issued suspensions.
        room_state["sensor_suspended"] = {
            eid: info["reason"] for eid, info in self._frozen.suspended_for(ranked).items()
        }

    def _resolve_outdoor_temp(self, settings: dict) -> tuple[float | None, str]:
        """Return (temp, source) for the current cycle.

        Source is one of:
          - "sensor": primary outdoor_temp_sensor delivered a value
          - "weather": weather_entity attribute "temperature" delivered a value
          - "none": neither source available

        ``self.outdoor_temp`` remains the raw sensor reading for diagnostics;
        the result of this method is stored in ``self.outdoor_temp_effective``
        and is the canonical value all consumers (EKF, RHC, cover, heat-source,
        analytics, mold) use. EKF training is gated on a non-None effective
        temperature so the filter never trains with a degenerate fallback
        (e.g. room temp), which would cause the alpha state to drift to the
        upper bound — see #301.
        """
        if self.outdoor_temp is not None:
            return self.outdoor_temp, "sensor"

        weather_eid = settings.get("weather_entity") or ""
        if weather_eid:
            ws = self.hass.states.get(weather_eid)
            if ws is not None and ws.state not in ("unavailable", "unknown"):
                temp_attr = ws.attributes.get("temperature")
                if isinstance(temp_attr, (int, float)) and not isinstance(temp_attr, bool):
                    converted = ha_temp_to_celsius(self.hass, float(temp_attr), entity_id=weather_eid)
                    if converted is not None:
                        return converted, "weather"

        return None, "none"

    def _update_outdoor_unavailable_notification(self, settings: dict) -> None:
        """Track consecutive cycles without a valid outdoor temperature.

        After OUTDOOR_UNAVAILABLE_NOTIFY_CYCLES (default 60 ≈ 30 min) raise a
        single HA persistent notification informing the user that EKF training
        is paused. The notification clears as soon as a valid outdoor source
        returns. Suppressed entirely when the user disables it via the
        ``outdoor_unavailable_notify`` global setting.
        """
        if self.outdoor_temp_effective is not None:
            self._outdoor_unavailable_cycles = 0
            if self._outdoor_warning_sent:
                self._outdoor_warning_sent = False
                async_dismiss_notification(self.hass, OUTDOOR_UNAVAILABLE_NOTIFICATION_ID)
            return

        self._outdoor_unavailable_cycles += 1

        if self._outdoor_warning_sent:
            return
        if self._outdoor_unavailable_cycles < OUTDOOR_UNAVAILABLE_NOTIFY_CYCLES:
            return
        if not settings.get("outdoor_unavailable_notify", True):
            return

        sensor_id = settings.get("outdoor_temp_sensor") or "(not configured)"
        weather_eid = settings.get("weather_entity") or "(not configured)"
        message = (
            "ThermalAccountant gets no outdoor temperature, so learning is paused in every "
            "room until one arrives again.\n\n"
            f"• Outdoor sensor: `{sensor_id}`\n"
            f"• Weather entity: `{weather_eid}`\n\n"
            "Check that the sensor reports values, or set a weather forecast in "
            "ThermalAccountant under Settings › Sensors & data sources."
        )
        _LOGGER.warning(
            "Outdoor temperature unavailable for %d cycles — EKF learning paused",
            self._outdoor_unavailable_cycles,
        )
        async_create_notification(
            self.hass,
            message,
            title="ThermalAccountant: no outdoor temperature",
            notification_id=OUTDOOR_UNAVAILABLE_NOTIFICATION_ID,
        )
        self._outdoor_warning_sent = True

    async def _evaluate_mold_risk(
        self,
        area_id: str,
        room: dict,
        current_temp: float | None,
        current_humidity: float | None,
        settings: dict,
    ) -> tuple[str, float | None, float | None, bool, float]:
        """Evaluate mold risk for a room.

        Returns (mold_risk_level, mold_surface_rh, mold_surface_temp,
                 mold_prevention_active, mold_prevention_delta).
        """
        mold = await self._mold_manager.evaluate(
            area_id,
            _get_area_name(self.hass, area_id),
            current_temp,
            current_humidity,
            self.outdoor_temp_effective,
            settings,
            celsius_delta_to_ha_fn=lambda d: celsius_delta_to_ha(self.hass, d),  # type: ignore[misc]
            ha_temp_unit_str_fn=lambda: ha_temp_unit_str(self.hass),  # type: ignore[misc]
            can_heat=get_can_heat_cool(room, acs_can_heat=check_acs_can_heat(self.hass, room))[0],
            delivery_sink=self._enqueue_mold_notification,
            cancel_sink=self._cancel_mold_deliveries,
        )
        return (
            mold.risk_level,
            mold.surface_rh,
            mold.surface_temp,
            mold.prevention_active,
            mold.prevention_delta,
        )

    def note_override_seed(self, area_id: str) -> None:
        """Mark an override just seeded by switching the override entity on.

        Until the caller's real targets arrive (or the grace period ends) the seed
        is not evaluated: an override lifts the outdoor gate, so acting on a
        placeholder band can start the AC against it (#447). In memory only.
        """
        self._override_seeded_at[area_id] = time.monotonic()

    def clear_override_seed(self, area_id: str) -> None:
        """Forget the seed marker: the override now holds values the user chose."""
        self._override_seeded_at.pop(area_id, None)

    def is_override_seed_pending(self, area_id: str) -> bool:
        """Return True while a fresh seed is still masked (read-only, unlike the masking itself)."""
        seeded_at = self._override_seeded_at.get(area_id)
        return seeded_at is not None and time.monotonic() - seeded_at < OVERRIDE_TURN_ON_REFRESH_DELAY_S

    def _without_pending_override_seed(self, room: dict) -> dict:
        """Return *room* as if no override existed while a fresh seed is pending."""
        area_id = room.get("area_id", "unknown")
        seeded_at = self._override_seeded_at.get(area_id)
        if seeded_at is None:
            return room
        if time.monotonic() - seeded_at >= OVERRIDE_TURN_ON_REFRESH_DELAY_S:
            del self._override_seeded_at[area_id]
            return room
        return {**room, "override_heat": None, "override_cool": None, "override_until": None, "override_type": None}

    async def _async_adopt_device_setpoints(self, room: dict, settings: dict, manual_hold: bool = False) -> dict:
        """Take a setpoint changed on a device over as the room target; how long it sticks is configurable (#259).

        The value set on the device becomes the target, as with the room climate
        entity; a direct setpoint offset comes off again. The hold is the room's
        `device_override_hold_minutes` when set, else the schedule changes next.
        Every device is observed, so its last setpoint is current when the room
        opts in. Returns the room with the override applied. While *manual_hold* is
        on the observation keeps its baselines fresh, but nothing is adopted: the
        device is already doing what the person set on it, and an adopted override
        would outlive the visit (#590).
        """
        area_id = room.get("area_id", "unknown")
        climate_mode = room.get("climate_mode", "auto")
        devices = room.get("devices", [])
        full_control = bool(room.get("temperature_sensor"))
        # side -> (size of the change, new target °C); the biggest change wins
        chosen: dict[str, tuple[float, float]] = {}
        changed_on: list[str] = []
        for device in devices:
            eid = device.get("entity_id", "")
            state = self.hass.states.get(eid)
            if state is None or state.state in ("unavailable", "unknown"):
                self.device_setpoints.forget_readings(eid)
                continue
            changes = self.device_setpoints.observe(
                eid, state.state, state.attributes, *self._setpoint_tolerances(state)
            )
            offset = get_setpoint_offset(devices, eid) if full_control else 0.0
            for attr, (before, after) in changes.items():
                side = _setpoint_side(attr, state, device.get("type", ""), climate_mode)
                if side is None:
                    continue
                size = abs(after - before)
                if size > chosen.get(side, (0.0, 0.0))[0]:
                    chosen[side] = (size, ha_temp_to_celsius(self.hass, after) - offset)
                changed_on.append(eid)
        if not changed_on or manual_hold or not room.get("follow_device_setpoint", False):
            return room
        if not (settings.get("climate_control_active", True) and room.get("climate_control_enabled", True)):
            return room
        live = ((self.data or {}).get("rooms") or {}).get(area_id) or {}
        heat, cool = (chosen[side][1] if side in chosen else None for side in ("heat", "cool"))
        band = set_band_sides(band_in_force(room, live), heat, cool, climate_mode)
        if band is None:
            return room
        override = {
            "override_heat": band[0],
            "override_cool": band[1],
            "override_until": override_hold_until(self.hass, room),
            "override_type": OVERRIDE_CUSTOM,
        }
        _LOGGER.info(
            "Room '%s': setpoint changed on %s, holding %s/%s %s",
            area_id,
            ", ".join(sorted(set(changed_on))),
            band[0],
            band[1],
            device_override_hold_label(room),
        )
        await self.hass.data[DOMAIN]["store"].async_update_room(area_id, override)
        self.clear_override_seed(area_id)
        return {**room, **override}

    def _setpoint_tolerances(self, state: Any) -> tuple[float, float]:
        """Smallest setpoint change that counts, and how far a device may round a sent value.

        Half the device's step for both. Without a known step a full default step
        (0.5 °C, 1 °F) for the rounding: ThermalAccountant then sends unrounded values.
        """
        step = state.attributes.get("target_temp_step")
        try:
            step = float(step) if step is not None else None
        except (TypeError, ValueError):
            step = None
        if step and step > 0:
            return step / 2, step / 2
        default = 1.0 if ha_temp_unit_str(self.hass) == "°F" else 0.5
        return default / 2, default

    def _current_weather(self, current_temp: float | None, current_humidity: float | None) -> dict:
        """Current weather inputs for the thermal model's forecast channels.

        Indoor absolute humidity comes from the room's own temperature and
        humidity sensor; without either, the latent channels stay dark.
        """
        indoor_ratio: float | None = None
        if (
            isinstance(current_temp, (int, float))
            and not isinstance(current_temp, bool)
            and isinstance(current_humidity, (int, float))
            and not isinstance(current_humidity, bool)
        ):
            indoor_ratio = absolute_humidity_gkg(float(current_temp), float(current_humidity))
        return {
            "wind_kmh": self.outdoor_wind,
            "humidity_pct": self.outdoor_humidity,
            "precipitation_mm": self.outdoor_precip_mm,
            "precipitation_type": self.outdoor_precip_type,
            "indoor_humidity_gkg": indoor_ratio,
        }

    async def _async_process_room(self, room: dict, settings: dict, outdoor_forecast: list[dict]) -> dict:
        """Process a single room: read sensor, evaluate schedule, apply control."""
        room = self._without_pending_override_seed(room)
        area_id = room.get("area_id", "unknown")
        groups, group_events = self._sensor_groups.resolve(
            area_id, room, settings, self._previous_modes.get(area_id, MODE_IDLE)
        )
        self._report_group_events(area_id, settings, group_events)
        self._model_inputs.pop(area_id, None)
        # "Manual while occupied" (#590): the room is in someone's hands while its
        # occupancy sensors say it is used; the schedule must not fight the remote.
        manual_hold = room_manually_held(self.hass, room, time.time())
        if not room.get("is_outdoor", False):
            room = await self._async_adopt_device_setpoints(room, settings, manual_hold=manual_hold)

        current_temp, current_temp_raw, current_humidity, has_external_sensor = self._read_room_sensors(
            room, area_id, settings, groups
        )
        current_weather = self._current_weather(current_temp, current_humidity)

        # --- Outdoor room: skip all control logic ---
        if room.get("is_outdoor", False):
            await self._async_release_valves(area_id, room.get("devices", []))
            _outdoor_state = {
                "area_id": area_id,
                "current_temp": current_temp,
                "current_temp_raw": current_temp_raw,
                "current_humidity": current_humidity,
                "target_temp": None,
                "heat_target": None,
                "cool_target": None,
                "mode": MODE_IDLE,
                "heating_power": 0,
                "device_setpoint": None,
                "window_open": False,
                "override_active": False,
                "override_type": None,
                "override_heat": None,
                "override_cool": None,
                "override_until": None,
                "override_suppressed": False,
                "active_schedule_index": -1,
                "confidence": None,
                "rhc_active": False,
                "prior_rhc_active": False,
                "temp_source": "None:",
                "presence_away": False,
                "occupancy_vacant": False,
                "manual_hold": False,
                "force_off": False,
                "parked_mode": None,
                "tou_hold": None,
                "tou_hold_rule": None,
                "mold_risk_level": "ok",
                "mold_surface_rh": None,
                "mold_surface_temp": None,
                "mold_prevention_active": False,
                "mold_prevention_delta": 0,
                "shading_factor": 1.0,
                "n_observations": 0,
                "blind_position": None,
                "cover_auto_paused": False,
                "cover_forced_reason": "",
                "active_cover_schedule_index": -1,
                "q_occupancy": 0.0,
                "q_residual": 0.0,
                "active_heat_sources": None,
                "compressor_protection_active": False,
                "compressor_protection_reason": None,
                "compressor_protection_until": None,
                "setback": None,
                "coil_dry_active": False,
                "coil_dry_phase": None,
                "coil_dry_until": None,
                "coil_dry_entities": [],
                "schedule_temp_warnings": [],
                **_NO_AIR_QUALITY,
            }
            _outdoor_state.update(self._temp_sources_state.get(area_id) or {})
            _outdoor_state["sensor_groups"] = groups
            return _outdoor_state

        air_quality = self._evaluate_air_quality(area_id, room, groups)

        if has_external_sensor and group_switch(room, "temp", "auto_calibrate", settings):
            self._observe_head_offsets(
                room,
                current_temp_raw,
                truth_entity=(self._temp_sources_state.get(area_id) or {}).get("temp_source_entity"),
            )

        # --- Mold risk calculation ---
        (
            mold_risk_level,
            mold_surface_rh,
            mold_surface_temp,
            mold_prevention_active_room,
            mold_prevention_temp_delta,
        ) = await self._evaluate_mold_risk(area_id, room, current_temp, current_humidity, settings)

        # Load schedule blocks once — used for both target temp resolution and RHC lookahead.
        from .utils.schedule_utils import (
            cap_cool_only_heat,
            find_rejected_block_temps,
            get_active_schedule_entity,
            make_target_resolver,
            read_schedule_blocks,
        )

        schedule_entity_id = get_active_schedule_entity(self.hass, room)
        schedule_blocks = (
            await read_schedule_blocks(self.hass, schedule_entity_id, cache=self._schedule_blocks_cache)
            if schedule_entity_id
            else None
        )

        # Scan the whole week for unusable block temps so the panel can flag a
        # typo in a block that is not running right now (#395). Only the active
        # schedule is loaded, so a typo in a deselected schedule surfaces once
        # that schedule is picked.
        schedule_temp_warnings = find_rejected_block_temps(schedule_blocks, partial(ha_temp_to_celsius, self.hass))

        # Determine dual heat/cool target temperatures
        # Returns TargetTemps(heat, cool). None values mean "force off".
        occupancy_vacant = is_room_vacant(self.hass, room, time.time())
        targets, target_reason = self._resolve_target_temps_and_reason(
            room, settings, schedule_blocks, schedule_entity_id, room_vacant=occupancy_vacant
        )
        # Rooms that opted in move their schedule target with the electricity price; the
        # mold boost below still comes on top
        price_shift = (0.0, 0.0)
        if not target_reason:
            targets, price_shift = price_shifted(
                targets,
                time.time(),
                room,
                settings,
                self.price_signal,
                presence_away=False,
                room_vacant=occupancy_vacant,
            )

        # Time-of-Use: store-layer shaping composed into the horizon resolver
        # below and applied to the "now" targets here, so RHC and bang-bang see
        # one chain. Presence is judged exactly like the resolver's own pillar.
        presence_away = not room.get("ignore_presence", False) and self._is_presence_away(room, settings)
        # Plain (pre-TOU) target series for the segment solver's entry anchors
        # and store landmarks: same resolver pillars, no TOU, no mold delta
        # (mold still composes after TOU below, exactly as before).
        plain_resolver = make_target_resolver(
            schedule_blocks,
            room,
            settings,
            hass=self.hass,
            presence_away=presence_away,
            mold_prevention_delta=0.0,
            room_vacant=occupancy_vacant,
        )
        tou_adjust = self._tou_manager.make_adjuster(
            room,
            settings,
            room_vacant=occupancy_vacant,
            presence_away=presence_away,
            mold_active=mold_prevention_active_room and mold_prevention_temp_delta > 0,
            decay=self._tou_dynamics(area_id),
            plain_series=plain_resolver,
            outdoor_forecast=outdoor_forecast,
        )
        if tou_adjust is not None:
            targets = tou_adjust(time.time(), targets)

        # Apply mold prevention temperature delta (heating target only).
        # Safety: mold prevention overrides "off" to prevent structural damage.
        force_off = targets.heat is None and targets.cool is None
        mold_boost = 0.0
        if mold_prevention_active_room and mold_prevention_temp_delta > 0:
            mold_boost = float(mold_prevention_temp_delta) if force_off or targets.heat is not None else 0.0
            if force_off:
                eco_heat = room.get("eco_heat", room.get("eco_temp", DEFAULT_ECO_HEAT))
                eco_cool = room.get("eco_cool", DEFAULT_ECO_COOL)
                targets = TargetTemps(
                    heat=eco_heat + mold_prevention_temp_delta,
                    cool=eco_cool,
                )
                force_off = False
            elif targets.heat is not None:
                targets = TargetTemps(
                    heat=targets.heat + mold_prevention_temp_delta,
                    cool=targets.cool,
                )
        targets = TargetTemps(*cap_cool_only_heat(targets.heat, targets.cool, room.get("climate_mode", "auto")))
        # A parked climate mode stops the heating/cooling control entirely and
        # holds the room's devices in that mode instead (fan_only/dry/auto get
        # pass-through commands, off goes the plain switch-off way). A change-
        # mode tariff rule parks only when its windows have actually stopped
        # every running side (targets are off); mold prevention heat and a
        # presence-away shutdown take priority, exactly like with an "off"
        # schedule target.
        park_mode: str | None = None
        tou_hold_rule: str | None = None
        mold_wins = mold_prevention_active_room and mold_prevention_temp_delta > 0
        stored_mode = str(room.get("climate_mode", CLIMATE_MODE_AUTO))
        room_enabled = bool(room.get("climate_control_enabled", True))
        observed = self._tou_mode_holds.get(area_id)
        if not room_enabled and observed is not None:
            # Switching the room off by hand is a take-over like a mode change:
            # the rule stays out of the way for the rest of its window
            await self._async_cancel_tou_mode(area_id, room, str(observed["rid"]), float(observed["end"]))
            self._tou_mode_holds.pop(area_id, None)
        if stored_mode in CLIMATE_PARK_MODES and not mold_wins:
            park_mode = stored_mode
            targets = TargetTemps(heat=None, cool=None)
            force_off = True
        elif (
            force_off
            and room_enabled
            and not mold_wins
            and target_reason != TARGET_REASON_AWAY
            and tou_adjust is not None
        ):
            hold = tou_adjust.park(time.time())
            if hold is None:
                self._tou_mode_holds.pop(area_id, None)
            else:
                hold_mode, hold_rid, hold_end = hold
                if observed is not None and observed["mode"] != stored_mode:
                    # The room's mode was changed by hand while the rule parked
                    # it: the rule stays out of the way for this window.
                    await self._async_cancel_tou_mode(area_id, room, str(observed["rid"]), float(observed["end"]))
                    self._tou_mode_holds.pop(area_id, None)
                else:
                    park_mode = hold_mode
                    tou_hold_rule = hold_rid
                    if observed is None or observed["rid"] != hold_rid:
                        self._tou_mode_holds[area_id] = {
                            "rid": hold_rid,
                            "mode": stored_mode,
                            "enabled": room_enabled,
                            "end": hold_end,
                        }
        elif observed is not None and not force_off:
            # The rule window ended (control runs again): drop the observation
            self._tou_mode_holds.pop(area_id, None)
        target_resolver = make_target_resolver(
            schedule_blocks,
            room,
            settings,
            hass=self.hass,
            presence_away=presence_away,
            mold_prevention_delta=mold_prevention_temp_delta,
            room_vacant=occupancy_vacant,
            price_signal=self.price_signal,
            tou_adjust=tou_adjust,
        )
        # The pre-heat deadline only pre-heats for a rise of the schedule, not for the
        # target moving with the price (feature-details "Electricity Price")
        schedule_target_resolver = (
            make_target_resolver(
                schedule_blocks,
                room,
                settings,
                hass=self.hass,
                presence_away=presence_away,
                mold_prevention_delta=mold_prevention_temp_delta,
                room_vacant=occupancy_vacant,
            )
            if (
                not settings.get("tou_enabled")
                and self.price_signal is not None
                and float(room.get("price_shift") or 0.0) > 0
            )
            else None
        )

        # After a reload or restart the previous mode is unknown; seed it from what the
        # devices are doing until a cycle has actually controlled the room. The run's
        # start is unknown too: it counts as started now, so a run that began just
        # before the restart still gets its minimum run (at most one extra min run).
        seed_pending = False
        if (
            has_external_sensor
            and settings.get("climate_control_active", True)
            and room.get("climate_control_enabled", True)
            and area_id not in self._mode_seeded
            and self._previous_modes.get(area_id, MODE_IDLE) == MODE_IDLE
        ):
            seeded = infer_running_mode(self.hass, room, before=self._startup_ts)
            # A device without a usable state yet (Zigbee after a restart): ask again in
            # the next cycle, within the startup grace period of the temperature sensors.
            seed_pending = seeded is None and time.monotonic() - self._startup_ts < MAX_SENSOR_STALENESS
            if seeded not in (None, MODE_IDLE):
                self._previous_modes[area_id] = seeded
                self._mode_on_since[area_id] = time.time()
                self._idle_since.pop(area_id, None)
                if seeded == MODE_COOLING:
                    # The unit has been cooling for a while: the air already sits below the mass
                    self._rebound_tracker.seed_running(area_id)

        # --- Compute residual heat from previous cycle state ---
        system_type = room.get("heating_system_type", "")
        radiator = system_type == HEATING_SYSTEM_RADIATOR
        residual_scale = self._model_manager.get_residual_scale(area_id) if radiator else 1.0
        # Learned afterglow decay time (radiators); None uses the profile's
        residual_tau_learned = self._model_manager.get_residual_tau(area_id) if radiator else None
        q_residual = self._residual_tracker.get_q_residual(
            area_id,
            system_type,
            self._previous_modes.get(area_id, MODE_IDLE),
            residual_scale,
            residual_tau_learned,
        )
        # Heating run in progress: the controller weighs the heat it would leave if it stopped now
        heat_run = (
            self._residual_tracker.get_run_state(area_id, self._previous_modes.get(area_id, MODE_IDLE))
            if radiator
            else None
        )
        q_rebound = self._rebound_tracker.get_charge(area_id)

        # Read current cover positions for shading factor
        cover_eids: list[str] = room.get("covers", [])
        cover_pos_result = self._cover_orchestrator.read_positions(area_id, room)
        shading_factor = cover_pos_result.shading_factor

        # Read occupancy sensors for thermal model (OR logic: any sensor "on" → occupied)
        q_occupancy = 0.0
        for occ_eid in group_sensors(room, "occupancy"):
            if self._frozen.is_suspended(occ_eid):
                continue
            occ_state = self.hass.states.get(occ_eid)
            if occ_state and occ_state.state == "on":
                q_occupancy = 1.0
                break
            # unavailable/unknown/off → skip (conservative: no occupancy heat)

        # Model complexity ceiling (Settings → Model complexity): global with a
        # per-room override. Below the full level the manager builds shadow
        # models of the simpler levels and serves the best fit among them.
        self._model_manager.set_ceiling(area_id, _resolve_model_complexity(room, settings))

        # Ancillary heat sources (ovens, water heaters, dryers): live duty for the model.
        # The tracker smooths each source to its real duty between cycles; the aggregate
        # mix feeds the aggregate estimator, the per-source duties the shadow model.
        aux_room = {
            **room,
            "ancillary_sources": [
                source
                for source in (room.get("ancillary_sources") or [])
                if isinstance(source, dict) and not self._frozen.is_suspended(str(source.get("entity_id") or ""))
            ],
        }
        q_aux_mix, aux_duties = self._ancillary_tracker.read_signals(
            area_id, aux_room, self.hass.states.get, time.time()
        )
        typed_heat = self._heat_sources.read_area(area_id, current_temp_raw, settings, self.hass, time.time())
        typed_duties: list[float] = []
        typed_sources: list[tuple[str, float]] = []
        for snapshot in typed_heat.sources:
            gain = max(0.0, float(snapshot.get("zone_gain_w") or 0.0))
            if gain <= 0.0:
                continue
            nominal = max(1.0, float(snapshot.get("nominal_w") or 1000.0))
            typed_sources.append((f"thermal:{snapshot['source_id']}", nominal))
            typed_duties.append(min(1.0, gain / nominal))
        if aux_duties or typed_sources:
            sources = self._ancillary_tracker.source_list(aux_room)
            declared = [(eid, nominal) for eid, nominal, _kind in sources]
            all_sources = declared + typed_sources
            self._model_manager.ensure_src(area_id, all_sources)
            all_duties = list(aux_duties) + typed_duties
            total_nominal = sum(nominal for _eid, nominal in all_sources)
            if total_nominal > 0:
                q_aux_mix = (
                    sum(duty * nominal for duty, (_eid, nominal) in zip(all_duties, all_sources, strict=True))
                    / total_nominal
                )
            # While the room has learned nothing, plan with the declared wattage
            self._model_manager.ensure_priors(area_id, None, None, q_aux_w=total_nominal)
        # The scalar matching the active estimator's RCModel (Q_aux × q = total gain)
        q_aux = self._model_manager.effective_aux_q(area_id, q_aux_mix, (list(aux_duties) + typed_duties) or None)

        # Interior boundaries (zone graph): attach the channel identity (a door
        # contributes its open and closed channels; only the live state gets
        # temps, so the unseen state trains nothing), feed the neighbor temps to
        # learning, and hand the rollout rows. W/K nominals bridge to per-hour
        # rates through the room's effective capacitance (O1); the neighbor
        # series comes from the cycle's zone-graph trajectory when there is one.
        interior_temps: dict[str, float] = {}
        interior_rows: list[tuple[float, float, str, float | list[float]]] = []
        if self._zone_graph.edges():
            c_ref = float(room.get("c_ref_wh_per_k") or C_REF_WH_PER_K_DEFAULT)
            ntemps = self._zone_graph.neighbor_temps(area_id)
            sigs: list[tuple[str, float, str]] = []
            for edge in self._zone_graph.boundaries(area_id):
                t_j = ntemps.get(edge.edge_id)
                if t_j is None:
                    continue
                flow_delta = self._zone_graph.flow_delta_wk(edge.edge_id)
                for ch_id, g_wk, law in edge.channels():
                    g_eff = g_wk + (flow_delta if ch_id == edge.active_channel else 0.0)
                    sigs.append((ch_id, max(0.0, g_eff) / max(c_ref, 1.0), law))
                    if ch_id == edge.active_channel:
                        interior_temps[ch_id] = t_j
            self._model_manager.set_boundaries(area_id, sigs, c_ref)
            # Persisted neighbor temps (the measured-disturbance doctrine, like
            # ancillary duty): the sim-validated horizon trajectory made
            # knife-edge rooms pulse without comfort gain, so it stays a module
            # facility (zone_graph.integrate_horizon) for the coupled-cluster
            # milestone rather than feeding these rows.
            interior_rows = [
                (g0, d, law, interior_temps[ch_id])
                for ch_id, g0, law, d in self._model_manager.interior_view(area_id)
                if ch_id in interior_temps
            ]

        # Determine and apply mode with RHC controller
        controller = RHCController(
            self.hass,
            room,
            model_manager=self._model_manager,
            outdoor_temp=self.outdoor_temp_effective,
            outdoor_forecast=outdoor_forecast,
            current_weather=current_weather,
            settings=settings,
            previous_mode=self._previous_modes.get(area_id, MODE_IDLE),
            mode_on_since=self._mode_on_since.get(area_id),
            idle_since=self._idle_since.get(area_id),
            has_external_sensor=has_external_sensor,
            target_resolver=target_resolver,
            schedule_target_resolver=schedule_target_resolver,
            price_series_builder=self._tou_manager.make_price_series_builder(
                room, settings, outdoor_forecast=outdoor_forecast
            ),
            q_solar=self._current_q_solar,
            latitude=self.hass.config.latitude,
            longitude=self.hass.config.longitude,
            cloud_series=WeatherManager.extract_cloud_series(outdoor_forecast),
            q_residual=q_residual,
            heating_system_type=system_type,
            residual_scale=residual_scale,
            residual_tau=residual_tau_learned,
            heat_run=heat_run,
            shading_factor=shading_factor,
            q_occupancy=q_occupancy,
            q_aux=q_aux,
            interior=interior_rows,
            q_rebound=q_rebound,
            previous_heat_sources=self._heat_source_states.get(area_id, "none"),
            head_offsets=self._head_offsets if group_switch(room, "temp", "auto_calibrate", settings) else None,
            price_level=self._price_level_for(room),
        )
        mode, power_fraction = await controller.async_evaluate(current_temp, targets)
        prior_rhc = bool(controller.prior_path_used)

        # Compute effective single target_temp for display/history (mode + climate_mode aware)
        climate_mode = room.get("climate_mode", "auto")
        if climate_mode == CLIMATE_MODE_COOL_ONLY:
            target_temp = targets.cool
        elif climate_mode == CLIMATE_MODE_HEAT_ONLY:
            target_temp = targets.heat
        else:  # auto
            if mode == MODE_HEATING and targets.heat is not None:
                target_temp = targets.heat
            elif mode == MODE_COOLING and targets.cool is not None:
                target_temp = targets.cool
            else:
                target_temp = targets.heat if targets.heat is not None else targets.cool

        # Force idle when target resolved to "off" (presence away or schedule off)
        if force_off:
            mode = MODE_IDLE
            power_fraction = 0.0

        # Store RHC prediction forecast for analytics
        if controller.last_plan and len(controller.last_plan.temperatures) > 1:
            plan = controller.last_plan
            now_ts = time.time()
            dt_s = plan.dt_minutes * 60
            self._prediction_forecasts[area_id] = [
                {"ts": round(now_ts + i * dt_s, 1), "temp": round(t, 2)} for i, t in enumerate(plan.temperatures)
            ]
        else:
            self._prediction_forecasts.pop(area_id, None)

        # Pause climate control when any window/door is open (with configurable delays)
        window_states = self._read_window_states(room)
        virtual_window_open = not room.get("window_sensors") and self._virtual_openings.window_open(area_id)
        raw_state = self._window_manager.resolve_raw(
            area_id, window_states, self._missing_window_sensors(window_states)
        )
        if virtual_window_open:
            raw_state = True
        # Pending: sensors unavailable and no state known yet (typically right after
        # a restart).  Keep the current pause state and send no commands; update()
        # is skipped so the first real reading still counts as the first observation.
        window_pending = raw_state is None
        if raw_state is None:
            raw_open = True  # skips EKF training like an open_delay window
            window_open = self._window_manager.is_paused(area_id)
        else:
            raw_open = raw_state
            window_open = self._window_manager.update(
                area_id,
                raw_state,
                room.get("window_open_delay", 0),
                room.get("window_close_delay", 0),
            )
        # A confirmed manual window action holds the room like an open sensor
        # and releases it as soon as the session ends.
        if self._manual_actions.holds_climate(area_id):
            raw_open = True
            window_open = True
        if window_open or window_pending:
            mode = MODE_IDLE
            power_fraction = 0.0

        climate_active = settings.get("climate_control_active", True) and room.get("climate_control_enabled", True)
        # #590: while the room is in someone's hands, send no comfort commands. Mold
        # prevention is the exception — a structural risk takes the room back.
        manual_control = manual_hold and not (mold_prevention_active_room and mold_prevention_temp_delta > 0)
        climate_active = climate_active and not manual_control
        # Startup guard: Full Control room without any temperature reading yet —
        # leave devices in their current state instead of idling them.
        waiting_for_temp = has_external_sensor and self._waiting_for_first_reading(area_id)
        waiting_for_data = waiting_for_temp or window_pending
        if (
            climate_active
            and has_external_sensor
            and not waiting_for_temp
            and area_id not in self._had_valid_temp
            and area_id not in self._startup_guard_warned
        ):
            self._startup_guard_warned.add(area_id)
            _LOGGER.warning(
                "Room '%s': no temperature reading within %ds after startup, "
                "resuming control (devices stay off until the sensor reports)",
                area_id,
                MAX_SENSOR_STALENESS,
            )

        # Read device temperature limits for dynamic boost targets
        trv_max_temps: list[float] = []
        # The highest proportional heating setpoint each device actually gets (#396), for the display (#507)
        trv_caps: list[float] = []
        for eid in get_trv_eids(room.get("devices", [])):
            st = self.hass.states.get(eid)
            if st and st.attributes.get("max_temp") is not None:
                trv_max_temps.append(ha_temp_to_celsius(self.hass, st.attributes["max_temp"]))
            if (cap := boost_cap_ha(self.hass, st)) is not None:
                trv_caps.append(ha_temp_to_celsius(self.hass, cap))
        device_max_temp = min(trv_max_temps) if trv_max_temps else None

        ac_min_temps: list[float] = []
        ac_max_temps: list[float] = []
        ac_caps: list[float] = []
        for eid in get_ac_eids(room.get("devices", [])):
            st = self.hass.states.get(eid)
            if st:
                if st.attributes.get("min_temp") is not None:
                    ac_min_temps.append(ha_temp_to_celsius(self.hass, st.attributes["min_temp"]))
                if st.attributes.get("max_temp") is not None:
                    ac_max_temps.append(ha_temp_to_celsius(self.hass, st.attributes["max_temp"]))
            if (cap := boost_cap_ha(self.hass, st)) is not None:
                ac_caps.append(ha_temp_to_celsius(self.hass, cap))
        device_min_temp = max(ac_min_temps) if ac_min_temps else None
        ac_device_max_temp = min(ac_max_temps) if ac_max_temps else None

        # Exclude TRVs currently being valve-protection-cycled from normal control
        cycling_eids = {
            eid for eid in get_trv_eids(room.get("devices", [])) if self._valve_manager.is_entity_cycling(eid)
        }

        # Heat source orchestration: smart routing for rooms with both TRVs and ACs
        heat_source_plan = None
        if (
            room.get("heat_source_orchestration", False)
            and mode == MODE_HEATING
            and has_external_sensor
            and get_trv_eids(room.get("devices", []))
            and get_ac_eids(room.get("devices", []))
        ):
            heat_source_plan = evaluate_heat_sources(
                room_config=room,
                mode=mode,
                power_fraction=power_fraction,
                current_temp=current_temp,
                target_temp=controller.direct_target(mode, targets.heat) if targets.heat is not None else None,
                outdoor_temp=self.outdoor_temp_effective,
                previous_active_sources=self._heat_source_states.get(area_id, "none"),
                hass=self.hass,
                price_level=self._price_level_for(room),
            )
            if heat_source_plan is not None:
                self._heat_source_states[area_id] = heat_source_plan.active_sources
            else:
                # Orchestrator returned None (e.g. missing current/target temp).
                # The non-orchestrated async_apply path commands all devices,
                # so clear stale state to prevent the master-demand filter
                # from acting on a previous orchestration decision.
                self._heat_source_states.pop(area_id, None)
        else:
            # Orchestration not active for this room — remove stale state
            # so re-enabling starts fresh.
            self._heat_source_states.pop(area_id, None)

        # Compressor group constraints
        all_device_eids = get_all_entity_ids(room.get("devices", []))
        compressor_forced_on: set[str] = set()
        compressor_forced_off: set[str] = set()
        compressor_protection_reason: str | None = None
        compressor_protection_until: float | None = None

        # With a plan only devices with an active command run. Everything else is
        # parked, also a device the plan leaves out altogether (unknown state,
        # AC below its minimum outdoor temperature): async_apply never touches it.
        plan_parked_eids: set[str] = set()
        plan_unlisted_eids: set[str] = set()
        if heat_source_plan is not None and mode == MODE_HEATING:
            plan_parked_eids = set(all_device_eids) - {cmd.entity_id for cmd in heat_source_plan.commands if cmd.active}
            plan_unlisted_eids = set(all_device_eids) - {cmd.entity_id for cmd in heat_source_plan.commands}
        # Heat only with thermostats: the ACs sit the heating run out like parked devices (#476).
        sitting_out: set[str] = set()
        if mode == MODE_HEATING and ac_heating_excluded(room):
            sitting_out = set(get_ac_eids(room.get("devices", [])))
            plan_parked_eids |= sitting_out

        if all_device_eids and climate_active and not window_open and not force_off:
            for eid in all_device_eids:
                if self._compressor_manager.get_group_for_entity(eid) is None:
                    continue
                if eid in sitting_out:
                    if self._compressor_manager.check_must_stay_active(eid):
                        compressor_forced_on.add(eid)
                elif mode != MODE_IDLE:
                    if not self._compressor_manager.check_can_activate(eid):
                        compressor_forced_off.add(eid)
                    else:
                        enforced = self._compressor_manager.get_enforced_action(eid)
                        if enforced is not None and enforced != "idle":
                            if (mode == MODE_HEATING and enforced == "cool") or (
                                mode == MODE_COOLING and enforced == "heat"
                            ):
                                compressor_forced_off.add(eid)
                    # The room still heats, but the heat-source plan parks this
                    # device: for the compressor that is a stop like any other.
                    if eid in plan_parked_eids and self._compressor_manager.check_must_stay_active(eid):
                        compressor_forced_on.add(eid)
                else:
                    if self._compressor_manager.check_must_stay_active(eid):
                        compressor_forced_on.add(eid)

            # Exposed for the UI (#compressor-protection-visibility). Must be
            # captured here, before the "fully blocked" branch below clears
            # compressor_forced_off — otherwise a room idled entirely by the
            # shared-compressor guard would silently look like a normal idle.
            protection_left = 0.0
            if compressor_forced_off:
                compressor_protection_reason = "min_off"
                protection_left = max(self._compressor_manager.min_off_left(e) for e in compressor_forced_off)
            elif compressor_forced_on:
                compressor_protection_reason = "min_run"
                protection_left = max(self._compressor_manager.min_run_left(e) for e in compressor_forced_on)
            if protection_left > 0:
                compressor_protection_until = time.time() + protection_left

            # In cooling mode only ACs can cool, so TRVs must not prevent the IDLE
            # transition when all cooling-capable devices are blocked.  In heating
            # mode both TRVs and ACs can contribute, so the full device set applies.
            _mode_relevant_eids = (
                set(get_ac_eids(room.get("devices", [])))
                if mode == MODE_COOLING
                else set(all_device_eids) - sitting_out
            )
            if compressor_forced_off and _mode_relevant_eids and compressor_forced_off >= _mode_relevant_eids:
                mode = MODE_IDLE
                power_fraction = 0.0
                compressor_forced_off.clear()

        # --- Residual heat transition tracking ---
        # After compressor constraints may have changed mode to IDLE.
        # The learner runs first: the tracker forgets the stop once heating restarts.
        sample = self._residual_learner.step(
            area_id,
            model=self._model_manager.get_model(area_id),
            system_type=system_type if radiator else "",
            mode=mode,
            current_temp=current_temp_raw,
            T_outdoor=self.outdoor_temp_effective,
            dt_minutes=UPDATE_INTERVAL / 60.0,
            minutes_since_stop=self._residual_tracker.minutes_since_stop(area_id),
            run_minutes=self._residual_tracker.last_run_minutes(area_id),
            run_power=self._residual_tracker.last_run_power(area_id),
            q_solar=self._current_q_solar * shading_factor,
            q_occupancy=q_occupancy,
            q_aux=q_aux,
            # Only an undisturbed afterglow of ThermalAccountant's own run, measured by the room sensor
            disturbed=(
                window_open
                or raw_open
                or not climate_active
                or not has_external_sensor
                or room.get("is_outdoor", False)
                or area_id in settings.get("learning_disabled_rooms", [])
                or check_acs_can_heat(self.hass, room)
                # A min-run hold keeps a device running while the room reads idle
                or bool(compressor_forced_on)
            ),
            tau_minutes=residual_tau_learned,
        )
        if sample is not None:
            # The scale sample is measured against the current decay time; a new decay time
            # then rescales it so the learned total heat stays (update_residual_tau)
            self._model_manager.update_residual_scale(area_id, sample)
            tau_sample = self._residual_learner.take_tau_sample(area_id)
            if tau_sample is not None:
                self._model_manager.update_residual_tau(area_id, tau_sample, residual_tau(system_type))
            _LOGGER.debug(
                "Room '%s': residual heat sample %.2f (decay %s min), learned scale %.2f, decay %.1f min",
                area_id,
                sample,
                tau_sample,
                self._model_manager.get_residual_scale(area_id),
                residual_tau(system_type, self._model_manager.get_residual_tau(area_id)),
            )
        if climate_active and system_type:
            # A radiator's stored heat follows how long it ran, not the commanded pf: a TRV
            # with a boosted setpoint opens fully from a low pf on, and many never report
            # hvac_action. Its runs count at full power; the learned scale covers the rest.
            residual_pf = 1.0 if radiator and mode == MODE_HEATING else power_fraction
            self._residual_tracker.update(
                area_id,
                mode,
                residual_pf,
                self._previous_modes.get(area_id, MODE_IDLE),
                q_residual=q_residual,
            )

        # AC evaporator drying: bounded fan run after cooling.  Runs even under
        # window pause and force_off — the coordinator already bypasses the
        # compressor timers on those paths, and that is exactly when the coil
        # would otherwise sit wet for hours.  Deliberately before the
        # climate_active / waiting_for_data chain and not inside its else
        # branch: the manager must also run when nothing may be commanded, so
        # it can end phases and hold the pending fan restore.
        coil_dry = await self._coil_dry_manager.async_process_room(
            area_id=area_id,
            room=room,
            settings=settings,
            mode=mode,
            commandable=climate_active and not waiting_for_data,
            compressor_forced_on=compressor_forced_on,
            compressor_forced_off=compressor_forced_off,
            exclude_eids=cycling_eids,
            force_off=force_off,
            can_activate=self._compressor_manager.check_can_activate,
        )

        switch_off = area_id in self._rooms_to_switch_off and self._take_room_switch_off(area_id, climate_active)
        if switch_off:
            self._rooms_switched_off.add(area_id)
        elif climate_active:
            self._rooms_switched_off.discard(area_id)
        if not climate_active:
            # Climate control disabled — do NOT send commands. A pinned valve is handed back
            # all the same, or the TRV could not regulate on its own.
            mode = MODE_IDLE
            power_fraction = 0.0
            if switch_off:
                await self._async_switch_devices_off(area_id, room.get("devices", []), targets)
            # The room target would make a TRV switched off or to min_temp heat on by itself
            await self._async_release_valves(
                area_id, room.get("devices", []), hand_back=area_id not in self._rooms_switched_off
            )
        elif waiting_for_data:
            mode = MODE_IDLE
            power_fraction = 0.0
            _LOGGER.debug(
                "Room '%s': waiting for first temperature reading or window state, skipping device control",
                area_id,
            )
        else:
            if not seed_pending:
                self._mode_seeded.add(area_id)
            if park_mode is not None and park_mode != CLIMATE_MODE_OFF:
                # Parked: the devices hold the pass-through HVAC mode and
                # no temperature commands go out this cycle.
                mode = CLIMATE_PARK_MODE_TO_LIVE[park_mode]
                power_fraction = 0.0
                await self._async_park_room(
                    area_id,
                    room.get("devices", []),
                    park_mode,
                    targets,
                    exclude_eids=cycling_eids | coil_dry.controlled_eids,
                )
            else:
                try:
                    await controller.async_apply(
                        mode,
                        targets,
                        power_fraction=power_fraction,
                        current_temp=current_temp,
                        exclude_eids=cycling_eids | coil_dry.controlled_eids,
                        heating_boost_target=device_max_temp,
                        ac_heating_boost_target=ac_device_max_temp,
                        cooling_boost_target=device_min_temp,
                        heat_source_plan=heat_source_plan,
                        compressor_forced_on=compressor_forced_on or None,
                        compressor_forced_off=compressor_forced_off or None,
                        force_off=force_off,
                    )
                except Exception:  # noqa: BLE001
                    _LOGGER.warning(
                        "Room '%s': climate service call failed",
                        area_id,
                        exc_info=True,
                    )
            # Update compressor group member states (always, even after failed apply)
            for eid in all_device_eids:
                if self._compressor_manager.get_group_for_entity(eid) is None:
                    continue
                if eid in cycling_eids:
                    continue
                if eid in compressor_forced_off:
                    self._compressor_manager.update_member(eid, False)
                elif eid in compressor_forced_on:
                    # Verify device is actually running before tracking as active.
                    # If user manually turned it off, respect that.
                    dev_state = self.hass.states.get(eid)
                    actually_on = (
                        dev_state is not None
                        and dev_state.state
                        not in (
                            "off",
                            "unavailable",
                            "unknown",
                        )
                    ) or self._compressor_manager.recently_started(eid, COMPRESSOR_STATE_SETTLE_SECONDS)
                    self._compressor_manager.update_member(eid, actually_on)
                elif eid in coil_dry.compressor_active_eids:
                    # coil_dry_mode="dry" really runs the compressor
                    self._compressor_manager.update_member(eid, True)
                elif eid in plan_parked_eids:
                    # A listed device is stopped by the plan; one the plan leaves out
                    # keeps whatever it was doing, so it counts when it really runs.
                    dev_state = self.hass.states.get(eid)
                    runs = eid in plan_unlisted_eids and dev_state is not None and dev_state.state in _COMPRESSOR_STATES
                    self._compressor_manager.update_member(eid, runs)
                elif mode != MODE_IDLE and mode != MODE_FAN:
                    # A fan-only park never runs the compressor; dry and the
                    # device's own auto may, like a run.
                    self._compressor_manager.update_member(eid, True)
                else:
                    self._compressor_manager.update_member(eid, False)

        # --- Cover/blind automatic control ---
        has_override = is_override_active(room)
        cover_result = await self._cover_orchestrator.async_process(
            area_id=area_id,
            room=room,
            targets=targets,
            mode=mode,
            current_temp=current_temp,
            outdoor_temp=self.outdoor_temp_effective,
            q_solar=self._current_q_solar,
            predicted_peak_temp=controller.predicted_peak_temp,
            has_override=has_override,
            window_open=raw_open,
        )

        # Track valve actuation during normal heating (skip excluded entities)
        if mode == MODE_HEATING:
            excluded = set(room.get("valve_protection_exclude", []))
            heating_eids = [eid for eid in get_trv_eids(room.get("devices", [])) if eid not in excluded]
            self._valve_manager.record_heating(heating_eids)

        rhc_active = False
        if has_external_sensor:
            try:
                _acs_heat = check_acs_can_heat(self.hass, room)
                _ch, _cc = get_can_heat_cool(
                    room,
                    self.outdoor_temp_effective,
                    settings.get("outdoor_cooling_min", DEFAULT_OUTDOOR_COOLING_MIN),
                    settings.get("outdoor_heating_max", DEFAULT_OUTDOOR_HEATING_MAX),
                    acs_can_heat=_acs_heat,
                    override_active=is_override_active(room),
                )
                _T_out = (
                    self.outdoor_temp_effective
                    if self.outdoor_temp_effective is not None
                    else DEFAULT_OUTDOOR_TEMP_FALLBACK
                )
                rhc_active = is_rhc_active(
                    self._model_manager,
                    area_id,
                    _ch,
                    _cc,
                    current_temp or 20.0,
                    _T_out,
                    settings=settings,
                    room_sides=get_can_heat_cool(room, acs_can_heat=_acs_heat),
                )
            except Exception:  # noqa: BLE001
                rhc_active = False

        display_mode, display_pf = await self._observe_and_train(
            area_id=area_id,
            room=room,
            settings=settings,
            current_temp_raw=current_temp_raw,
            mode=mode,
            power_fraction=power_fraction,
            window_open=window_open,
            raw_open=raw_open,
            q_residual=q_residual,
            shading_factor=shading_factor,
            q_occupancy=q_occupancy,
            q_aux=q_aux_mix,
            aux_duties=aux_duties,
            interior_temps=interior_temps or None,
            q_rebound=q_rebound,
            has_external_sensor=has_external_sensor,
            heat_source_plan=heat_source_plan,
            climate_active=climate_active,
            coil_dry_skip_training=coil_dry.skip_ekf_training,
            compressor_held=compressor_forced_on,
            current_weather=current_weather,
        )

        room_state = self._build_room_state_dict(
            area_id=area_id,
            room=room,
            settings=settings,
            current_temp=current_temp,
            current_temp_raw=current_temp_raw,
            current_humidity=current_humidity,
            target_temp=target_temp,
            direct_target=controller.direct_target(mode, target_temp) if target_temp is not None else None,
            preheat=controller.preheat if controller.preheat and controller.preheat["mode"] == mode else None,
            setback=controller.setback_display(),
            targets=targets,
            schedule_temp_warnings=schedule_temp_warnings,
            display_mode=display_mode,
            display_pf=display_pf,
            heat_source_plan=heat_source_plan,
            device_max_temp=device_max_temp,
            ac_device_max_temp=ac_device_max_temp,
            boost_caps=(min(trv_caps) if trv_caps else None, min(ac_caps) if ac_caps else None),
            device_min_temp=device_min_temp,
            has_external_sensor=has_external_sensor,
            window_open=window_open,
            presence_away=presence_away,
            occupancy_vacant=occupancy_vacant,
            manual_hold=manual_control,
            force_off=force_off,
            mode=mode,
            power_fraction=power_fraction,
            mold_risk_level=mold_risk_level,
            mold_surface_rh=mold_surface_rh,
            mold_surface_temp=mold_surface_temp,
            mold_prevention_active_room=mold_prevention_active_room,
            mold_prevention_temp_delta=mold_prevention_temp_delta,
            target_reason=target_reason,
            mold_boost=mold_boost,
            price_shift=price_shift,
            shading_factor=shading_factor,
            q_occupancy=q_occupancy,
            q_aux=q_aux,
            # Radiators only. Heating: what stopping now would leave behind; otherwise the
            # afterglow released now
            q_residual=(
                0.0
                if not radiator
                else compute_residual_heat(
                    0.0, system_type, heat_run[1], heat_run[0], residual_scale, residual_tau_learned
                )
                if mode == MODE_HEATING and heat_run is not None
                else 0.0
                if mode == MODE_HEATING
                else q_residual
            ),
            cover_eids=cover_eids,
            cover_result=cover_result,
            rhc_active=rhc_active or prior_rhc,
            prior_rhc_active=prior_rhc,
            compressor_protection_reason=compressor_protection_reason,
            compressor_protection_until=compressor_protection_until,
            coil_dry=coil_dry,
        )
        room_state.update(air_quality)
        room_state["sensor_groups"] = groups
        room_state.update(self._temp_sources_state.get(area_id) or {})
        self._update_frozen_watch(area_id, room, settings, room_state, mode, targets)
        # Parked room mode (user's climate_mode or a change-mode rule) and the
        # rule-driven hold the climate entity and hints report.
        room_state["parked_mode"] = park_mode
        room_state["tou_hold"] = park_mode if tou_hold_rule is not None else None
        room_state["tou_hold_rule"] = tou_hold_rule
        if self._activity_enabled:
            room_state["rhc_plan"] = self._serialize_rhc_plan(controller.last_plan)

        # Daily joules ledger (diagnostic): the model's energy in vs. out and
        # the conservation residual, readable by the panel's analytics view.
        room_state["energy_ledger"] = self._energy_ledger.snapshot(area_id)
        return room_state

    def heat_sources_snapshot(self) -> dict[str, Any]:
        snapshot = self._heat_sources.snapshot()
        snapshot["gas_ledger"] = self._heat_sources.gas.snapshot()
        snapshot["sync"] = self._config_sync.snapshot()
        return snapshot

    def thermal_delivery_snapshot(self) -> dict[str, dict[str, Any]]:
        """Current delivered thermal watts by room for electrical estimation."""
        return {area: dict(value) for area, value in self._thermal_delivery.items()}

    # ------------------------------------------------------------ savings

    def savings_snapshot(self, now: float | None = None) -> dict[str, Any]:
        """Lifetime savings against a plain day/night thermostat."""
        return self._savings.snapshot(now)

    def _electric_cost_per_kwh(self, settings: dict[str, Any]) -> float | None:
        """Current effective $/input-kWh for grid or an active extra tier."""
        snap = self._tou_manager.snapshot()
        if snap.get("enabled"):
            rate = snap.get("rate")
            rate_value = float(rate) if isinstance(rate, (int, float)) and not isinstance(rate, bool) else None
            cost = tou_cost_for_tier(str(snap.get("tier") or TOU_TIER_UNKNOWN), settings, rate_value)
            if cost is not None:
                return float(cost)
        if _any_known_cost(settings):
            return float(energy_cost_reference(settings))
        return None

    @staticmethod
    def _fuel_price(
        settings: dict[str, Any],
        specs: dict[str, Any],
        mode: str,
        t_out: float,
    ) -> float | None:
        """Typed fuel cost ($/input-kWh) when the active fuel burns, else None."""
        if mode == "heat":
            heat_fuel, aux_fuel = _active_heat_fuels(specs)
            fuel = heat_fuel if heat_fuel in _FUEL_BURNING else None
            if fuel is None and aux_fuel in _FUEL_BURNING and t_out <= _aux_cutoff_c(specs):
                fuel = aux_fuel
        else:
            cool_fuel = _active_cool_fuel(specs)
            fuel = cool_fuel if cool_fuel in _FUEL_BURNING else None
        if fuel is None:
            return None
        costs = settings.get("fuel_costs")
        if not isinstance(costs, dict):
            return None
        value = costs.get(fuel)
        if isinstance(value, bool) or not isinstance(value, (int, float)):
            return None
        return float(value)

    @classmethod
    def _thermal_cost(
        cls,
        settings: dict[str, Any],
        specs: dict[str, Any],
        mode: str,
        thermal_wh: float,
        t_out: float | None,
        t_hot: float,
        electric_price: float | None,
    ) -> float | None:
        """Cost of *thermal_wh* delivered at the current efficiency and price."""
        if thermal_wh <= 0.0:
            return 0.0
        if t_out is None:
            return None
        eta = _efficiency_at(float(t_out), specs, float(t_hot), mode)
        if not math.isfinite(eta) or eta <= 0.0:
            return None
        price = cls._fuel_price(settings, specs, mode, float(t_out))
        if price is None:
            price = electric_price
        if price is None:
            return None
        return thermal_wh / eta / 1000.0 * float(price)

    def _sample_savings(
        self,
        room_states: dict[str, dict[str, Any]],
        rooms: dict[str, dict[str, Any]],
        settings: dict[str, Any],
        now: float,
    ) -> None:
        """Accumulate this cycle's actual spend and the plain thermostat baseline."""
        if not settings.get("climate_control_active", True):
            self._savings.clear_baseline()
            return
        t_out = self.outdoor_temp_effective
        if t_out is None:
            self._savings.clear_baseline()
            return
        electric_price = self._electric_cost_per_kwh(settings)
        if electric_price is None and not _any_known_cost(settings):
            self._savings.clear_baseline()
            return
        dt_h = UPDATE_INTERVAL / 3600.0
        dt_min = UPDATE_INTERVAL / 60.0
        hour = time.localtime(now).tm_hour
        total_actual = 0.0
        total_baseline = 0.0
        valid = False
        seen_areas: set[str] = set()

        for area_id, state in room_states.items():
            room = rooms.get(area_id)
            if not isinstance(room, dict) or room.get("is_outdoor"):
                continue
            if not room.get("climate_control_enabled", True):
                continue
            if str(room.get("climate_mode") or "auto") not in CLIMATE_CONTROL_MODES:
                continue
            if not room.get("devices"):
                continue
            current_temp = state.get("current_temp")
            if not isinstance(current_temp, (int, float)) or isinstance(current_temp, bool):
                continue
            seen_areas.add(area_id)
            model = self._model_manager.get_model(area_id)
            c_ref = float(room.get("c_ref_wh_per_k") or C_REF_WH_PER_K_DEFAULT)

            # Same weather, gains and shading for both sides; only the control differs.
            prev = self._savings.get_baseline(area_id)
            base_temp = float(prev["temp"]) if prev else float(current_temp)
            base_mode = str(prev.get("mode") or "") if prev else ""
            target_heat, target_cool = baseline_targets(room, hour)
            shading = state.get("shading_factor")
            shading_value = (
                float(shading) if isinstance(shading, (int, float)) and not isinstance(shading, bool) else 1.0
            )
            occupancy = state.get("q_occupancy")
            occupancy_value = (
                float(occupancy) if isinstance(occupancy, (int, float)) and not isinstance(occupancy, bool) else 0.0
            )
            q_aux = state.get("q_aux")
            q_aux_value = float(q_aux) if isinstance(q_aux, (int, float)) and not isinstance(q_aux, bool) else 0.0
            new_temp, new_mode, baseline_q = simulate_thermostat(
                model,
                temp=base_temp,
                t_out=t_out,
                dt_minutes=dt_min,
                target_heat=target_heat,
                target_cool=target_cool,
                on_mode=base_mode,
                q_solar=self._current_q_solar * shading_value,
                q_occupancy=occupancy_value,
                q_aux=q_aux_value,
            )
            self._savings.set_baseline(area_id, new_temp, new_mode)

            baseline_cost: float | None = 0.0
            if baseline_q != 0.0:
                b_mode = "heat" if baseline_q > 0.0 else "cool"
                b_target = target_heat if b_mode == "heat" else target_cool
                baseline_cost = self._thermal_cost(
                    settings,
                    baseline_specs(room, settings, b_mode),
                    b_mode,
                    abs(baseline_q) * c_ref * dt_h,
                    t_out,
                    float(b_target if b_target is not None else new_temp),
                    electric_price,
                )

            actual_cost: float | None = 0.0
            delivery = self._thermal_delivery.get(area_id) or {}
            delivery_mode = delivery.get("mode")
            if delivery_mode in (MODE_HEATING, MODE_COOLING):
                delivered = delivery.get("delivered_w")
                delivered_raw = (
                    float(delivered) if isinstance(delivered, (int, float)) and not isinstance(delivered, bool) else 0.0
                )
                if delivered_raw > 0.0:
                    a_mode = "heat" if delivery_mode == MODE_HEATING else "cool"
                    a_target = state.get("target_temp")
                    a_hot = (
                        float(a_target)
                        if isinstance(a_target, (int, float)) and not isinstance(a_target, bool)
                        else float(current_temp)
                    )
                    actual_cost = self._thermal_cost(
                        settings,
                        actual_specs(room, settings, a_mode, state.get("active_heat_sources")),
                        a_mode,
                        delivered_raw * c_ref * dt_h,
                        t_out,
                        a_hot,
                        electric_price,
                    )
            if baseline_cost is None or actual_cost is None:
                continue
            total_actual += actual_cost
            total_baseline += baseline_cost
            valid = True

        self._savings.prune_baseline(seen_areas)
        if valid:
            self._savings.record(now, total_actual, total_baseline)

    def _energy_ledger_sample(
        self,
        area_id: str,
        room: dict,
        ekf_mode: str | None,
        ekf_pf: float,
        q_aux: float,
        t_room: float | None,
        t_prev: float | None,
        shading_factor: float | None,
        q_occupancy: float,
        interior_temps: dict[str, float] | None,
        weather: dict | None = None,
    ) -> None:
        """Integrate the model's flows for this cycle as Wh (plan §B6).

        Device delivery is the commanded share of the served model's capacity
        (with level-5 capacity/settling applied), gains come from the EKF's own
        solar/occupancy/aux terms, envelope loss from its alpha, and interior
        exchange from the same channel regressors the filter learns.
        """
        self._thermal_delivery[area_id] = {}
        try:
            model = self._model_manager.get_model(area_id)
            c_ref = float(room.get("c_ref_wh_per_k") or C_REF_WH_PER_K_DEFAULT)
            dt_h = UPDATE_INTERVAL / 3600.0
            t_out = self.outdoor_temp_effective
            delivered = 0.0
            if ekf_mode in (MODE_HEATING, MODE_COOLING) and t_out is not None:
                raw = (ekf_pf * model.Q_heat) if ekf_mode == MODE_HEATING else (ekf_pf * model.Q_cool)
                ceiling = model.delivered_heat_w(t_out) if ekf_mode == MODE_HEATING else model.delivered_cool_w(t_out)
                capped = min(raw, ceiling)
                age = self._ekf_training.run_age(area_id)
                eff = capped * model.settling_factor(capped if ekf_mode == MODE_HEATING else -capped, age)
                delivered = eff if ekf_mode == MODE_HEATING else -eff
            self._thermal_delivery[area_id] = {
                "mode": ekf_mode if ekf_mode in (MODE_HEATING, MODE_COOLING) else None,
                "delivered_w": abs(delivered),
            }
            aux_term = model.Q_aux * q_aux
            solar_term = model.Q_solar * self._current_q_solar * (shading_factor if shading_factor is not None else 0.0)
            occ_term = model.Q_occupancy * q_occupancy
            weather_term = (
                model.weather_drive(float(t_room), float(t_out), weather)
                if weather and isinstance(t_room, (int, float)) and t_out is not None
                else 0.0
            )
            gains = (aux_term + solar_term + occ_term + weather_term) * c_ref
            interior = 0.0
            if interior_temps and t_room is not None:
                for ch_id, g0, law, delta in self._model_manager.interior_view(area_id):
                    t_j = interior_temps.get(ch_id)
                    if isinstance(t_j, (int, float)):
                        interior += (g0 + delta) * interior_regressor(t_j - t_room, law) * c_ref
            now = time.time()
            envelope_w = None
            if isinstance(t_room, (int, float)) and isinstance(t_out, (int, float)):
                envelope_w = model.U * c_ref * (float(t_room) - float(t_out))
            vent_entity = room.get("ventilation_entity")
            vent_on = bool(vent_entity and self._ventilation.is_running(vent_entity))
            self._opportunities.record_cycle(
                area_id,
                now=now,
                dt_h=dt_h,
                mode=ekf_mode or "",
                t_room=t_room,
                t_out=t_out,
                envelope_w=envelope_w,
                solar_w=solar_term * c_ref,
                vent_on=vent_on,
            )
            self._opportunities.record_delivery(area_id, now, dt_h, delivered)
            self._energy_ledger.sample(
                area_id,
                now=now,
                dt_h=dt_h,
                c_ref_wh_k=c_ref,
                t_room=t_room,
                t_prev=t_prev,
                t_outdoor=t_out,
                alpha_per_h=model.U,
                delivered_wh_per_h=delivered,
                gains_wh_per_h=gains,
                interior_wh_per_h=interior,
            )
        except Exception:  # noqa: BLE001
            _LOGGER.debug("Energy ledger sample failed for %s", area_id, exc_info=True)

    def _note_model_inputs(
        self,
        area_id: str,
        ekf_mode: str | None,
        ekf_pf: float,
        shading_factor: float | None,
        q_residual: float,
        q_occupancy: float,
        q_rebound: float | None = None,
        q_aux: float = 0.0,
    ) -> None:
        """Keep the inputs the EKF learned from this cycle for the history (analytics backtest).

        The history's heating_power is the commanded share; the model learns from the delivered
        one (and from the sun behind the covers), so a backtest needs these to judge the model.
        """
        if ekf_mode not in (MODE_HEATING, MODE_COOLING, MODE_IDLE):
            self._model_inputs.pop(area_id, None)
            return
        sign = 1.0 if ekf_mode == MODE_HEATING else -1.0 if ekf_mode == MODE_COOLING else 0.0
        self._model_inputs[area_id] = {
            "model_power": round(sign * ekf_pf, 3),
            "model_solar": round(self._current_q_solar * (shading_factor if shading_factor is not None else 0.0), 3),
            "model_residual": round(q_residual, 3),
            "model_occupancy": q_occupancy,
            "model_rebound": round(q_rebound, 3) if q_rebound is not None else 0.0,
            # The scalar duty matching the active estimator's Q_aux (aggregate or beta-weighted)
            "model_aux": round(q_aux, 3),
        }

    async def _observe_and_train(
        self,
        *,
        area_id: str,
        room: dict,
        settings: dict,
        current_temp_raw: float | None,
        mode: str,
        power_fraction: float,
        window_open: bool,
        raw_open: bool,
        q_residual: float,
        shading_factor: float | None,
        q_occupancy: float,
        q_aux: float = 0.0,
        aux_duties: list[float] | None = None,
        interior_temps: dict[str, float] | None = None,
        has_external_sensor: bool,
        heat_source_plan: Any | None,
        q_rebound: float | None = None,
        climate_active: bool,
        coil_dry_skip_training: bool = False,
        compressor_held: set[str] | None = None,
        current_weather: dict | None = None,
    ) -> tuple[str, float]:
        """Observe device state, train EKF, compute display mode.

        Returns (display_mode, display_pf).
        """
        # Energy ledger needs the pre-cycle temperature; process() overwrites it.
        ledger_prev_temp = self._ekf_training.last_temps.get(area_id)
        # observed_mode/observed_pf: only populated when climate control is off
        observed_mode: str | None = None
        observed_pf = 0.0

        if not climate_active:
            # Climate control disabled (learn-only) — observe device state
            # for training and display.
            observed_mode, observed_pf = self._observe_device_action(room)
            if observed_mode is None and self._devices_lack_hvac_action(room):
                # No hvac_action on any device — fall back to temp-vs-setpoint
                # inference for approximate training (better than skipping).
                # Don't infer for other None reasons (conflicts, unavailable).
                inferred = self._infer_device_mode(room)
                observed_mode = inferred
                observed_pf = 1.0 if inferred != MODE_IDLE else 0.0
            if observed_mode is not None and observed_mode != MODE_IDLE:
                _LOGGER.debug(
                    "Room '%s': device self-regulating (%s), using for training",
                    area_id,
                    observed_mode,
                )

        # For Managed Mode rooms, observe actual device state for display + training.
        # The controller's mode is "intent" (device told to heat), but the device
        # self-regulates and may be idle at setpoint.  See #69.
        managed_display_mode: str | None = None
        managed_display_pf = 0.0
        if climate_active and not has_external_sensor:
            obs_mode, obs_pf = self._observe_device_action(room)
            if obs_mode is not None:
                managed_display_mode = obs_mode
                managed_display_pf = obs_pf
            else:
                managed_display_mode = self._infer_device_mode(room)
                managed_display_pf = 1.0 if managed_display_mode != MODE_IDLE else 0.0

        # Determine mode for EKF training: use observed device state when
        # ThermalAccountant doesn't directly control the device (see #36, #69).
        if climate_active:
            if has_external_sensor:
                # Full Control: controller's commanded mode is truth
                ekf_mode: str | None = mode
                ekf_pf = power_fraction
                # When heat source orchestration is active, adjust ekf_pf to
                # reflect the actual power delivered (not all devices may be
                # heating).
                if heat_source_plan is not None and heat_source_plan.commands:
                    ekf_pf = _orchestrated_training_power(heat_source_plan)
            else:
                # Managed Mode: device self-regulates, use observed/inferred
                # state to avoid training "always heating" (#69).
                ekf_mode = managed_display_mode
                ekf_pf = managed_display_pf
        else:
            ekf_mode = observed_mode  # may be None → skip training
            ekf_pf = observed_pf

        # --- Observation-based corrections on the training mode (#150, #241) ---
        # Ghost-heating guard: in Full Control the controller's commanded mode
        # can diverge from what the device actually does.  Near target with
        # setpoint_mode="direct" a device's internal hysteresis can block
        # firing even while ThermalAccountant commands heating/cooling.  Without this
        # guard the EKF receives a heating/cooling label for a period where no
        # energy actually entered the room, which drives alpha toward its
        # upper bound via cross-covariance with a negative innovation.
        # We only override to idle when all active devices unambiguously
        # report idle/off — heating/cooling observations keep the commanded
        # power_fraction so RHC throttling (e.g. pf=0.3) is preserved.
        q_residual_training = q_residual
        # A pinned valve heats whatever its TRV reports; the TRVZB says idle once its own sensor is warm
        valve_held = ekf_mode == MODE_HEATING and any(
            held_opening(eid) for eid in get_valve_entities(room.get("devices", []))
        )
        if climate_active and has_external_sensor and ekf_mode in (MODE_HEATING, MODE_COOLING) and not valve_held:
            obs_mode, _ = self._observe_device_action(room)
            if obs_mode == MODE_IDLE:
                _LOGGER.debug(
                    "Room '%s': ghost-heating guard — commanded %s but devices idle, training as idle",
                    area_id,
                    ekf_mode,
                )
                ekf_mode = MODE_IDLE
                ekf_pf = 0.0
                q_residual_training = 0.0

        # Delivered power as the training label (not the commanded one): a TRV's own
        # P band or an AC's control loop runs at (nearly) full output from pf ~0.1 on,
        # so commanded-pf labels inflated beta_h 3-30x in the simulation.
        if climate_active and has_external_sensor and ekf_mode in (MODE_HEATING, MODE_COOLING):
            ekf_pf = self._delivered_training_power(room, ekf_mode, ekf_pf, heat_source_plan)

        # Zero-power normalization: heat source orchestration may yield
        # mean(pf)=0 while the commanded mode is still heating/cooling.
        # Without this the predict step inflates Q_BETA_H through a zero
        # Jacobian (F[0][2]=pf=0) — variance grows without an observable
        # signal and destabilises the alpha↔beta coupling.  Downgrade to idle
        # for a consistent training batch.
        if ekf_mode in (MODE_HEATING, MODE_COOLING) and ekf_pf == 0.0:
            ekf_mode = MODE_IDLE
            q_residual_training = 0.0

        # Compressor min-run hold (#436): the room is IDLE but a held unit keeps running.
        # Training that as idle drifts alpha and empties the rebound charge mid-run, so
        # the step is skipped and the charge follows the unit actually running.
        hold_running: str | None = None
        if climate_active and has_external_sensor and compressor_held and ekf_mode == MODE_IDLE:
            obs_mode, _ = self._observe_device_action(room, compressor_held)
            if obs_mode in (MODE_HEATING, MODE_COOLING):
                hold_running = obs_mode

        # Update thermal model with observation (EKF online learning).
        # The filter must NOT train with a degenerate outdoor fallback (e.g.
        # using room temp when the sensor is unavailable): F[0][1] collapses
        # toward 0, alpha drifts under process noise and eventually pegs at
        # the upper bound (see #301).  Skip the update — and flush any
        # accumulated batch — when no real outdoor source is available.
        # Same flush for a coil dry run in "dry" mode: the compressor is really
        # cooling, so training that window as idle would drift alpha (spec 9.3).
        learning_disabled = settings.get("learning_disabled_rooms", [])
        learning_active = area_id not in learning_disabled
        if (
            learning_active
            and not coil_dry_skip_training
            and hold_running is None
            and current_temp_raw is not None
            and self.outdoor_temp_effective is not None
        ):
            can_heat, can_cool = get_can_heat_cool(room, acs_can_heat=check_acs_can_heat(self.hass, room))
            self._ekf_training.process(
                area_id=area_id,
                current_temp=current_temp_raw,
                T_outdoor=self.outdoor_temp_effective,
                ekf_mode=ekf_mode,
                ekf_pf=ekf_pf,
                window_open=window_open,
                raw_open=raw_open,
                q_residual=q_residual_training,
                shading_factor=shading_factor if shading_factor is not None else 0.0,
                q_solar=self._current_q_solar,
                can_heat=can_heat,
                can_cool=can_cool,
                dt_minutes=UPDATE_INTERVAL / 60.0,
                q_occupancy=q_occupancy,
                q_rebound=q_rebound,
                q_aux=q_aux,
                aux_duties=aux_duties,
                interior_temps=interior_temps,
                weather=current_weather,
            )
            q_aux_eff = self._model_manager.effective_aux_q(area_id, q_aux, aux_duties or None)
            self._note_model_inputs(
                area_id, ekf_mode, ekf_pf, shading_factor, q_residual_training, q_occupancy, q_rebound, q_aux_eff
            )
        else:
            self._model_inputs.pop(area_id, None)
            # A held unit or a coil dry run keeps the old resume (learn the change across the
            # pause): in the sim it offsets the air relaxing after a heating run, a resync
            # gave beta_s 3.2 -> 5.0 in compressor-hold-mixed-room.
            device_pause = hold_running is not None or coil_dry_skip_training
            observed = learning_active and current_temp_raw is not None and self.outdoor_temp_effective is not None
            self._ekf_training.clear(area_id, resync=not (device_pause and observed))
        # Joules ledger: integrate this cycle's model flows through C_ref.
        # Diagnostic only - never consulted by control.
        try:
            self._energy_ledger_sample(
                area_id,
                room,
                ekf_mode,
                ekf_pf,
                q_aux,
                current_temp_raw,
                ledger_prev_temp,
                shading_factor,
                q_occupancy,
                interior_temps,
                weather=current_weather,
            )
        except Exception:  # noqa: BLE001
            _LOGGER.debug("Energy ledger failed for %s", area_id, exc_info=True)

        # Same mode the EKF learns from, so the charge matches its labels.
        self._rebound_tracker.update(area_id, hold_running or ekf_mode)

        # Update mode-start tracking for min-run enforcement in the next cycle
        _prev_mode = self._previous_modes.get(area_id, MODE_IDLE)
        if mode != MODE_IDLE and _prev_mode != mode:
            self._mode_on_since[area_id] = time.time()
        elif mode == MODE_IDLE:
            self._mode_on_since.pop(area_id, None)
        if mode == MODE_IDLE:
            self._idle_since.setdefault(area_id, time.time())
        else:
            self._idle_since.pop(area_id, None)
            self._last_run_pf[area_id] = power_fraction
        self._previous_modes[area_id] = mode

        # Compute display mode: show actual device state when ThermalAccountant doesn't
        # directly control the device, without affecting internal tracking
        # (residual heat, valve actuation, _previous_modes).  See #36, #69.
        if climate_active:
            if has_external_sensor:
                # Full Control: controller's mode is authoritative
                display_mode = mode
                display_pf = power_fraction
                if compressor_held and mode == MODE_IDLE:
                    # The room is satisfied, but the held unit keeps running until its min run ends (#452)
                    held_mode, held_pf = self._observe_device_action(room, compressor_held)
                    if held_mode is None:
                        held_mode = self._infer_device_mode(room, compressor_held)
                        held_pf = 1.0 if held_mode != MODE_IDLE else 0.0
                    if held_mode != MODE_IDLE:
                        # A held valve sits at the minimum opening, not at the last run's power
                        if any(is_hold_throttled(eid) for eid in compressor_held) or all(
                            held_opening(eid) is not None for eid in compressor_held
                        ):
                            held_pf = MIN_POWER_FRACTION
                        else:
                            held_pf = self._last_run_pf.get(area_id, held_pf)
                    display_mode, display_pf = held_mode, held_pf
            else:
                # Managed Mode: show observed/inferred device state (#69)
                display_mode = managed_display_mode if managed_display_mode is not None else mode
                display_pf = managed_display_pf if managed_display_mode is not None else power_fraction
        else:
            if observed_mode is not None and observed_mode != MODE_IDLE:
                display_mode = observed_mode
                display_pf = observed_pf
            elif observed_mode is None:
                display_mode = self._infer_device_mode(room)
                display_pf = 1.0 if display_mode != MODE_IDLE else 0.0
            else:
                display_mode = MODE_IDLE
                display_pf = 0.0

        return display_mode, display_pf

    def _activity_observe(self, area_id: str, state: dict, now: float) -> None:
        """Record every control decision the room state changed into.

        The comparison snapshot rounds temperatures, so the RHC's per-cycle
        setpoint fine-tuning does not write a new line every 30 seconds. A
        room's first cycle only seeds the snapshot: the log starts with the
        decisions that follow, not with a state nobody watched arrive.
        """
        cur: dict[str, Any] = {
            "mode": state.get("mode"),
            "target_temp": None if state.get("target_temp") is None else round(float(state["target_temp"]), 1),
            "device_setpoint": None
            if state.get("device_setpoint") is None
            else round(float(state["device_setpoint"]), 1),
            "target_reason": state.get("target_reason") or "",
            "price_level": state.get("price_level"),
            "rhc_active": bool(state.get("rhc_active")),
            "prior_rhc_active": bool(state.get("prior_rhc_active")),
            "temp_source": f"{state.get('temp_source')}:{state.get('temp_source_entity') or ''}",
            "window_open": bool(state.get("window_open")),
            "force_off": bool(state.get("force_off")),
            "presence_away": bool(state.get("presence_away")),
            "occupancy_vacant": bool(state.get("occupancy_vacant")),
            "manual_hold": bool(state.get("manual_hold")),
            "compressor_active": bool(state.get("compressor_protection_active")),
            "compressor_reason": state.get("compressor_protection_reason"),
            "coil_dry_phase": state.get("coil_dry_phase") if state.get("coil_dry_active") else None,
            "mold_active": bool(state.get("mold_prevention_active")),
            "override_active": bool(state.get("override_active")),
            "override_type": state.get("override_type"),
            "override_suppressed": bool(state.get("override_suppressed")),
            "tou_hold": state.get("tou_hold"),
            "parked_mode": state.get("parked_mode"),
        }
        prev = self._activity_prev.get(area_id)
        self._activity_prev[area_id] = cur
        if prev is None:
            return
        log = self._activity_log

        def temp(value: float | None) -> str:
            return "off" if value is None else f"{value:.1f}"

        if cur["mode"] != prev["mode"]:
            log.record(
                area_id,
                now,
                KIND_MODE,
                f"{prev['mode']} → {cur['mode']}",
                {"power": state.get("heating_power", 0)},
            )
        if cur["target_temp"] != prev["target_temp"]:
            log.record(
                area_id,
                now,
                KIND_TARGET,
                f"{temp(prev['target_temp'])} → {temp(cur['target_temp'])} °C",
                {"reason": cur["target_reason"] or "schedule", "price_level": cur["price_level"]},
            )
        if cur["device_setpoint"] != prev["device_setpoint"]:
            log.record(
                area_id,
                now,
                KIND_SETPOINT,
                f"{temp(prev['device_setpoint'])} → {temp(cur['device_setpoint'])} °C",
            )
        # A target move already names its reason in the target event's data; a
        # separate reason line would just duplicate it. Only a reason that
        # changes while the temperature holds still deserves its own event.
        if cur["target_reason"] != prev["target_reason"] and cur["target_temp"] == prev["target_temp"]:
            log.record(
                area_id,
                now,
                KIND_REASON,
                (prev["target_reason"] or "schedule") + " → " + (cur["target_reason"] or "schedule"),
            )
        if cur["window_open"] != prev["window_open"]:
            log.record(area_id, now, KIND_WINDOW, "open" if cur["window_open"] else "closed")
        if cur["force_off"] != prev["force_off"]:
            log.record(area_id, now, KIND_MODE, "forced idle" if cur["force_off"] else "forced idle released")
        if cur["tou_hold"] != prev["tou_hold"]:
            log.record(
                area_id,
                now,
                KIND_MODE,
                f"price rule mode hold: {cur['tou_hold']}" if cur["tou_hold"] else "price rule mode hold released",
            )
        if cur["parked_mode"] != prev["parked_mode"] and cur["tou_hold"] is None and prev["tou_hold"] is None:
            log.record(
                area_id,
                now,
                KIND_MODE,
                f"parked: {cur['parked_mode']}" if cur["parked_mode"] else "parked mode released",
            )
        if cur["rhc_active"] != prev["rhc_active"] or cur["prior_rhc_active"] != prev["prior_rhc_active"]:
            if cur["prior_rhc_active"]:
                rhc_label = "RHC (training stand-in values)"
            else:
                rhc_label = "RHC" if cur["rhc_active"] else "on/off fallback"
            log.record(area_id, now, KIND_RHC, rhc_label)
        if cur["temp_source"] != prev["temp_source"]:
            log.record(area_id, now, KIND_SENSOR, f"{prev['temp_source']} → {cur['temp_source']}")
        if cur["compressor_active"] != prev["compressor_active"] or (
            cur["compressor_active"] and cur["compressor_reason"] != prev["compressor_reason"]
        ):
            log.record(
                area_id,
                now,
                KIND_COMPRESSOR,
                ("hold: " + str(cur["compressor_reason"])) if cur["compressor_active"] else "released",
            )
        if cur["coil_dry_phase"] != prev["coil_dry_phase"]:
            log.record(
                area_id,
                now,
                KIND_COIL_DRY,
                cur["coil_dry_phase"] if cur["coil_dry_phase"] else "finished",
            )
        if cur["price_level"] != prev["price_level"]:
            log.record(
                area_id,
                now,
                KIND_PRICE,
                f"{prev['price_level']} → {cur['price_level']}",
            )
        if cur["presence_away"] != prev["presence_away"]:
            log.record(area_id, now, KIND_PRESENCE, "away" if cur["presence_away"] else "home")
        if cur["occupancy_vacant"] != prev["occupancy_vacant"]:
            log.record(area_id, now, KIND_PRESENCE, "vacant" if cur["occupancy_vacant"] else "occupied")
        if cur["manual_hold"] != prev["manual_hold"]:
            log.record(
                area_id,
                now,
                KIND_PRESENCE,
                "manual control" if cur["manual_hold"] else "control resumed",
            )
        if cur["mold_active"] != prev["mold_active"]:
            log.record(area_id, now, KIND_MOLD, "prevention on" if cur["mold_active"] else "prevention off")
        if cur["override_active"] != prev["override_active"] or cur["override_type"] != prev["override_type"]:
            until = state.get("override_until")
            log.record(
                area_id,
                now,
                KIND_OVERRIDE,
                (cur["override_type"] or "set") if cur["override_active"] else "cleared",
                {"until": until},
            )
        elif cur["override_suppressed"] != prev["override_suppressed"]:
            log.record(area_id, now, KIND_OVERRIDE, "paused" if cur["override_suppressed"] else "resumed")

    @staticmethod
    def _serialize_rhc_plan(plan: Any) -> dict | None:
        """The optimizer's current plan in the shape the Activity tab draws.

        Capped to the blocks the tab shows; ``truncated`` says so. The plan is
        a decision snapshot, not history: the next cycle replaces it.
        """
        if plan is None or not plan.actions:
            return None
        cap = ACTIVITY_LOG_PLAN_BLOCKS
        return {
            "dt_minutes": plan.dt_minutes,
            "actions": list(plan.actions[:cap]),
            "power_fractions": [round(p, 2) for p in plan.power_fractions[:cap]],
            "temperatures": [round(t, 1) for t in plan.temperatures[: cap + 1]],
            "preheat_blocks": plan.preheat_blocks,
            "lookahead_blocks": plan.lookahead_blocks,
            "truncated": len(plan.actions) > cap,
        }

    def get_activity(
        self,
        area_id: str | None = None,
        since: float | None = None,
        kind: str | None = None,
        limit: int = 300,
    ) -> dict:
        """The activity log for the panel tab: enabled flag plus newest events."""
        if not self._activity_enabled:
            return {"enabled": False, "events": []}
        return {
            "enabled": True,
            "events": self._activity_log.get(area_id=area_id, since=since, kind=kind, limit=limit),
        }

    def _build_room_state_dict(
        self,
        *,
        area_id: str,
        room: dict,
        settings: dict,
        current_temp: float | None,
        current_temp_raw: float | None,
        current_humidity: float | None,
        target_temp: float | None,
        direct_target: float | None = None,
        preheat: dict[str, Any] | None = None,
        setback: dict[str, Any] | None = None,
        targets: TargetTemps,
        schedule_temp_warnings: list[dict[str, Any]],
        display_mode: str,
        display_pf: float,
        heat_source_plan: HeatSourcePlan | None,
        device_max_temp: float | None,
        ac_device_max_temp: float | None,
        device_min_temp: float | None,
        has_external_sensor: bool,
        boost_caps: tuple[float | None, float | None] = (None, None),
        window_open: bool,
        presence_away: bool,
        occupancy_vacant: bool,
        manual_hold: bool,
        force_off: bool,
        mode: str,
        power_fraction: float,
        mold_risk_level: str | None,
        mold_surface_rh: float | None,
        mold_surface_temp: float | None,
        mold_prevention_active_room: bool,
        mold_prevention_temp_delta: float,
        shading_factor: float | None,
        target_reason: str = "",
        mold_boost: float = 0.0,
        price_shift: tuple[float, float] = (0.0, 0.0),
        q_occupancy: float,
        q_aux: float = 0.0,
        cover_eids: list[str],
        q_residual: float = 0.0,
        cover_result: CoverResult,
        rhc_active: bool,
        prior_rhc_active: bool = False,
        compressor_protection_reason: str | None = None,
        compressor_protection_until: float | None = None,
        coil_dry: CoilDryRoomResult | None = None,
    ) -> dict:
        """Build the final room state dictionary."""
        _room_devices = room.get("devices", [])
        _direct_eids = get_direct_setpoint_eids(_room_devices)
        # Directness is evaluated only over the devices actually driven in the
        # current mode: cooling only ever commands ACs (TRVs are turned off),
        # heating can command both. Including mode-irrelevant devices in the
        # check previously made a room with a direct AC + a proportional TRV
        # display the TRV's proportional boost value for the AC too, even
        # though async_apply() (see rhc_controller) already sends the correct
        # direct target to the AC. (#device_setpoint mixed-mode display bug)
        _mode_relevant_eids: set[str] = (
            set(get_ac_eids(_room_devices)) if mode == MODE_COOLING else set(get_all_entity_ids(_room_devices))
        )
        if mode == MODE_HEATING and ac_heating_excluded(room):
            _mode_relevant_eids -= set(get_ac_eids(_room_devices))
        _all_direct = bool(_mode_relevant_eids) and _mode_relevant_eids <= _direct_eids
        _direct_offsets = get_setpoint_offsets(_room_devices) if has_external_sensor else {}
        # One shown value only when every driven device agrees on the offset
        _relevant_offsets = {_direct_offsets.get(eid, 0.0) for eid in _mode_relevant_eids}
        _display_offset = _relevant_offsets.pop() if _all_direct and len(_relevant_offsets) == 1 else 0.0
        # Same rule for the learned AC sensor offset: shown only when the room's proportional ACs agree
        _auto_cal = group_switch(room, "temp", "auto_calibrate", settings)
        _head_shift = 0.0
        if has_external_sensor and _auto_cal and mode in (MODE_HEATING, MODE_COOLING):
            _intent = "heat" if mode == MODE_HEATING else "cool"
            _shifts = {
                self._head_offsets.offset(eid, _intent) for eid in get_ac_eids(_room_devices) if eid not in _direct_eids
            }
            _head_shift = _shifts.pop() if len(_shifts) == 1 else 0.0
        _ac_heat_shifts = (
            {
                eid: self._head_offsets.offset(eid, "heat")
                for eid in get_ac_eids(_room_devices)
                if eid not in _direct_eids
            }
            if has_external_sensor and _auto_cal
            else {}
        )

        return {
            "area_id": area_id,
            "current_temp": current_temp,
            "current_temp_raw": current_temp_raw,
            "current_humidity": current_humidity,
            "target_temp": target_temp,
            "heat_target": targets.heat,
            "cool_target": targets.cool,
            "schedule_temp_warnings": schedule_temp_warnings,
            "mode": display_mode,
            "commanded_mode": mode,
            "heating_power": round(display_pf * 100) if display_mode != MODE_IDLE else 0,
            "device_setpoint": self._compute_device_setpoint_orchestrated(
                heat_source_plan,
                current_temp,
                target_temp,
                device_max_temp,
                ac_device_max_temp,
                direct_eids=_direct_eids,
                direct_offsets=_direct_offsets,
                direct_target=direct_target,
                head_offsets=_ac_heat_shifts,
                boost_caps=boost_caps,
            )
            if heat_source_plan is not None
            else self._compute_device_setpoint(
                mode,
                power_fraction,
                current_temp,
                target_temp,
                has_external_sensor,
                device_max_temp=device_max_temp,
                ac_device_max_temp=ac_device_max_temp,
                device_min_temp=device_min_temp,
                has_thermostats=bool(get_trv_eids(_room_devices)),
                has_acs=bool(get_ac_eids(_room_devices)),
                all_direct=_all_direct,
                direct_offset=_display_offset,
                direct_target=direct_target,
                head_offset=_head_shift,
                boost_caps=boost_caps,
                prior_delta=PRIOR_RHC_SETPOINT_DELTA_C if prior_rhc_active else None,
            ),
            "window_open": window_open,
            **build_override_live(
                room,
                suppressed=is_override_suppressed(room, settings, presence_away),
            ),
            "active_schedule_index": self._get_active_schedule_index(room),
            "confidence": self._model_manager.get_confidence(area_id),
            "complexity": self._model_manager.complexity_summary(area_id),
            "rhc_active": rhc_active,
            "prior_rhc_active": prior_rhc_active,
            "preheat": preheat,
            "setback": setback,
            "presence_away": presence_away,
            "occupancy_vacant": occupancy_vacant,
            "manual_hold": manual_hold,
            "force_off": force_off,
            "mold_risk_level": mold_risk_level,
            "mold_surface_rh": (round(mold_surface_rh, 1) if mold_surface_rh is not None else None),
            "mold_surface_temp": (round(mold_surface_temp, 1) if mold_surface_temp is not None else None),
            "mold_prevention_active": mold_prevention_active_room,
            "mold_prevention_delta": mold_prevention_temp_delta,
            "target_reason": target_reason,
            "mold_boost": mold_boost,
            "price_shift_heat": price_shift[0],
            "price_shift_cool": price_shift[1],
            "price_level": self.price_signal.current_level if self.price_signal else None,
            "shading_factor": shading_factor,
            "q_occupancy": q_occupancy,
            "q_aux": q_aux,
            "q_residual": q_residual,
            "n_observations": self._model_manager.get_n_observations(area_id),
            "blind_position": (self._cover_orchestrator.get_current_position(area_id) if cover_eids else None),
            "cover_auto_paused": (self._cover_orchestrator.is_user_override_active(area_id) if cover_eids else False),
            "cover_override_until": (self._cover_orchestrator.get_user_override_until(area_id) if cover_eids else None),
            "cover_reason": (cover_result.decision.reason if cover_eids else ""),
            "cover_forced_reason": (cover_result.forced_reason if cover_eids else ""),
            "active_cover_schedule_index": (cover_result.active_cover_schedule_index if cover_eids else -1),
            "active_heat_sources": self._heat_source_states.get(area_id),
            "compressor_protection_active": compressor_protection_reason is not None,
            "compressor_protection_reason": compressor_protection_reason,
            "compressor_protection_until": compressor_protection_until,
            "coil_dry_active": bool(coil_dry and coil_dry.active),
            "coil_dry_phase": coil_dry.phase if coil_dry else None,
            "coil_dry_until": coil_dry.until if coil_dry else None,
            "coil_dry_entities": sorted(coil_dry.controlled_eids) if coil_dry else [],
        }

    @staticmethod
    def _compute_device_setpoint_orchestrated(
        heat_source_plan: HeatSourcePlan,
        current_temp: float | None,
        target_temp: float | None,
        device_max_temp: float | None,
        ac_device_max_temp: float | None,
        direct_eids: set[str] | None = None,
        direct_offsets: dict[str, float] | None = None,
        direct_target: float | None = None,
        head_offsets: dict[str, float] | None = None,
        boost_caps: tuple[float | None, float | None] = (None, None),
    ) -> float | None:
        """Compute device setpoint from the orchestrated heat source plan.

        ``head_offsets`` are the learned heating offsets of proportional ACs; an AC's value
        is shown in its own frame, as async_apply() sends it. ``boost_caps`` (TRV, AC) are
        the highest heating setpoints the devices get (``boost_cap_ha``, °C).
        """
        if current_temp is None or target_temp is None:
            return None
        # Find the most representative active command
        active_cmds = [c for c in heat_source_plan.commands if c.active]
        if not active_cmds:
            return None
        # Pick the first active command (primary preferred, then secondary)
        cmd = active_cmds[0]
        if direct_eids and cmd.entity_id in direct_eids:
            base = direct_target if direct_target is not None else target_temp
            return base + (direct_offsets or {}).get(cmd.entity_id, 0.0)
        if cmd.device_type == "thermostat":
            boost = device_max_temp if device_max_temp is not None else HEATING_BOOST_TARGET
            cap = boost_caps[0]
        else:
            boost = ac_device_max_temp if ac_device_max_temp is not None else AC_HEATING_BOOST_TARGET
            cap = boost_caps[1]
        sp = round(current_temp + cmd.power_fraction * (boost - current_temp), 1)
        sp = max(target_temp, sp)
        sp = min(boost, sp)
        shift = 0.0
        if cmd.device_type == "ac" and head_offsets:
            shift = head_offsets.get(cmd.entity_id, 0.0)
            sp = min(boost, round(sp + shift, 1))
        return _within_boost_cap(sp, cap, target_temp + shift)

    @staticmethod
    def _compute_device_setpoint(
        mode: str,
        power_fraction: float,
        current_temp: float | None,
        target_temp: float | None,
        has_external_sensor: bool,
        device_max_temp: float | None = None,
        device_min_temp: float | None = None,
        has_thermostats: bool = True,
        ac_device_max_temp: float | None = None,
        has_acs: bool = False,
        all_direct: bool = False,
        direct_offset: float = 0.0,
        direct_target: float | None = None,
        head_offset: float = 0.0,
        boost_caps: tuple[float | None, float | None] = (None, None),
        prior_delta: float | None = None,
    ) -> float | None:
        """Compute the device setpoint for UI display (Full Control only).

        ``head_offset`` is the learned AC sensor offset; it moves an AC-only room's value
        into the device's frame, as async_apply() sends it. ``boost_caps`` (TRV, AC) are the
        highest heating setpoints the devices get (``boost_cap_ha``, °C).
        """
        if not has_external_sensor or current_temp is None or target_temp is None:
            return None
        if all_direct:
            return (direct_target if direct_target is not None else target_temp) + direct_offset

        if mode == MODE_HEATING:
            # A room with TRVs shows the TRV setpoint, else the AC heating one (as async_apply sends it, #507)
            if has_thermostats:
                boost = device_max_temp if device_max_temp is not None else HEATING_BOOST_TARGET
            else:
                boost = ac_device_max_temp if ac_device_max_temp is not None else AC_HEATING_BOOST_TARGET
            if not has_thermostats and not has_acs:
                return None
            sp = round(current_temp + power_fraction * (boost - current_temp), 1)
            sp = max(target_temp, sp)
            sp = min(boost, sp)
            if prior_delta is not None:
                # Stand-in phase mirrors async_apply(): the sent value never rides the cap.
                sp = min(sp, target_temp + prior_delta)
            if has_thermostats:
                return _within_boost_cap(sp, boost_caps[0], target_temp)
            sp = min(boost, round(sp + head_offset, 1))
            return _within_boost_cap(sp, boost_caps[1], target_temp + head_offset)

        if mode == MODE_COOLING and has_acs:
            boost = device_min_temp if device_min_temp is not None else AC_COOLING_BOOST_TARGET
            sp = round(current_temp - power_fraction * (current_temp - boost), 1)
            sp = max(boost, sp)
            sp = min(target_temp, sp)
            if prior_delta is not None:
                sp = max(sp, target_temp - prior_delta)
            return max(boost, round(sp + head_offset, 1))

        return None

    def _observe_head_offsets(self, room: dict, room_temp: float | None, truth_entity: str | None = None) -> None:
        """Feed each AC's own reading against a fresh room reading into the offset tracker."""
        now = time.time()
        for eid in get_ac_eids(room.get("devices", [])):
            if room_temp is not None and eid == truth_entity:
                # A unit cannot learn its offset against itself: that feed
                # only freezes the offset where it is. Another sensor is the
                # reference, or nothing is.
                self._head_offsets.observe(eid, None, None, None, now)
                continue
            state = self.hass.states.get(eid)
            if state is None or state.state in ("unavailable", "unknown"):
                self._head_offsets.observe(eid, None, None, None, now)
                continue
            raw = state.attributes.get("current_temperature")
            try:
                device_temp = ha_temp_to_celsius(self.hass, float(raw)) if raw is not None else None
            except (TypeError, ValueError):
                device_temp = None
            # Only a unit that is on: the idle offset is used for the setback, where the unit stays
            # on, and some integrations stop updating current_temperature while the unit is off
            action = state.attributes.get("hvac_action") if state.state in _HEAD_OFFSET_HVAC_MODES else None
            self._head_offsets.observe(eid, action, device_temp, room_temp, now)

    def _read_device_temp(self, room: dict) -> float | None:
        """Read current_temperature from the first thermostat or AC entity."""
        for entity_id in get_all_entity_ids(room.get("devices", [])):
            state = self.hass.states.get(entity_id)
            if state and state.attributes.get("current_temperature") is not None:
                try:
                    return float(state.attributes["current_temperature"])
                except (ValueError, TypeError):
                    continue
        return None

    def _observe_device_action(self, room: dict, entity_ids: Iterable[str] | None = None) -> tuple[str | None, float]:
        """Observe actual hvac_action from climate devices for model training.

        When climate control is disabled, devices may still self-regulate.
        This method reads the actual device state so the EKF receives
        correct mode information instead of blindly assuming idle.

        Returns (observed_mode, power_fraction):
          - ("heating", 1.0) / ("cooling", 1.0) / ("idle", 0.0) when conclusive
          - (None, 0.0) when state is unobservable (caller should skip training)

        ``entity_ids`` limits the observation to these devices (default: all of the room).
        """
        dominated: str | None = None

        for eid in entity_ids if entity_ids is not None else get_all_entity_ids(room.get("devices", [])):
            state = self.hass.states.get(eid)
            if state is None or state.state in ("unavailable", "unknown"):
                continue

            # Device explicitly off → conclusively idle
            if state.state == "off":
                if dominated is None:
                    dominated = "idle"
                continue

            # Device in an active hvac_mode → need hvac_action to determine firing
            action = state.attributes.get("hvac_action")
            if action is None:
                # No hvac_action attribute → can't tell if firing → unobservable
                return (None, 0.0)

            if action in ("heating", "preheating"):
                if dominated == "cooling":
                    return (None, 0.0)  # conflicting → skip
                dominated = "heating"
            elif action == "cooling":
                if dominated == "heating":
                    return (None, 0.0)  # conflicting → skip
                dominated = "cooling"
            elif action in ("idle", "off"):
                if dominated is None:
                    dominated = "idle"
            else:
                # drying, fan, etc. — unknown thermal effect → skip
                return (None, 0.0)

        if dominated is None:
            return (None, 0.0)  # no devices or all unavailable

        pf = 1.0 if dominated in ("heating", "cooling") else 0.0
        return (dominated, pf)

    def _delivered_training_power(
        self, room: dict, mode: str, commanded_pf: float, heat_source_plan: Any | None
    ) -> float:
        """Share of the driven devices that report running in ``mode`` (EKF training label).

        Driven devices: the plan's active commands with orchestration, else every device
        that is not off (without the ACs of a heat only room with thermostats). A parked
        device still running (compressor hold) delivers, so it counts as well. A heat pump that is defrosting delivers no heat (0.0).
        TRVs with direct valve control count with the opening they are held at, devices
        without a usable ``hvac_action`` with their commanded pf; no observable device at
        all keeps ``commanded_pf``.
        """
        running_actions = ("heating", "preheating") if mode == MODE_HEATING else ("cooling",)
        if heat_source_plan is not None and heat_source_plan.commands:
            driven = {c.entity_id: c.power_fraction for c in heat_source_plan.commands if c.active}
            parked = [c.entity_id for c in heat_source_plan.commands if not c.active]
        else:
            driven = dict.fromkeys(get_all_entity_ids(room.get("devices", [])), commanded_pf)
            parked = []
            if mode == MODE_HEATING and ac_heating_excluded(room):
                # The ACs sit heat only out (#476); a fan_only unit would read as delivering nothing
                parked = get_ac_eids(room.get("devices", []))
                for eid in parked:
                    driven.pop(eid, None)
        valve_eids = get_valve_entities(room.get("devices", []))
        labels: list[float] = []
        for eid, pf in driven.items():
            state = self.hass.states.get(eid)
            if state is None or state.state in ("unavailable", "unknown", "off"):
                continue
            action = state.attributes.get("hvac_action")
            if eid in valve_eids and mode == MODE_HEATING:
                # The valve sits at the opening ThermalAccountant holds; its hvac_action says only that it is open
                held = held_opening(eid)
                labels.append(held if held is not None else pf)
            elif action in running_actions:
                labels.append(1.0)
            elif action in ("idle", "off", "heating", "preheating", "cooling", "defrosting"):
                labels.append(0.0)
            else:
                labels.append(pf)
        for eid in parked:
            state = self.hass.states.get(eid)
            if state is not None and state.attributes.get("hvac_action") in running_actions:
                labels.append(1.0)
        return sum(labels) / len(labels) if labels else commanded_pf

    def _devices_lack_hvac_action(self, room: dict) -> bool:
        """Return True if at least one active device lacks hvac_action.

        Used to distinguish 'missing attribute' from other reasons
        _observe_device_action returns None (conflicts, unavailable, etc.).
        """
        for eid in get_all_entity_ids(room.get("devices", [])):
            state = self.hass.states.get(eid)
            if state is None or state.state in ("unavailable", "unknown", "off"):
                continue
            if state.attributes.get("hvac_action") is None:
                return True
        return False

    def _infer_device_mode(self, room: dict, entity_ids: Iterable[str] | None = None) -> str:
        """Infer heating/cooling from hvac_mode when hvac_action is unavailable.

        Compares current_temperature to the device setpoint to avoid showing
        'Heating' when the thermostat is in heat mode but already at target.
        Used for display and as a fallback for EKF training when hvac_action
        is missing (Managed Mode and learn-only mode).  See #69, #332.

        Handles single-setpoint modes ('heat', 'cool') and range modes
        ('heat_cool', 'auto') — the latter via ``target_temp_low`` /
        ``target_temp_high``.  A range mode without explicit low/high
        setpoints is ambiguous, so it stays idle (conservative, see #332).
        """
        for eid in entity_ids if entity_ids is not None else get_all_entity_ids(room.get("devices", [])):
            state = self.hass.states.get(eid)
            if state is None or state.state in ("unavailable", "unknown", "off"):
                continue
            current = state.attributes.get("current_temperature")
            setpoint = state.attributes.get("temperature")
            if state.state == "heat":
                if current is not None and setpoint is not None and current >= setpoint:
                    continue  # at or above setpoint — not actively heating
                return MODE_HEATING
            if state.state == "cool":
                if current is not None and setpoint is not None and current <= setpoint:
                    continue  # at or below setpoint — not actively cooling
                return MODE_COOLING
            if state.state in ("heat_cool", "auto"):
                # Range mode: the device fires only once the room temp leaves
                # the [low, high] dead-band.  Above high → cooling, below low →
                # heating, within the band (or setpoints missing) → idle.
                low = state.attributes.get("target_temp_low")
                high = state.attributes.get("target_temp_high")
                if current is not None and high is not None and current > high:
                    return MODE_COOLING
                if current is not None and low is not None and current < low:
                    return MODE_HEATING
                continue
        return MODE_IDLE

    def _read_window_states(self, room: dict) -> dict[str, str | None]:
        """Return the raw state of each configured window/door sensor (None if it has no state object)."""
        states: dict[str, str | None] = {}
        for entity_id in group_sensors(room, "window"):
            if self._frozen.is_suspended(entity_id):
                continue
            state = self.hass.states.get(entity_id)
            states[entity_id] = state.state if state else None
        return states

    def _missing_window_sensors(self, states: dict[str, str | None]) -> frozenset[str]:
        """Return sensors without a state that HA also does not know in the entity registry.

        Only once HA is fully running: while it is still starting, entities may
        not be loaded yet, so a missing state means "not yet", not "gone".
        """
        stateless = [entity_id for entity_id, state in states.items() if state is None]
        if not stateless or self.hass.state is not CoreState.running:
            return frozenset()
        from homeassistant.helpers import entity_registry as er

        registry = er.async_get(self.hass)
        return frozenset(entity_id for entity_id in stateless if registry.async_get(entity_id) is None)

    def _is_presence_away(self, room: dict, settings: dict) -> bool:
        """Return True if presence detection says all relevant persons are away."""
        from .utils.presence_utils import is_presence_away

        return is_presence_away(self.hass, room, settings)  # all tracked persons are away

    def _tou_dynamics(self, area_id: str) -> SolverDynamics | None:
        """Return learned (alpha, outdoor, betas) for TOU coast curves, or None.

        None while the outdoor temperature is unavailable or the room's
        thermal model is too young to trust a back-cast; shaping then holds
        the flat target (classic coast behavior). C=1 normalization on the
        model, so alpha = U/C and the betas are Q_heat/Q_cool directly.
        """
        t_out = self.outdoor_temp_effective
        if t_out is None:
            return None
        if self._model_manager.get_confidence(area_id) < TOU_ARRIVAL_MIN_CONFIDENCE:
            return None
        model = self._model_manager.get_model(area_id)
        if model is None or model.C <= 0:
            return None
        return SolverDynamics(
            alpha=model.U / model.C,
            t_out=t_out,
            beta_heat=model.Q_heat / model.C,
            beta_cool=model.Q_cool / model.C,
        )

    def _tou_decay_params(self, area_id: str) -> tuple[float, float] | None:
        """Legacy (alpha, outdoor) pair derived from _tou_dynamics."""
        dyn = self._tou_dynamics(area_id)
        return None if dyn is None else (dyn.alpha, dyn.t_out)

    def _get_active_schedule_index(self, room: dict) -> int:
        """Return the index of the active schedule in room['schedules'].

        Returns -1 if there are no schedules.
        """

        return resolve_schedule_index(self.hass, room)

    def _warn_block_temp_rejected(self, area_id: str, field: str, raw: Any) -> None:
        """Log a rejected schedule block temperature once per distinct value.

        The coordinator re-resolves every 30s, so an unthrottled warning would
        add ~2880 identical lines per day for a single typo.
        """
        key = (area_id, field, str(raw))
        if key in self._block_temp_warned:
            return
        self._block_temp_warned.add(key)
        _LOGGER.warning(
            "Room '%s': schedule block %s=%r is outside the plausible range "
            "%.1f-%.1f C and was ignored - falling back to the comfort target. "
            "Check the schedule helper for a typo.",
            area_id,
            field,
            raw,
            MIN_TARGET_TEMP,
            MAX_TARGET_TEMP,
        )

    @property
    def price_signal(self) -> PriceSignal | None:
        """The electricity price signal of the current cycle, served by the
        Time-of-Use engine (tier levels over the tariff horizon). None before
        the first cycle ran or while no tariff source answers."""
        return self._tou_manager.price_signal()

    def tou_snapshot(self) -> dict[str, Any]:
        """Current Time-of-Use snapshot, exposed through the tariff provider."""
        return self._tou_manager.snapshot()

    def _price_level_for(self, room: dict) -> str | None:
        """Price level the heat source orchestration may follow (opt-in per room)."""
        signal = self.price_signal
        if signal is None or not room.get("heat_source_price_aware", False):
            return None
        return signal.current_level

    async def _async_load_price_history(self) -> list[tuple[float, float]]:
        """Prices recorded with the history, so ranking without a forecast survives a restart."""
        if self._history_store is None:
            return []
        store = self.hass.data.get(DOMAIN, {}).get("store")
        area_ids = list(store.get_rooms()) if store else []
        for area_id in area_ids:
            rows = await self.hass.async_add_executor_job(self._history_store.read_detail, area_id)
            rows += await self.hass.async_add_executor_job(self._history_store.read_history, area_id)
            prices = []
            for row in rows:
                try:
                    prices.append((float(row["timestamp"]), float(row["price"])))
                except (KeyError, TypeError, ValueError):
                    continue
            if prices:
                return prices
        return []

    async def async_clear_expired_targets(self) -> None:
        """Clear expired override and vacation state with awaited store writes."""
        store = self.hass.data[DOMAIN]["store"]
        now = time.time()
        try:
            rooms = store.get_rooms() or {}
        except Exception:  # noqa: BLE001
            rooms = {}
        updates: list[tuple[str, dict[str, Any]]] = []
        for area_id, room in rooms.items():
            if not isinstance(room, dict):
                continue
            until = room.get("override_until")
            has_override = room.get("override_heat") is not None or room.get("override_cool") is not None
            if has_override and until is not None and now >= until:
                updates.append(
                    (
                        str(area_id),
                        {
                            "override_heat": None,
                            "override_cool": None,
                            "override_until": None,
                            "override_type": None,
                        },
                    )
                )
        for area_id, changes in updates:
            try:
                await store.async_update_room(area_id, changes)
            except Exception:  # noqa: BLE001
                _LOGGER.debug("Could not clear expired override for room %s", area_id, exc_info=True)
        try:
            vacation_until = (store.get_settings() or {}).get("vacation_until")
        except Exception:  # noqa: BLE001
            vacation_until = None
        if isinstance(vacation_until, (int, float)) and now >= float(vacation_until):
            try:
                await store.async_save_settings({"vacation_until": None})
            except Exception:  # noqa: BLE001
                _LOGGER.debug("Could not clear expired vacation", exc_info=True)

    def _resolve_target_temps(
        self,
        room: dict,
        settings: dict,
        schedule_blocks: dict | None = None,
        schedule_entity_id: str | None = None,
        room_vacant: bool = False,
    ) -> TargetTemps:
        """Resolve dual heat/cool target temperatures (see _resolve_target_temps_and_reason)."""
        return self._resolve_target_temps_and_reason(room, settings, schedule_blocks, schedule_entity_id, room_vacant)[
            0
        ]

    def _resolve_target_temps_and_reason(
        self,
        room: dict,
        settings: dict,
        schedule_blocks: dict | None = None,
        schedule_entity_id: str | None = None,
        room_vacant: bool = False,
    ) -> tuple[TargetTemps, str]:
        """Resolve dual heat/cool target temperatures and what set them.

        The reason is one of the TARGET_REASON_* values, empty for the schedule (or
        comfort/eco without one); the analytics chart marks the target line with it.

        Priority: override > vacation > presence away > schedule block temp > comfort/eco.
        Returns TargetTemps(heat, cool). None values mean "force off".
        ``room_vacant`` caps the schedule result at eco (occupancy eco, #180).

        When ``presence_clears_override`` is enabled in settings and the room is
        currently presence-away (and not ``ignore_presence``), the override is
        held in the store but skipped here so the room follows the presence-away
        branch instead.
        """
        # 1. Override — split heat/cool dead-band (suppressed when presence-away clears it)
        override_heat = room.get("override_heat")
        override_cool = room.get("override_cool")
        override_until = room.get("override_until")
        if override_heat is not None or override_cool is not None:
            if override_until is None or time.time() < override_until:
                presence_away_now = not room.get("ignore_presence", False) and self._is_presence_away(room, settings)
                if not (presence_away_now and bool(settings.get("presence_clears_override", False))):
                    return TargetTemps(heat=override_heat, cool=override_cool), TARGET_REASON_OVERRIDE
            # Expired overrides are cleared by async_clear_expired_targets; resolution
            # only ignores them here so target computation stays pure.

        # 2. Vacation — heat setback, cooling stays at eco_cool
        vacation_until = settings.get("vacation_until")
        if vacation_until is not None:
            if time.time() < vacation_until:
                vacation_temp = settings.get("vacation_temp")
                if vacation_temp is not None:
                    t = float(vacation_temp)
                    eco_cool = room.get("eco_cool", DEFAULT_ECO_COOL)
                    return TargetTemps(heat=t, cool=max(t, eco_cool)), TARGET_REASON_VACATION
            # Expired vacation is cleared by async_clear_expired_targets.

        # 2.5 Presence-based eco or off (skip if room ignores presence)
        if not room.get("ignore_presence", False) and self._is_presence_away(room, settings):
            if settings.get("presence_away_action", "eco") == "off":
                return TargetTemps(heat=None, cool=None), TARGET_REASON_AWAY
            return (
                TargetTemps(
                    heat=room.get("eco_heat", room.get("eco_temp", DEFAULT_ECO_HEAT)),
                    cool=room.get("eco_cool", DEFAULT_ECO_COOL),
                ),
                TARGET_REASON_AWAY,
            )

        # 3. Schedule / comfort / eco
        targets = self._resolve_schedule_targets(room, settings, schedule_blocks, schedule_entity_id)
        if room_vacant:
            capped = cap_to_eco(
                targets,
                room.get("eco_heat", room.get("eco_temp", DEFAULT_ECO_HEAT)),
                room.get("eco_cool", DEFAULT_ECO_COOL),
            )
            # Only an empty room that actually lowered the schedule is worth naming
            return capped, TARGET_REASON_VACANT if capped != targets else ""
        return targets, ""

    def _resolve_schedule_targets(
        self,
        room: dict,
        settings: dict,
        schedule_blocks: dict | None,
        schedule_entity_id: str | None,
    ) -> TargetTemps:
        """Targets from the active schedule block, comfort without schedule, eco/off outside blocks."""
        from .utils.schedule_utils import find_active_block, sanitize_block_temp

        comfort_heat = room.get("comfort_heat", room.get("comfort_temp", DEFAULT_COMFORT_HEAT))
        comfort_cool = room.get("comfort_cool", DEFAULT_COMFORT_COOL)
        eco_heat = room.get("eco_heat", room.get("eco_temp", DEFAULT_ECO_HEAT))
        eco_cool = room.get("eco_cool", DEFAULT_ECO_COOL)

        # schedule_entity_id is pre-resolved by the caller (_async_process_room) to avoid
        # a second resolve_schedule_index() call that could diverge if selector state changes.
        if not schedule_entity_id:
            return TargetTemps(heat=comfort_heat, cool=comfort_cool)

        state = self.hass.states.get(schedule_entity_id)
        state_unavailable = state is None or state.state in ("unavailable", "unknown")

        if state_unavailable:
            # #308 follow-up: when the schedule entity briefly flickers to
            # unavailable/unknown, derive on/off from cached blocks instead of
            # jumping to comfort_heat. Without cached blocks we have no signal,
            # so comfort_heat remains the last-resort fallback.
            if schedule_blocks is None:
                return TargetTemps(heat=comfort_heat, cool=comfort_cool)
            if find_active_block(schedule_blocks, time.time()) is None:
                if settings.get("schedule_off_action", "eco") == "off":
                    return TargetTemps(heat=None, cool=None)
                return TargetTemps(heat=eco_heat, cool=eco_cool)
            # Block is active right now: fall through to block resolution below.

        if state_unavailable or state.state == SCHEDULE_STATE_ON:
            if schedule_blocks is not None:
                # Read all temperature fields from block data.
                # HA does not expose custom data keys (heat_temperature, cool_temperature)
                # as entity state attributes, so schedule.get_schedule is required.
                block_data = find_active_block(schedule_blocks, time.time()) or {}
                heat_temp = block_data.get("heat_temperature")
                cool_temp = block_data.get("cool_temperature")
                block_temp = block_data.get("temperature")
            else:
                # Fallback when schedule.get_schedule is unavailable (non-schedule.* entity
                # or service failure). Works for temperature; heat/cool split will not resolve.
                heat_temp = state.attributes.get("heat_temperature")
                cool_temp = state.attributes.get("cool_temperature")
                block_temp = state.attributes.get("temperature")

            # Block values are unvalidated user YAML: a typo (110 instead of 11)
            # would be heated against for hours, so implausible values are
            # dropped in favour of the comfort fallback (#395).
            converter = partial(ha_temp_to_celsius, self.hass)
            area_id = room.get("area_id", "unknown")

            def _read(raw: Any, field: str) -> float | None:
                if raw is None:
                    return None
                val = sanitize_block_temp(raw, converter)
                if val is None:
                    self._warn_block_temp_rejected(area_id, field, raw)
                return val

            if heat_temp is not None or cool_temp is not None:
                h = _read(heat_temp, "heat_temperature")
                c = _read(cool_temp, "cool_temperature")
                return TargetTemps(
                    heat=h if h is not None else comfort_heat,
                    cool=c if c is not None else comfort_cool,
                )
            # Distinct name from the vacation branch's `t`, which is a plain float.
            single = _read(block_temp, "temperature")
            if single is not None:
                return TargetTemps(heat=single, cool=single)  # single-point
            return TargetTemps(heat=comfort_heat, cool=comfort_cool)

        # Schedule is "off" -> eco or off
        if settings.get("schedule_off_action", "eco") == "off":
            return TargetTemps(heat=None, cool=None)
        return TargetTemps(heat=eco_heat, cool=eco_cool)

    async def async_room_added(self, room: dict) -> None:
        """Create entity platform entities for a newly added/updated room and refresh data."""
        area_id = room["area_id"]
        has_covers = bool(room.get("covers"))

        if area_id not in self._entity_areas and hasattr(self, "async_add_entities") and self.async_add_entities:
            from .sensor import _create_room_entities

            entities = _create_room_entities(self, area_id)
            self.async_add_entities(entities)
            self._entity_areas.add(area_id)

        if (
            area_id not in self._manual_action_binary_areas
            and hasattr(self, "async_add_binary_sensor_entities")
            and self.async_add_binary_sensor_entities
        ):
            from .binary_sensor import _create_manual_action_binary_sensors

            self.async_add_binary_sensor_entities(_create_manual_action_binary_sensors(self, area_id))
            self._manual_action_binary_areas.add(area_id)

        if (
            area_id not in self._manual_action_button_areas
            and hasattr(self, "async_add_button_entities")
            and self.async_add_button_entities
        ):
            from .button import _create_room_buttons

            self.async_add_button_entities(_create_room_buttons(self, area_id))
            self._manual_action_button_areas.add(area_id)

        if self.hass.data[DOMAIN]["store"].get_settings().get("auto_add_interactive_cards"):
            await self.async_sync_manual_action_dashboard_cards()

        # Climate entities (override control): always create
        if (
            area_id not in self._climate_entity_areas
            and hasattr(self, "async_add_climate_entities")
            and self.async_add_climate_entities
        ):
            from .climate import _create_room_climates

            self.async_add_climate_entities(_create_room_climates(self, area_id))
            self._climate_entity_areas.add(area_id)

        if (
            area_id not in self._climate_control_switch_areas
            and hasattr(self, "async_add_switch_entities")
            and self.async_add_switch_entities
        ):
            from .switch import ThermalAccountantClimateControlSwitch

            self.async_add_switch_entities([ThermalAccountantClimateControlSwitch(self, area_id)])
            self._climate_control_switch_areas.add(area_id)

        if (
            area_id not in self._virtual_opening_window_areas
            and not room.get("window_sensors")
            and hasattr(self, "async_add_switch_entities")
            and self.async_add_switch_entities
        ):
            from .switch import _create_virtual_window_switch

            self.async_add_switch_entities([_create_virtual_window_switch(self, area_id)])
            self._virtual_opening_window_areas.add(area_id)

        # Cover entities: only create when covers are configured.
        # Not removed on save — cleanup_orphaned_entities() handles that at startup
        # so brief config changes don't break user automations.
        if has_covers:
            if (
                area_id not in self._switch_entity_areas
                and hasattr(self, "async_add_switch_entities")
                and self.async_add_switch_entities
            ):
                from .switch import _create_room_switches

                self.async_add_switch_entities(_create_room_switches(self, area_id))
                self._switch_entity_areas.add(area_id)
            if (
                area_id not in self._binary_sensor_entity_areas
                and hasattr(self, "async_add_binary_sensor_entities")
                and self.async_add_binary_sensor_entities
            ):
                from .binary_sensor import _create_room_binary_sensors

                self.async_add_binary_sensor_entities(_create_room_binary_sensors(self, area_id))
                self._binary_sensor_entity_areas.add(area_id)

        # Not removed on save either, like the cover entities
        if (
            has_air_quality_sensor(room)
            and area_id not in self._air_quality_entity_areas
            and self.async_add_binary_sensor_entities
        ):
            from .binary_sensor import ThermalAccountantAirQualitySensor

            self.async_add_binary_sensor_entities([ThermalAccountantAirQualitySensor(self, area_id)])
            self._air_quality_entity_areas.add(area_id)

        await self.async_request_refresh()

    async def async_turn_room_off(self, area_id: str) -> None:
        """Stop controlling the room and have the next cycle switch its devices off (room climate entity off).

        Off is sent from the cycle, where the targets for the idle fallback setpoint are known.
        A cycle already running on an older snapshot leaves the request to the next one.
        """
        store = self.hass.data[DOMAIN]["store"]
        await store.async_update_room(area_id, {"climate_control_enabled": False})
        self._rooms_to_switch_off.add(area_id)
        await self.async_request_refresh()

    def _take_room_switch_off(self, area_id: str, climate_active: bool) -> bool:
        """Return True when this cycle switches the room off; keep the request for a cycle on a stale snapshot."""
        if climate_active:
            current = self.hass.data[DOMAIN]["store"].get_room(area_id) or {}
            if not current.get("climate_control_enabled", True):
                # Switched off after this cycle took its snapshot: the next cycle sends it
                return False
        self._rooms_to_switch_off.discard(area_id)
        return not climate_active

    async def _async_switch_devices_off(self, area_id: str, devices: list[dict], targets: TargetTemps) -> None:
        for entity_id in get_all_entity_ids(devices):
            try:
                await async_idle_device(self.hass, entity_id, devices, area_id=area_id, targets=targets, force_off=True)
            except Exception:  # noqa: BLE001
                _LOGGER.warning("Room '%s': switching '%s' off failed", area_id, entity_id, exc_info=True)
                continue
            # Control stays off, so no later cycle reports this member to its compressor group
            self._compressor_manager.update_member(entity_id, False)

    async def _async_park_room(
        self,
        area_id: str,
        devices: list[dict],
        park_mode: str,
        targets: TargetTemps,
        *,
        exclude_eids: set[str] = frozenset(),
    ) -> None:
        """Hold the room's devices in a pass-through HVAC mode (fan_only/dry/auto).

        ACs take the parked mode itself (falling back to off when a unit lacks
        it); TRVs have no fan to run and idle like an explicit stop, which
        still exempts deep-sleep battery valves (their "low" idle action).
        """
        park_hvac = CLIMATE_PARK_HVAC[park_mode]
        ac_eids = set(get_ac_eids(devices))
        for entity_id in get_all_entity_ids(devices):
            if entity_id in exclude_eids:
                continue
            try:
                if entity_id in ac_eids:
                    await async_idle_device(
                        self.hass, entity_id, devices, area_id=area_id, targets=targets, park_mode=park_hvac
                    )
                else:
                    await async_idle_device(
                        self.hass, entity_id, devices, area_id=area_id, targets=targets, force_off=True
                    )
            except Exception:  # noqa: BLE001
                _LOGGER.warning("Room '%s': parking '%s' in '%s' failed", area_id, entity_id, park_hvac, exc_info=True)
                continue

    async def _async_cancel_tou_mode(self, area_id: str, room: dict, rid: str, until: float) -> None:
        """Keep a change-mode rule out of this room until its window end.

        A mode changed by hand while the rule parked the room is the user
        taking over; the rule reappears at its next tier boundary.
        """
        cancels = dict(room.get("tou_mode_cancels") or {})
        if cancels.get(rid) == until:
            return
        now = time.time()
        cancels = {key: value for key, value in cancels.items() if float(value) > now}
        cancels[rid] = until
        try:
            await self.hass.data[DOMAIN]["store"].async_update_room(area_id, {"tou_mode_cancels": cancels})
        except KeyError:
            return
        self._activity_log.record(area_id, now, KIND_MODE, f"tariff rule '{rid}' mode hold cancelled by hand")

    async def _async_release_valves(self, area_id: str, devices: list[dict], *, hand_back: bool = True) -> None:
        """Hand every valve ThermalAccountant pins in this room back to its TRV (#413)."""
        for entity_id, valve in get_valve_entities(devices).items():
            try:
                await async_release_valve(
                    self.hass,
                    entity_id,
                    valve.opening,
                    valve.closing,
                    area_id=area_id,
                    hand_back=hand_back,
                    idle_opening=valve.idle_opening,
                )
            except Exception:  # noqa: BLE001
                _LOGGER.warning("Room '%s': releasing the valve of '%s' failed", area_id, entity_id, exc_info=True)

    def _note_confidence_days(self, room_states: dict[str, dict]) -> None:
        """Daily confidence snapshot per learned room for the analytics model chart."""
        day = dt_util.now().date().isoformat()
        known = set(self._model_manager.get_room_ids())
        for area_id, rs in room_states.items():
            if area_id in known:
                self._model_manager.note_confidence_day(area_id, day, bool(rs.get("rhc_active")))

    def _evaluate_air_quality(self, area_id: str, room: dict, groups: dict | None = None) -> dict[str, Any]:
        """CO2/VOC readings and whether the air is bad, with hysteresis (#267).

        Judged whatever climate control does: the binary sensor and the hint are a measurement,
        like the mold risk. Without a VOC threshold the VOC reading is shown, not judged.
        """
        now = time.time()
        result = dict(_NO_AIR_QUALITY)
        bad: list[str] = []
        # A run ThermalAccountant started before a restart or reload: its air was bad then
        venting = self._ventilation.is_running(self._ventilation_entity(room))
        for kind, threshold in (
            ("co2", room.get("co2_threshold") or DEFAULT_CO2_THRESHOLD),
            ("voc", room.get("voc_threshold")),
        ):
            sensor = room.get(f"{kind}_sensor")
            if not sensor:
                continue
            value = (
                (groups.get(kind) or {}).get("value")
                if groups is not None
                else read_sensor_value(self.hass, sensor, area_id, kind.upper())
            )
            result[kind] = value
            if self._air_quality.evaluate(area_id, kind, value, threshold, now, assume_bad=venting):
                bad.append(kind)
        result["air_quality_bad"] = bool(bad)
        result["air_quality_reason"] = bad[0] if bad else None
        return result

    async def _async_reconcile_ventilation(self, settings: dict, room_states: dict[str, dict]) -> None:
        """Run each room's ventilation entity while its air is bad (#267).

        Against the live store: a room deleted or an entity removed during the cycle no longer
        claims its unit, which then goes off if ThermalAccountant switched it on. Rooms under climate
        control off claim nothing either (#36: nothing switched on; a unit ThermalAccountant runs goes
        off once). One entity in several rooms runs while any of them needs it.
        """
        rooms = rooms_with_area(self.hass, self.hass.data[DOMAIN]["store"].get_rooms())
        wanted: dict[str, bool] = {}
        if settings.get("climate_control_active", True):
            for area_id, room in rooms.items():
                entity_id = self._ventilation_entity(room)
                if not entity_id or not has_air_quality_sensor(room) or not room.get("climate_control_enabled", True):
                    continue
                bad = bool((room_states.get(area_id) or {}).get("air_quality_bad"))
                wanted[entity_id] = wanted.get(entity_id, False) or bad
        try:
            await self._ventilation.async_reconcile(wanted, time.time())
        except Exception:  # noqa: BLE001
            _LOGGER.warning("Ventilation control failed", exc_info=True)
        for area_id, rs in room_states.items():
            entity_id = self._ventilation_entity(rooms.get(area_id) or {})
            rs["ventilation_active"] = bool(entity_id and self._ventilation.is_running(entity_id))
        if self._ventilation.dirty:
            await self.hass.data[DOMAIN]["store"].async_save_settings(
                {"ventilation_state": self._ventilation.get_state()}
            )
            self._ventilation.dirty = False

    async def _async_record_recent_temps(self, room_states: dict[str, dict]) -> None:
        """Feed the short series the dashboard cards draw; seeded from the history once per room."""
        now = time.time()
        for area_id, rs in room_states.items():
            if self.recent_temps.needs_seed(area_id) and self._history_store:
                try:
                    rows = await self.hass.async_add_executor_job(
                        self._history_store.read_detail, area_id, RECENT_WINDOW_S
                    )
                except Exception:  # noqa: BLE001
                    _LOGGER.debug("Room '%s': reading recent history failed", area_id, exc_info=True)
                    rows = []
                self.recent_temps.seed(area_id, rows, now)
            target = self.recent_temps.target_for(
                area_id, rs.get("mode"), rs.get("heat_target"), rs.get("target_temp"), rs.get("cool_target")
            )
            self.recent_temps.add(area_id, now, rs.get("current_temp"), target)

    async def async_room_removed(self, area_id: str) -> None:
        """Remove a deleted room's entities, run state, model and history, then refresh."""
        self._forget_room(area_id)
        self._model_manager.remove_room(area_id)
        if self._history_store:
            await self.hass.async_add_executor_job(self._history_store.remove_room, area_id)
        if self.hass.data[DOMAIN]["store"].get_settings().get("auto_add_interactive_cards"):
            await self.async_sync_manual_action_dashboard_cards()
        await self.async_request_refresh()

    async def async_room_paused(self, area_id: str) -> None:
        """Let a room whose area was deleted rest: entities and run state go, model and history stay (#494).

        The next cycle switches its devices off. No refresh now: it would reach the removed
        entities before HA has taken them down.
        """
        self._forget_room(area_id)

    def _room_still_runs(self, area_id: str) -> bool:
        """Whether a room just processed still has its area and its stored config.

        A pause or delete while the room awaited a device already dropped its run state; what
        the rest of its processing wrote back goes again, a deleted room's model with it.
        """
        store = self.hass.data[DOMAIN]["store"]
        if store.get_room(area_id) is None:
            self._forget_room(area_id)
            self._model_manager.remove_room(area_id)
            return False
        if not rooms_with_area(self.hass, {area_id: {}}):
            self._forget_room(area_id)
            return False
        return True

    async def _async_switch_resting_rooms_off(
        self, stored_rooms: dict[str, dict], running: dict[str, dict], settings: dict
    ) -> None:
        """Switch the devices of a room that started resting off once (#494).

        As the room climate entity's off does: a TRV left at the proportional boost would heat
        on by itself. Inside the cycle, so no cycle running at the same time sends after it.
        Devices a running room drives stay with it. Climate control off sends nothing (#36) and
        leaves the room for the cycle after it is on again. Marked in the store, so a restart does
        not switch them off again; a room running again loses the mark (its area may have come
        back without an event, e.g. a restored backup).
        """
        for area_id, room in stored_rooms.items():
            if area_id in running:
                if room.get(REST_SWITCHED_OFF):
                    await self._async_mark_rest_switched_off(area_id, False)
                continue
            if room.get(REST_SWITCHED_OFF):
                continue
            if not (settings.get("climate_control_active", True) and room.get("climate_control_enabled", True)):
                continue
            driven = {eid for other in running.values() for eid in get_all_entity_ids(other.get("devices", []))}
            devices = [d for d in room.get("devices", []) if d.get("entity_id") not in driven]
            live = (self.rooms or {}).get(area_id, {})
            targets = TargetTemps(heat=live.get("heat_target"), cool=live.get("cool_target"))
            await self._async_switch_devices_off(area_id, devices, targets)
            await self._async_release_valves(area_id, devices, hand_back=False)
            await self._async_mark_rest_switched_off(area_id, True)

    def note_room_deleted(self, area_id: str, room: dict) -> bool:
        """Remember a room deleted in the panel, so the next cycle switches its devices off.

        Returns False when ThermalAccountant did not drive them (resting room already off, control off,
        outdoor area), then nothing is sent. Not now: a cycle running at the same time could
        still send the room's last command after it.
        """
        if room.get(REST_SWITCHED_OFF) or room.get("is_outdoor") or not room.get("climate_control_enabled", True):
            return False
        live = (self.rooms or {}).get(area_id, {})
        targets = TargetTemps(heat=live.get("heat_target"), cool=live.get("cool_target"))
        self._deleted_rooms_to_switch_off[area_id] = (room.get("devices", []), targets)
        return True

    async def _async_switch_deleted_rooms_off(self, settings: dict) -> None:
        """Switch the devices of rooms deleted since the last cycle off, as resting does (#494).

        Global climate control off drops them unsent (#36): turning it on later must not reach
        devices no room is configured for anymore. A room created again meanwhile keeps its devices.
        Against the live store, not the cycle's snapshot: a delete while the cycle awaited the
        forecast would still find the room there and skip it.
        """
        if not self._deleted_rooms_to_switch_off:
            return
        pending, self._deleted_rooms_to_switch_off = self._deleted_rooms_to_switch_off, {}
        if not settings.get("climate_control_active", True):
            return
        running = rooms_with_area(self.hass, self.hass.data[DOMAIN]["store"].get_rooms())
        driven = {eid for other in running.values() for eid in get_all_entity_ids(other.get("devices", []))}
        for area_id, (devices, targets) in pending.items():
            if area_id in running:
                continue
            own = [d for d in devices if d.get("entity_id") not in driven]
            await self._async_switch_devices_off(area_id, own, targets)
            await self._async_release_valves(area_id, own, hand_back=False)

    async def _async_mark_rest_switched_off(self, area_id: str, value: bool) -> None:
        try:
            await self.hass.data[DOMAIN]["store"].async_update_room(area_id, {REST_SWITCHED_OFF: value})
        except KeyError:
            pass  # deleted in the settings panel meanwhile

    def _forget_room(self, area_id: str) -> None:
        """Drop a room's entities and in-memory run state."""
        from homeassistant.helpers import entity_registry as er

        registry = er.async_get(self.hass)

        # Remove entities owned by exactly this area. Exact-match the known
        # per-room suffixes so a shorter area_id (e.g. `bedroom`) does not also
        # remove a longer room's entities (`bedroom_2_l_*`). (#340)
        owned_uids = {f"{DOMAIN}_{area_id}{suffix}" for suffix in ROOM_ENTITY_SUFFIXES}
        entries_to_remove = [
            entity_entry.entity_id
            for entity_entry in registry.entities.values()
            if entity_entry.platform == DOMAIN
            and isinstance(entity_entry.unique_id, str)
            and (
                entity_entry.unique_id in owned_uids
                or ((pair := _manual_fan_uid_pair(entity_entry.unique_id)) is not None and area_id in pair)
            )
        ]

        for entity_id in entries_to_remove:
            registry.async_remove(entity_id)

        # Clean up in-memory state
        self._window_manager.remove_room(area_id)
        self._previous_modes.pop(area_id, None)
        self._override_seeded_at.pop(area_id, None)
        self._rooms_to_switch_off.discard(area_id)
        self._rooms_switched_off.discard(area_id)
        self._last_valid_temps.pop(area_id, None)
        self._readout_samples.pop(area_id, None)
        self.recent_temps.forget(area_id)
        self._had_valid_temp.discard(area_id)
        self._startup_guard_warned.discard(area_id)
        self._block_temp_warned = {k for k in self._block_temp_warned if k[0] != area_id}
        self._ekf_training.remove_room(area_id)
        self._energy_ledger.remove_room(area_id)
        self._pending_predictions.pop(area_id, None)
        self._activity_prev.pop(area_id, None)
        self._activity_log.drop(area_id)
        self._model_inputs.pop(area_id, None)
        self._residual_tracker.remove_room(area_id)
        self._residual_learner.remove_room(area_id)
        self._rebound_tracker.remove_room(area_id)
        self._ancillary_tracker.remove_room(area_id)
        self._cover_orchestrator.remove_room(area_id)
        self._entity_areas.discard(area_id)
        self._mode_on_since.pop(area_id, None)
        self._idle_since.pop(area_id, None)
        self._last_run_pf.pop(area_id, None)
        self._mode_seeded.discard(area_id)
        self._switch_entity_areas.discard(area_id)
        self._climate_control_switch_areas.discard(area_id)
        self._virtual_opening_window_areas.discard(area_id)
        self._virtual_opening_door_pairs = {pair for pair in self._virtual_opening_door_pairs if area_id not in pair}
        self._virtual_openings.remove_room(area_id)
        self._binary_sensor_entity_areas.discard(area_id)
        self._manual_action_binary_areas.discard(area_id)
        self._manual_action_button_areas.discard(area_id)
        self._manual_action_fan_sensor_pairs = {
            pair for pair in self._manual_action_fan_sensor_pairs if area_id not in pair
        }
        self._manual_action_fan_binary_pairs = {
            pair for pair in self._manual_action_fan_binary_pairs if area_id not in pair
        }
        self._manual_action_fan_button_pairs = {
            pair for pair in self._manual_action_fan_button_pairs if area_id not in pair
        }
        self._air_quality_entity_areas.discard(area_id)
        self._air_quality.remove_room(area_id)
        self._climate_entity_areas.discard(area_id)
        for prompt in self._manual_actions.drop_room(area_id):
            dismiss_manual_action_prompt(self.hass, str(prompt.get("id") or ""))
        self._heat_source_states.pop(area_id, None)
        self._coil_dry_manager.remove_room(area_id)

    def cleanup_orphaned_entities(self) -> None:
        """Remove entities that no longer match any registered entity type.

        Called at startup to clean up entities from removed features.
        """
        from homeassistant.helpers import entity_registry as er

        store = self.hass.data[DOMAIN]["store"]
        rooms = rooms_with_area(self.hass, store.get_rooms())
        registry = er.async_get(self.hass)

        # Global entities (not per-room) that should never be cleaned up
        global_uids = {f"{DOMAIN}_vacation", f"{DOMAIN}_climate_control"}

        to_remove: list[str] = []
        for entity_entry in registry.entities.values():
            # Foreign platforms (e.g. input_boolean helpers) can share the thermalaccountant_ prefix (#433).
            if entity_entry.platform != DOMAIN:
                continue
            uid = entity_entry.unique_id
            if not isinstance(uid, str) or not uid.startswith(f"{DOMAIN}_"):
                continue
            if uid in global_uids:
                continue

            fan_pair = _manual_fan_uid_pair(uid)
            if fan_pair is not None:
                if fan_pair in self.manual_action_fan_pairs():
                    continue
                to_remove.append(entity_entry.entity_id)
                continue

            if uid.startswith(f"{DOMAIN}_door_") and uid.endswith("_virtual"):
                pair_raw = uid.removeprefix(f"{DOMAIN}_door_").removesuffix("_virtual")
                parts = pair_raw.split(":")
                pair = tuple(sorted(parts)) if len(parts) == 2 else ()
                if (
                    len(pair) == 2
                    and pair[0] in rooms
                    and pair[1] in rooms
                    and pair in mapped_virtual_door_pairs(store.get_map())
                ):
                    continue
                to_remove.append(entity_entry.entity_id)
                continue

            # Match uid to an owning room via exact suffix matching (#340).
            parts = uid.removeprefix(f"{DOMAIN}_")
            match = _match_room_entity(parts, rooms)

            if match is None:
                # No room owns this uid — removed room or removed feature.
                to_remove.append(entity_entry.entity_id)
                continue

            area_id, suffix = match
            if suffix in COVER_ENTITY_SUFFIXES and not rooms[area_id].get("covers"):
                # Cover entity for a room without covers configured — orphaned.
                to_remove.append(entity_entry.entity_id)
            elif suffix in AIR_QUALITY_ENTITY_SUFFIXES and not has_air_quality_sensor(rooms[area_id]):
                to_remove.append(entity_entry.entity_id)
            elif suffix == "_virtual_window" and rooms[area_id].get("window_sensors"):
                to_remove.append(entity_entry.entity_id)

        for eid in to_remove:
            _LOGGER.info("Removing orphaned entity: %s", eid)
            registry.async_remove(eid)

    # ------------------------------------------------------------------
    # Public thermal API
    # ------------------------------------------------------------------

    def reset_thermal_room(self, area_id: str) -> None:
        """Reset thermal model, EKF state, and residual tracking for one room."""
        self._model_manager.remove_room(area_id)
        self._ekf_training.last_temps.pop(area_id, None)
        self._residual_tracker.clear_room(area_id)
        self._residual_learner.remove_room(area_id)

    def reset_thermal_all(self) -> list[str]:
        """Reset all thermal models. Returns list of affected room IDs."""
        room_ids = self._model_manager.get_room_ids()
        self._model_manager = RoomModelManager()
        self._ekf_training.set_model_manager(self._model_manager)
        self._cover_orchestrator.set_model_manager(self._model_manager)
        self._ekf_training.last_temps.clear()
        self._residual_tracker.clear_all()
        self._residual_learner.clear_all()
        return room_ids

    def reset_learned_offsets(self, entity_id: str) -> dict:
        """Drop every learned correction for one instrument.

        The panel's offset box clears both learners at once: the sensor's
        calibration EMA and all of a unit's head-offset directions. Returns the
        pruned settings payload so the caller can persist it.
        """
        self._head_offsets.clear(entity_id)
        self._sensor_offsets.clear(entity_id)
        return {
            "ac_head_offsets": self._head_offsets.get_state(),
            "sensor_cal_offsets": self._sensor_offsets.get_state(),
        }

    def boost_learning(self, area_id: str) -> int | None:
        """Boost EKF covariance for a room. Returns n_observations, None without a model."""
        return self._model_manager.boost_learning(area_id)

    def clear_cover_override(self, area_id: str) -> None:
        """Clear a user cover override so automatic cover control resumes."""
        self._cover_orchestrator.clear_user_override(area_id)

    @property
    def history_store(self) -> HistoryStore | None:
        """Access to history store for cleanup operations."""
        return self._history_store

    # ------------------------------------------------------------------
    # Master device control
    # ------------------------------------------------------------------

    def _collect_member_room_modes(
        self,
        members: list[str],
        room_states: dict[str, dict],
        rooms_config: dict[str, dict],
        settings: dict,
    ) -> list[str]:
        """Collect room modes for rooms containing group member devices.

        When heat-source orchestration is active for a room, the room is
        only counted if the orchestration decision includes this group's
        device types.  Prevents a boiler master from activating when only
        the AC (secondary) is heating, and vice versa. (#168) A heat only
        room with thermostats heats through its TRVs alone (#476).
        """
        if not settings.get("climate_control_active", True):
            return []
        member_set = set(members)
        modes: list[str] = []
        for area_id, room in rooms_config.items():
            if not room.get("climate_control_enabled", True):
                continue
            if room.get("is_outdoor", False):
                continue
            device_eids = {d.get("entity_id", "") for d in room.get("devices", [])}
            if not (device_eids & member_set):
                continue
            rs = room_states.get(area_id)
            if not rs:
                continue
            commanded = rs.get("commanded_mode", rs.get("mode", MODE_IDLE))

            # Heating only: skip this room when its active heat sources don't
            # include this group's device types.
            if commanded == MODE_HEATING and not room_contributes_to_group(
                room.get("devices", []), member_set, self._heating_sources(room, rs)
            ):
                continue

            modes.append(commanded)
        return modes

    @staticmethod
    def _heating_sources(room: dict, room_state: dict) -> str | None:
        """Which of a heating room's devices run, as `room_contributes_to_group` reads it."""
        if ac_heating_excluded(room):
            return "primary"
        if room.get("heat_source_orchestration", False):
            return room_state.get("active_heat_sources")
        return None

    def _waiting_for_first_reading(self, area_id: str) -> bool:
        """True while a room has had no valid reading since startup, within the grace period."""
        return area_id not in self._had_valid_temp and time.monotonic() - self._startup_ts < MAX_SENSOR_STALENESS

    def _any_member_room_waiting(self, members: list[str], rooms_config: dict[str, dict]) -> bool:
        """Return True when a member room has no temperature reading or window state yet."""
        member_set = set(members)
        for area_id, room in rooms_config.items():
            waiting_for_temp = bool(room.get("temperature_sensor")) and self._waiting_for_first_reading(area_id)
            if not waiting_for_temp and not self._window_manager.is_pending(area_id):
                continue
            if room.get("is_outdoor", False) or not room.get("climate_control_enabled", True):
                continue
            device_eids = {d.get("entity_id", "") for d in room.get("devices", [])}
            if device_eids & member_set:
                return True
        return False

    def _resolve_master_hvac_mode(self, master_entity: str, action: str) -> str | None:
        """Map action to supported hvac_mode for master entity. Returns None if unsupported."""
        state = self.hass.states.get(master_entity)
        if state is None or state.state in ("unavailable", "unknown"):
            return None
        supported = state.attributes.get("hvac_modes", [])
        if action == "idle":
            if "off" in supported:
                return "off"
            _LOGGER.warning(
                "Master '%s': 'off' not supported, cannot turn idle (available: %s)",
                master_entity,
                supported,
            )
            return None
        if action in supported:
            return action
        if "heat_cool" in supported:
            return "heat_cool"
        if "auto" in supported:
            return "auto"
        _LOGGER.warning(
            "Master '%s': mode '%s' not supported (available: %s)",
            master_entity,
            action,
            supported,
        )
        return None

    async def _async_wake_member_zone(
        self,
        group: CompressorGroupConfig,
        room_states: dict[str, dict],
        rooms_config: dict[str, dict],
    ) -> None:
        """Pre-activate a member zone for ducted multi-zone systems.

        Ducted systems (e.g. AirTouch) require at least one active zone
        before the outdoor unit can start.  When all zones are off, set
        one to fan_only (always available) to enable outdoor unit startup.
        """
        for eid in group.members:
            state = self.hass.states.get(eid)
            if state is not None and state.state not in ("off", "unavailable", "unknown"):
                return

        member_set = set(group.members)
        wake_eid: str | None = None
        # ACs of heat only rooms with thermostats never run there (#476)
        sitting_out = {
            eid
            for room in rooms_config.values()
            if ac_heating_excluded(room)
            for eid in get_ac_eids(room.get("devices", []))
        }

        for area_id, room in rooms_config.items():
            if not room.get("climate_control_enabled", True):
                continue
            if room.get("is_outdoor", False):
                continue
            rs = room_states.get(area_id)
            if not rs:
                continue
            commanded = rs.get("commanded_mode", rs.get("mode", MODE_IDLE))
            if commanded == MODE_IDLE:
                continue
            devices = room.get("devices", [])
            sources = self._heating_sources(room, rs) if commanded == MODE_HEATING else None
            for dev in devices:
                eid = dev.get("entity_id", "")
                if eid not in member_set or not room_contributes_to_group(devices, {eid}, sources):
                    continue
                zone_state = self.hass.states.get(eid)
                if zone_state and "fan_only" in (zone_state.attributes.get("hvac_modes") or []):
                    wake_eid = eid
                    break
            if wake_eid:
                break

        if not wake_eid:
            # A device of a resting room (#494) or of a room without control (#36)
            # would be woken with no cycle to switch it off again
            stored = self.hass.data[DOMAIN]["store"].get_rooms()
            known = {
                eid
                for room in (*stored.values(), *rooms_config.values())
                for eid in get_all_entity_ids(room.get("devices", []))
            }
            controlled = {
                eid
                for room in rooms_config.values()
                if room.get("climate_control_enabled", True) and not room.get("is_outdoor", False)
                for eid in get_all_entity_ids(room.get("devices", []))
            }
            unruled = known - controlled
            for eid in group.members:
                if eid in sitting_out or eid in unruled:
                    continue
                zone_state = self.hass.states.get(eid)
                if zone_state and "fan_only" in (zone_state.attributes.get("hvac_modes") or []):
                    wake_eid = eid
                    break

        if not wake_eid:
            _LOGGER.debug(
                "Group '%s': no zone supports fan_only for pre-activation",
                group.name,
            )
            return

        try:
            await self.hass.services.async_call(
                "climate",
                "set_hvac_mode",
                {"entity_id": wake_eid, "hvac_mode": "fan_only"},
                blocking=True,
                context=make_thermalaccountant_context(),
            )
            # Only a room's own cycle reports the zone stopped again; a zone of no room
            # would stay a running member for good and cancel the group's min run
            if any(wake_eid in get_all_entity_ids(r.get("devices", [])) for r in rooms_config.values()):
                self._compressor_manager.update_member(wake_eid, True)
            else:
                self._woken_zones[group.id] = wake_eid
            _LOGGER.debug(
                "Master '%s' (group '%s'): pre-activated zone '%s' (fan_only)",
                group.master_entity,
                group.name,
                wake_eid,
            )
        except Exception:  # noqa: BLE001
            _LOGGER.warning(
                "Master '%s' (group '%s'): failed to pre-activate zone '%s'",
                group.master_entity,
                group.name,
                wake_eid,
                exc_info=True,
            )

    async def _async_release_woken_zone(self, gid: str, rooms_config: dict[str, dict]) -> None:
        """Switch a zone of no room off again that was woken for the master, once the master is idle.

        No room cycle ever sends that zone anything, so without this it ran fan_only for good.
        Left alone when a room took the zone over or someone switched it to another mode.
        """
        eid = self._woken_zones.pop(gid, None)
        if eid is None or any(eid in get_all_entity_ids(r.get("devices", [])) for r in rooms_config.values()):
            return
        state = self.hass.states.get(eid)
        if state is None or state.state != "fan_only":
            return
        try:
            await self.hass.services.async_call(
                "climate",
                "set_hvac_mode",
                {"entity_id": eid, "hvac_mode": "off"},
                blocking=True,
                context=make_thermalaccountant_context(),
            )
        except Exception:  # noqa: BLE001
            self._woken_zones.setdefault(gid, eid)
            _LOGGER.warning("Group '%s': failed to switch woken zone '%s' off", gid, eid, exc_info=True)

    async def _async_control_master_devices(
        self,
        room_states: dict[str, dict],
        rooms_config: dict[str, dict],
        settings: dict,
    ) -> None:
        """Control master devices based on aggregate demand from member rooms.

        Groups with master_entity get climate commands + optional script.
        Groups with only action_script (no master_entity) get script-only mode.
        """
        if not settings.get("climate_control_active", True):
            return
        for gid, group in self._compressor_manager.get_groups().items():
            if not group.master_entity and not group.action_script and not group.enforce_uniform_mode:
                continue
            try:
                has_master = bool(group.master_entity)

                # 1. Check master entity availability (only when configured)
                master_state = None
                if has_master:
                    master_state = self.hass.states.get(group.master_entity)
                    if master_state is None or master_state.state in (
                        "unavailable",
                        "unknown",
                    ):
                        _LOGGER.warning(
                            "Master '%s' (group '%s'): entity unavailable, skipping",
                            group.master_entity,
                            group.name,
                        )
                        continue

                # 2. Collect member room modes
                modes = self._collect_member_room_modes(
                    group.members,
                    room_states,
                    rooms_config,
                    settings,
                )

                # 3. Resolve desired action
                new_action = resolve_master_action(
                    modes,
                    group.conflict_resolution,
                    self.outdoor_temp_effective,
                    settings.get("outdoor_heating_max", DEFAULT_OUTDOOR_HEATING_MAX),
                )

                # Startup guard: don't idle the master while a member room is
                # still waiting for its first temperature reading.
                if new_action == "idle" and self._any_member_room_waiting(group.members, rooms_config):
                    continue

                # 4. Get previous state for transition detection
                state = self._compressor_manager.get_state(gid)
                prev_action = state.master_action if state else None

                # 5. Control master climate entity (when configured)
                if has_master:
                    # Min-run/min-off guard: prevent master short-cycling
                    if not self._compressor_manager.check_master_can_switch(gid, new_action):
                        continue

                    resolved_mode = self._resolve_master_hvac_mode(group.master_entity, new_action)

                    # Skip when mode is unsupported
                    if resolved_mode is None:
                        if new_action != "idle":
                            _LOGGER.warning(
                                "Master '%s' (group '%s'): cannot resolve mode for action '%s', skipping",
                                group.master_entity,
                                group.name,
                                new_action,
                            )
                        continue

                    # Redundancy check — compare resolved mode with actual entity state
                    if master_state is not None and master_state.state == resolved_mode:
                        self._compressor_manager.set_master_action(gid, new_action)
                        if new_action == "idle":
                            await self._async_release_woken_zone(gid, rooms_config)
                        # Still call script if action changed
                        if new_action != prev_action and group.action_script:
                            await self._call_action_script(group, state, new_action)
                        continue

                    # Pre-activate a zone for ducted multi-zone systems where
                    # the outdoor unit requires at least one active zone (#135).
                    if new_action != "idle" and (prev_action is None or prev_action == "idle"):
                        await self._async_wake_member_zone(group, room_states, rooms_config)

                    # Send climate command
                    try:
                        await self.hass.services.async_call(
                            "climate",
                            "set_hvac_mode",
                            {
                                "entity_id": group.master_entity,
                                "hvac_mode": resolved_mode,
                            },
                            blocking=True,
                            context=make_thermalaccountant_context(),
                        )
                    except Exception:  # noqa: BLE001
                        _LOGGER.warning(
                            "Master '%s' (group '%s'): failed to set hvac_mode '%s'",
                            group.master_entity,
                            group.name,
                            resolved_mode,
                            exc_info=True,
                        )
                        continue  # don't update state on failed command
                    if new_action == "idle":
                        await self._async_release_woken_zone(gid, rooms_config)

                # 6. Call action script on transition
                if new_action != prev_action and group.action_script:
                    await self._call_action_script(group, state, new_action)

                # 7. Update state + log transition
                if new_action != prev_action:
                    label = group.master_entity or group.action_script or f"group:{group.id}"
                    _LOGGER.info(
                        "Master '%s' (group '%s'): %s -> %s",
                        label,
                        group.name,
                        prev_action,
                        new_action,
                    )
                self._compressor_manager.set_master_action(gid, new_action)

            except Exception:  # noqa: BLE001
                _LOGGER.warning(
                    "Master device control failed for group '%s'",
                    group.name,
                    exc_info=True,
                )

    async def _call_action_script(
        self,
        group: CompressorGroupConfig,
        state: CompressorGroupState | None,
        new_action: str,
    ) -> None:
        """Call the group's action script with transition variables."""
        script_state = self.hass.states.get(group.action_script)
        if script_state is None:
            _LOGGER.warning(
                "Master group '%s': action script '%s' not found",
                group.name,
                group.action_script,
            )
            return
        try:
            await self.hass.services.async_call(
                "script",
                "turn_on",
                {
                    "entity_id": group.action_script,
                    "variables": {
                        "action": new_action,
                        "master_entity": group.master_entity,
                        "members": group.members,
                        "active_members": [eid for eid in group.members if state and eid in state.active_members],
                    },
                },
                blocking=False,
                context=make_thermalaccountant_context(),
            )
        except Exception:  # noqa: BLE001
            _LOGGER.warning(
                "Master group '%s': action script '%s' failed",
                group.name,
                group.action_script,
                exc_info=True,
            )
