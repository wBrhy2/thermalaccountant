"""Constants for the ThermalAccountant integration."""

import json
import time
from pathlib import Path
from typing import Any, NamedTuple, TypeGuard

from homeassistant.const import Platform
from homeassistant.core import Context

DOMAIN = "thermalaccountant"
# manifest.json is the single source of truth: Home Assistant reads it before
# any integration code loads, so VERSION is derived from it rather than kept
# as a second literal that could drift during a release.
VERSION = json.loads((Path(__file__).parent / "manifest.json").read_text(encoding="utf-8"))["version"]

# v3.0 rename compatibility (ThermalAccountant was forked from RoomMind).
# These literals must keep the old spelling; the name sweep must never touch
# them. The migration layer in migrate.py plus the card/panel aliases use them.
LEGACY_DOMAIN = "roommind"
LEGACY_ENTITY_PREFIX = "roommind_"
LEGACY_ACTIVITY_LOG_FILENAME = "roommind_activity.json"
LEGACY_HISTORY_DIR = "roommind_history"
LEGACY_PANEL_URL_PATH = "roommind"
LEGACY_CARD_TAG = "roommind-room-card"
HISTORY_DIR_NAME = f"{DOMAIN}_history"

# Platforms
PLATFORMS = [Platform.SENSOR, Platform.SWITCH, Platform.BINARY_SENSOR, Platform.BUTTON, Platform.CLIMATE]

# Climate modes
CLIMATE_MODE_AUTO = "auto"
CLIMATE_MODE_HEAT_ONLY = "heat_only"
CLIMATE_MODE_COOL_ONLY = "cool_only"
# Parked modes: ThermalAccountant stops its temperature control and holds the room's
# devices in the matching HVAC mode instead. ``device_auto`` is the device's
# own automatic mode (HA's ``auto``, distinct from ``heat_cool``); ``off``
# switches the devices off (the ``climate_control_enabled`` switch keeps its
# separate "stop controlling, keep the mode" meaning).
CLIMATE_MODE_FAN_ONLY = "fan_only"
CLIMATE_MODE_DRY = "dry"
CLIMATE_MODE_DEVICE_AUTO = "device_auto"
CLIMATE_MODE_OFF = "off"
CLIMATE_MODES = [
    CLIMATE_MODE_AUTO,
    CLIMATE_MODE_HEAT_ONLY,
    CLIMATE_MODE_COOL_ONLY,
    CLIMATE_MODE_FAN_ONLY,
    CLIMATE_MODE_DRY,
    CLIMATE_MODE_DEVICE_AUTO,
    CLIMATE_MODE_OFF,
]
# Modes with normal temperature control versus the parked (pass-through) ones.
CLIMATE_CONTROL_MODES = [CLIMATE_MODE_AUTO, CLIMATE_MODE_HEAT_ONLY, CLIMATE_MODE_COOL_ONLY]
CLIMATE_PARK_MODES = [CLIMATE_MODE_FAN_ONLY, CLIMATE_MODE_DRY, CLIMATE_MODE_DEVICE_AUTO, CLIMATE_MODE_OFF]
# Parked room mode -> HVAC mode sent to the room's climate devices.
CLIMATE_PARK_HVAC = {
    CLIMATE_MODE_FAN_ONLY: "fan_only",
    CLIMATE_MODE_DRY: "dry",
    CLIMATE_MODE_DEVICE_AUTO: "auto",
    CLIMATE_MODE_OFF: "off",
}

# Override types
OVERRIDE_BOOST = "boost"
OVERRIDE_ECO = "eco"
OVERRIDE_CUSTOM = "custom"
OVERRIDE_TYPES = [OVERRIDE_BOOST, OVERRIDE_ECO, OVERRIDE_CUSTOM]
# Grace period after the override entity is switched on before the seeded
# override is evaluated; the caller's real targets normally arrive within it (#447).
OVERRIDE_TURN_ON_REFRESH_DELAY_S = 3.0
# A hold "until the schedule changes" while the schedule cannot be read ends after this
# (h, same as the dashboard card's fallback without a schedule) instead of never
SCHEDULE_UNREADABLE_HOLD_HOURS = 4
# Device overrides stick for a room-set hold: 30-minute steps up to a day.
# Stored as minutes; None = until the next schedule change, 0 = until changed back.
DEVICE_OVERRIDE_HOLD_STEP_MINUTES = 30
DEVICE_OVERRIDE_HOLD_MAX_MINUTES = 1440

# Room modes
MODE_IDLE = "idle"
MODE_HEATING = "heating"
MODE_COOLING = "cooling"
# Live modes while the room sits in a parked climate mode (no heating or
# cooling control, the devices hold their HVAC mode instead)
MODE_FAN = "fan"
MODE_DRY = "dry"
MODE_DEVICE_AUTO = "device_auto"
# Parked climate mode -> live room mode
CLIMATE_PARK_MODE_TO_LIVE = {
    CLIMATE_MODE_FAN_ONLY: MODE_FAN,
    CLIMATE_MODE_DRY: MODE_DRY,
    CLIMATE_MODE_DEVICE_AUTO: MODE_DEVICE_AUTO,
}

# Global control strategy (settings["control_mode"]). Missing value = RHC, which
# is what every install ran before the setting was read by the controller.
# RHC (receding-horizon control) replaced the name "mpc" in 3.1; the legacy
# stored value is normalized to RHC on load (store.async_load) and accepted
# once on settings writes from stale panel assets.
CONTROL_MODE_RHC = "rhc"
CONTROL_MODE_BANGBANG = "bangbang"
LEGACY_CONTROL_MODE_MPC = "mpc"
DEFAULT_CONTROL_MODE = CONTROL_MODE_RHC
DEFAULT_CURRENCY_SYMBOL = "$"

# Schedule states
SCHEDULE_STATE_ON = "on"

# Defaults
DEFAULT_COMFORT_TEMP = 21.0
DEFAULT_ECO_TEMP = 17.0

# Split heat/cool defaults
DEFAULT_COMFORT_HEAT = 21.0
DEFAULT_COMFORT_COOL = 24.0
DEFAULT_ECO_HEAT = 17.0

# What set a room's targets, recorded with the history for the analytics chart; "" = schedule
TARGET_REASON_OVERRIDE = "override"
TARGET_REASON_VACATION = "vacation"
TARGET_REASON_AWAY = "away"
TARGET_REASON_VACANT = "vacant"

# Per room: how far the schedule target may move with the electricity price (0 = off)
MAX_PRICE_SHIFT_K = 2.0
DEFAULT_ECO_COOL = 27.0

# Activity log: the opt-in 24h rolling buffer of control decisions (mode,
# target, setpoint and gate changes) plus the current RHC plan, shown on the
# panel's Activity tab. The JSON file is a disposable cache of the buffer, not
# an analytics source; switching the feature off deletes it.
DEFAULT_ACTIVITY_LOG_ENABLED = False
ACTIVITY_LOG_WINDOW_S = 24 * 3600
ACTIVITY_LOG_MAX_EVENTS = 4000
ACTIVITY_LOG_SAVE_INTERVAL_S = 60.0
ACTIVITY_LOG_FILENAME = "thermalaccountant_activity.json"
# RHC plan horizon cap: a 16 h / 5 min plan is 192 blocks; the tab shows the
# first 8 h, which is what a decision review reads anyway.
ACTIVITY_LOG_PLAN_BLOCKS = 96

# Minutes all occupancy sensors must report "off" before an empty room drops to eco (#180)
DEFAULT_OCCUPANCY_ECO_DELAY_MINUTES = 15
# Shorter delays flip the target on every motion-sensor edge and flood battery TRVs with setpoints
MIN_OCCUPANCY_ECO_DELAY_MINUTES = 5

# "Manual while occupied": minutes the room must stay empty before it returns to ThermalAccountant;
# the floor is 1, a room that just emptied should come back promptly (#590)
DEFAULT_OCCUPANCY_MANUAL_RESUME_DELAY_MINUTES = 15
MIN_OCCUPANCY_MANUAL_RESUME_DELAY_MINUTES = 1

# Air quality (#267). CO2: UBA rates < 1000 ppm harmless, 1000-2000 ppm ventilate more
DEFAULT_CO2_THRESHOLD = 1000
MIN_CO2_THRESHOLD = 800
MAX_CO2_THRESHOLD = 5000
# Good again below 80 % of the threshold (1000 -> 800 ppm); own hysteresis choice, not a UBA value
AIR_QUALITY_CLEAR_FACTOR = 0.8
VENTILATION_DOMAINS = ("fan", "switch", "input_boolean")
VENTILATION_MIN_RUN_MINUTES = 15

# Context identifier for ThermalAccountant-initiated service calls.
# The VALUE deliberately stays "roommind": user automations written against the
# upstream RoomMind project guard on parent_id == "roommind" to ignore
# integration-originated climate changes (loop guards). Changing the value would
# silently break those guards after the v3.0 migration.
THERMALACCOUNTANT_CONTEXT_ID = "roommind"


def make_thermalaccountant_context() -> Context:
    """Create a HA Context tagged as originating from ThermalAccountant."""
    return Context(parent_id=THERMALACCOUNTANT_CONTEXT_ID)


class TargetTemps(NamedTuple):
    """Dual-target temperatures for heating and cooling."""

    heat: float | None = None  # None = don't heat / force off
    cool: float | None = None  # None = don't cool / force off


# Plausibility bounds for resolved room target temperatures (°C).
# Schedule blocks are free-form YAML, so a typo (110 instead of 11) would
# otherwise be heated against for hours (#395). Same range as the override
# climate entity in climate.py, which imports these.
MIN_TARGET_TEMP = 5.0
MAX_TARGET_TEMP = 35.0

# Smart control defaults
BANGBANG_HEAT_HYSTERESIS = 0.2  # °C below target → start heating (bang-bang fallback)
BANGBANG_COOL_HYSTERESIS = 0.2  # °C above target → start cooling (bang-bang fallback)
DEFAULT_OUTDOOR_COOLING_MIN = 16  # Hard block: NEVER cool if outdoor < this
DEFAULT_OUTDOOR_HEATING_MAX = 22  # Don't heat if outdoor > this
HEATING_BOOST_TARGET = 30  # Fallback TRV heating boost (used when entity max_temp unavailable)
AC_HEATING_BOOST_TARGET = 30  # Fallback AC heating boost (used when entity max_temp unavailable)
AC_COOLING_BOOST_TARGET = 16  # Fallback AC cooling boost (used when entity min_temp unavailable)
MIN_POWER_FRACTION = 0.15  # Minimum non-zero power fraction (prevents TRV dead zone)
# The price-aware optimizer runs this fixed comfort/energy balance; the old
# Priority slider is gone and preference is expressed through the price
# participation switches and the price limits (bounds, swing, max time).
DEFAULT_COMFORT_WEIGHT = 70
APPROACH_RATE = 1.0  # Gap fraction closed per block (full approach); the deadbeat plan
AC_BOOST_DELTA_MAX = 50.0  # AC setpoint lead ceiling: finite but above any real device range, so the cap never binds

# RHC with stand-in priors during the learning phase.
# Rooms with variable-speed compressors should not ride the bang-bang fallback:
# full-power setpoints are their worst-COP corner. While the thermal model is
# uncalibrated, the RHC plans from the seed model with a clamped output instead.
PRIOR_RHC_SETPOINT_DELTA_C = 2.0  # Proportional setpoints stay within ±2 °C of the target while learning
PRIOR_RHC_PF_FLOOR = 0.5  # Power-fraction ceiling at confidence 0, rising to 1.0 as the model calibrates
PRIOR_RHC_ASSUMED_CAPACITY_W = (
    2500.0  # Heater size assumed for an uncalibrated compressor room (W), when the room sets none
)
PRIOR_RHC_LEGACY_HEATER_W = 800.0  # The size the EKF default prior already implies (beta_h 3.0 °C/h ↔ 800 W), so the W→β map keeps legacy rooms unchanged
PRIOR_RHC_Q_MIN_W = 100.0
PRIOR_RHC_Q_MAX_W = 20000.0
PROPORTIONAL_DEADBAND_C = 0.5  # Minimum proportional setpoint change (°C) to resend, in the gentle regime
PROPORTIONAL_DEADBAND_NEAR_TARGET_C = 0.2  # Finer proportional deadband (°C) within 1°C of target
PROPORTIONAL_SETPOINT_DWELL_SECONDS = 300  # Minimum time a proportional setpoint stays on the device before a recomputed one replaces it (one RHC block, #317)
PROPORTIONAL_SETPOINT_REPORT_SECONDS = (
    60  # A device still showing another setpoint this long after a send dropped it; sent again once within the dwell
)
PROPORTIONAL_SETPOINT_REPORT_TOLERANCE = (
    0.5  # K a shown setpoint may differ from the sent one (device rounding) before it counts as dropped
)
BOOST_CAP_FALLBACK_STEP = 0.5  # Distance kept below a device's max_temp for proportional heating setpoints when it reports no target_temp_step (#396)
# Direct valve control (#413): TRVs whose valve opening ThermalAccountant sets through number entities
VALVE_DWELL_SECONDS = 600  # Minimum time a valve position stays before a small correction moves the motor again
VALVE_DEADBAND_PCT = 5  # Smaller position changes are not sent
VALVE_OVERSHOOT_STOP_K = 0.5  # A modulating valve closes this far above the target whatever the model says
VALVE_PROPORTIONAL_BAND_K = 1.0  # A modulating valve opens 100 % further per this many K below the target
# AC sensor offset (device reading - room sensor while the compressor runs), see HeadOffsetTracker
HEAD_OFFSET_SETTLE_S = 240  # Running time before readings count: the offset builds up with the airflow after a start
HEAD_OFFSET_ALPHA = 0.05  # EMA weight per reading (one per 30 s cycle: ~10 min of running to follow a change)
HEAD_OFFSET_MIN_SAMPLES = 10  # Readings before the offset is applied to setpoints
HEAD_OFFSET_MAX_K = 4.0  # Larger differences are a misplaced or broken sensor, not a real offset to learn
HEAD_OFFSET_GRID_K = 0.5  # Applied offsets are multiples of this; below a quarter of a degree nothing changes
HEAD_OFFSET_HYSTERESIS_K = 0.375  # The applied offset moves only once the learned one is this far from it
# Comfort-weighted cost (°C² equivalent) of starting a run, for slow heating systems (UFH) only.
# Fast systems get a start hysteresis in the controller; UFH keeps the optimizer's decisions
# and toggled heat/idle every 30 s cycle at the target without it (#429).
SLOW_SYSTEM_START_PENALTY = 1.0

# ---------------------------------------------------------------------------
# Ancillary heat sources (ovens, water heaters, dryers, …) — see AncillaryHeatTracker
# and ThermalEKF's beta_a channels.
# ---------------------------------------------------------------------------
ANCILLARY_SOURCES_MAX = 8  # Sources a room can declare at all (panel validation)
ANCILLARY_SRC_MODEL_MAX = 4  # A per-source estimator trains only up to this many sources
ANCILLARY_DEFAULT_NOMINAL_W = 2000.0  # Weight assumed for a source declared without one
ANCILLARY_NOMINAL_W_MAX = 20000.0  # Panel range ceiling for a declared nominal load
ANCILLARY_ENERGY_WINDOW_MIN = 10.0  # kWh-counter readings are averaged over this window (minutes)
ANCILLARY_EMA_TAU_MIN = 10.0  # Duty EMA time constant: an on/off source reads its duty, not the sample
ANCILLARY_UNAVAILABLE_GRACE = 3  # Consecutive unreadable cycles tolerated before the duty decays to 0
ANCILLARY_INNOV_EMA_ALPHA = 0.02  # |innovation| EMA weight per update (~35-update half life), model selection
# Ladder selection uses the shared MODEL_COMPLEXITY / LADDER_* constants below.

# ---------------------------------------------------------------------------
# Interior boundaries and the zone graph (control/zone_graph.py). A boundary is
# an opening (doorless connection) or a door (binary sensor state) between two
# zones; conductance is a user nominal in W/K plus a learned adjustment from
# level 4 onward. The M2 substrate builds the graph, tracks door states and
# estimates virtual zone temps; the model terms land in M3.
# ---------------------------------------------------------------------------
INTERIOR_BOUNDARIES_MAX = 8  # Declared boundaries per room (panel validation)
INTERIOR_BOUNDARY_KINDS = ("opening", "door")
INTERIOR_BOUNDARY_FLOWS = (
    "auto",
    "linear",
    "power_law",
)  # auto: every doorway uses the power law (gap airflow dominates); linear is for conductive links
INTERIOR_G_OPENING_WK_DEFAULT = 60.0  # Wide doorless connection (kitchen-dining, hallway)
INTERIOR_G_DOOR_WK_DEFAULT = 80.0  # Open door
INTERIOR_G_WK_MAX = 2000.0  # Panel range ceiling for a declared conductance
INTERIOR_CLOSED_FACTOR_DEFAULT = 0.12  # Closed door conductance as a fraction of its open value
INTERIOR_DOOR_DEFAULT_STATE = "closed"  # A door with no usable sensor reading starts assumed closed
# Per-room effective capacitance bridging W/K nominals to the model's per-hour
# rates and the joules ledger. Air alone would be ~25 Wh/K; wall and furniture
# mass dominates, so the default sits mid-range of typical rooms.
C_REF_WH_PER_K_DEFAULT = 200.0
C_REF_WH_PER_K_MIN = 20.0
C_REF_WH_PER_K_MAX = 20000.0
# Virtual zones (hallways): no sensors, no devices, never controlled; temperature
# estimated from the heat balance of their boundaries.
ZONE_C_WH_PER_K_DEFAULT = 400.0  # Blend lag reference when a zone declares none
# --- Response layers (complexity level 5) -----------------------------------
# Heat pump capacity falloff: delivered heat/cool scales down beyond a
# breakpoint outdoor temperature (defrost cycles, compressor limits). The EKF
# learns the PRODUCT gamma = beta*k (one channel, linear-in-parameter); the
# rollout applies it as delivered K/h lost per K of excess beyond the reference.
HEAT_CAPACITY_T_REF_C = 7.0  # below this outdoor temp, AC heating degrades
COOL_CAPACITY_T_REF_C = 35.0  # above this outdoor temp, AC cooling degrades
CAPACITY_EXCITATION_MIN_K = 0.5  # no capacity learning inside the breakpoint band
CAPACITY_FLOOR_FRACTION = 0.2  # never model less than 20% of nominal delivery
GAMMA_H_MAX = 0.25  # K/h per K of excess (bounds: beta_h ~3 at 7C -> k <= 0.08/K)
GAMMA_C_MAX = 0.15
# In-run settling: the first minutes of a run drive heat into walls and
# furniture before the air reads the sustained rise (and the reverse for AC).
# u_eff = u * (1 - kappa*(1 - s/S)^2) while the run is younger than S.
SETTLING_WINDOW_MIN = 30.0  # S: settling horizon, minutes of run age
KAPPA_MAX = 0.8  # fraction of the drive absorbed into settling at run start
# Coupled receding-horizon damping: share of a node's fresh zone trajectory that
# replaces the previous one (1.0 = undamped, plans feed straight through).
TRAJECTORY_DAMP_ALPHA = 0.5
# Outer-loop refresh rate: coordinator cycles between zone-trajectory rebuilds.
# Inner plans replan every cycle; feeding coupling at the same rate lets rooms
# sitting on a target flip mode on sub-kelvin trajectory jitter (coupled-loop
# limit cycle). At 10 cycles the coupling moves on a 5 min clock, far outside
# the inner loop's period.
ZONE_TRAJECTORY_REFRESH_CYCLES = 10
# Exchange regressor: doorway airflow, open or leaking, moves heat ~ΔT^1.5 (two-zone
# exchange flow); ΔT_ref normalizes so a learned g stays in the linear range.
INT_DT_REF_K = 5.0
# A boundary channel only learns while its temperature gap differs from the
# outdoor one (an unheated hallway tracking outdoors is collinear with alpha).
# EMA of |T_neighbor - T_outdoor| below this freezes the channel at zero.
INT_EXCITATION_MIN_K = 1.0
INT_EXCITATION_EMA_ALPHA = 0.05  # Per-update weight (~20-update half life)

# ---------------------------------------------------------------------------
# Thermal model complexity ladder (Settings → Model complexity).
# Levels are cumulative: each adds channels to the one below, so a room's
# learned state collapses to a lower level by dropping the top channels, and
# the lower model can be bootstrapped from the higher one at any time.
#   1 Core        - [T, alpha, beta_h, beta_c]: envelope loss + heating/cooling rates
#   2 Standard    - + beta_s (sun), beta_o (occupancy), beta_f (AC air lag)
#   3 Ancillary   - + beta_a ancillary heat channels (aggregate + per-source shadow)
#   4 Structure   - + delta_g interior boundary channels (control/zone_graph.py)
#   5 Response    - + heat pump capacity gamma and in-run settling kappa
#   6 Joint       - shared interior boundary conductance solved across rooms
#   7 Weather     - + forecast-driven envelope and precipitation channels
# Every level trains on every observation regardless of the ceiling; the
# ceiling only gates which one may serve. Selection is by accuracy (innovation
# EMA) with a parsimony rule: the simplest level within tolerance of the best
# fit serves, so complexity is only ever used when it earns its keep.
# ---------------------------------------------------------------------------
MODEL_COMPLEXITY_LEVELS = (1, 2, 3, 4, 5, 6, 7)  # 4: boundaries, 5: capacity + settling, 6: joint solve, 7: weather
MODEL_COMPLEXITY_DEFAULT = 3  # Today's model: every channel trains and serves
LADDER_MIN_UPDATES = 40  # Shadow-level samples before it may serve
LADDER_TOLERANCE_REL = 0.10  # A better model must also beat the serving one by 10 % relative
LADDER_TOLERANCE_ABS = 0.002  # ...or this K absolute (upgrade direction only; small numerical guard)
LADDER_PARSIMONY_K = 0.003  # Tighter floor for the downgrade direction only: parsimony ties
LADDER_SWITCH_HOLD = 20  # Updates between two serving-level switches (anti-flap)

# ---------------------------------------------------------------------------
# Weather forecast channels (complexity level 7).
# Each channel is an additive drive (degC/h in the C=1 model) whose regressor
# is built from current or forecast weather. Regressors are linear in the
# learned coefficient, so the EKF can train them with the same Jacobian shape
# as every other gain. A channel trains only while its weather driver is
# active (excitation); an insignificant coefficient collapses to zero.
#   wind         - extra envelope loss from wind-driven convection
#   humidity     - latent load of ventilating/drying outdoor air
#   humidity_wind- the same latent load, scaled by wind-driven air exchange
#   rain         - evaporative cooling of a wetted envelope
#   rain_temp    - rain cooling interaction with outdoor temperature (cold vs hot rain)
#   snow         - insulation of a snow-covered envelope
#   snow_melt    - endothermic melt when snow falls onto above-freezing surfaces
# ---------------------------------------------------------------------------
WEATHER_CHANNELS = ("wind", "humidity", "humidity_wind", "rain", "rain_temp", "snow", "snow_melt")
WEATHER_REF_WIND_KMH = 10.0  # wind above this counts as extra convective loss
WEATHER_WIND_NORM_MAX = 4.0
WEATHER_WIND_EXCITATION = 0.2  # normalized wind excess (~12 km/h) before wind channels learn
WEATHER_DT_EXCITATION_K = 0.5  # temperature gap below which a loss modifier says little
WEATHER_HUMIDITY_EXCITATION_GKG = 1.0  # |indoor - outdoor| moisture gap before latent channels learn
WEATHER_REF_PRECIP_MM = 2.0  # precipitation amount normalized by this (mm/h)
WEATHER_PRECIP_NORM_MAX = 3.0
WEATHER_PRECIP_EXCITATION = 0.05  # normalized amount (~0.1 mm/h) before precipitation channels learn
WEATHER_RAIN_TEMP_REF_C = 10.0  # rain interaction centered here
WEATHER_RAIN_TEMP_SCALE_C = 10.0
WEATHER_SNOW_MELT_START_C = 0.5  # snow above this surface temperature starts melting
WEATHER_SNOW_MELT_SCALE_C = 5.0
# Learned coefficient bounds (C=1 units, per regressor unit)
WEATHER_BOUNDS = {
    "wind": (0.0, 0.5),
    "humidity": (-0.5, 0.5),
    "humidity_wind": (-0.5, 0.5),
    "rain": (0.0, 2.0),
    "rain_temp": (-2.0, 2.0),
    "snow": (0.0, 0.5),
    "snow_melt": (0.0, 2.0),
}
# Prior standard deviation at creation and process noise per update (only while excited)
WEATHER_P_INIT_SIGMA = {
    "wind": 0.25,
    "humidity": 0.25,
    "humidity_wind": 0.25,
    "rain": 0.50,
    "rain_temp": 0.50,
    "snow": 0.25,
    "snow_melt": 0.50,
}
WEATHER_Q = 2e-5
# Significance gate: a coefficient whose estimate is not at least
# WEATHER_COLLAPSE_Z standard deviations from zero shrinks toward zero at
# WEATHER_COLLAPSE_RATE per update (a noise channel collapses; a proven one
# is left alone and survives dry spells between weather events).
WEATHER_COLLAPSE_Z = 1.5
WEATHER_COLLAPSE_RATE = 0.003

# Update interval in seconds
UPDATE_INTERVAL = 30

# Sensor dropout: keep using cached temperature for this many seconds
# before falling back to idle (~10 coordinator cycles at 30s).
MAX_SENSOR_STALENESS = 300

# Multi-source temperature resolution: the first view in priority order whose
# last report is within the staleness window is the room's truth; quiet-but-stable
# rooms make change-only sources look stale, so a stale higher-priority view is
# kept when the fresh source agrees with it within the band. Climate units are
# full-ranked views too: their reading is corrected by the learned head offset.
# Learned corrections are the slow EMA of (truth - base) per entity; manual
# calibration sits on top of it.
SENSOR_STALE_MINUTES_DEFAULT = 180  # 3 h without a report = stale
# Rolling mean window for the temperature shown in readouts (climate entity,
# cards, panel). Control and learning keep using the live view value.
TEMP_ROLLING_WINDOW_MIN_DEFAULT = 5.0
SENSOR_AGREEMENT_BAND_C = 0.5  # stale-higher-vs-fresh agreement keeps the higher-priority sensor
SENSOR_OFFSET_ALPHA = 0.1  # EMA weight of each paired observation
SENSOR_OFFSET_MAX_K = 3.0  # pairs further apart than this are skipped (different instrument, not a drift)
SENSOR_OFFSET_MIN_N = 3  # learned offset applies only after this many observations
# "Calibrate from" seeds a manual offset from two live readings; a reference
# older than this is not live, so the frontend only offers fresh sources.
CALIBRATE_FROM_MAX_AGE_MIN = 5

# Frozen-source suspension: a controlling view that shows no drift while the
# room drives hard and sits measurably off target is a replayed or dead
# reading, not a stable room - suspend it, fall to the next ranked view, and
# resume it automatically the moment it moves again.
SENSOR_FROZEN_MINUTES_DEFAULT = 30  # continuous minutes of heating/cooling before the verdict
SENSOR_FROZEN_DRIFT_C = 0.1  # less than this total swing counts as "no signal of change"
SENSOR_FROZEN_RESUME_C = 0.2  # movement of a suspended source that clears the suspension
SENSOR_FROZEN_TARGET_BAND_C = 0.5  # frozen AT target is equilibrium, not a suspect instrument

# Group-scoped sensor mechanics: calibration units and limits outside temperature.
# A group's offsets, learned corrections and stuck verdicts never cross into
# another group; these are the per-group magnitudes of "a change" and "a drift".
SENSOR_GROUP_UNITS = {
    "temp": "°C",
    "humidity": "%",
    "co2": "ppm",
    "voc": "",
    "ancillary": "",
    "occupancy": "",
    "window": "",
    "ventilation": "",
}
SENSOR_GROUP_CAL_MAX = {
    "temp": 10.0,
    "humidity": 20.0,
    "co2": 500.0,
    "voc": 1000.0,
    "ancillary": 1000.0,
}
SENSOR_GROUP_DRIFT = {
    "temp": SENSOR_FROZEN_DRIFT_C,
    "humidity": 1.0,
    "co2": 20.0,
    "voc": 5.0,
    "ancillary": 5.0,
    "occupancy": 0.5,
    "window": 0.5,
    "ventilation": 0.5,
}
SENSOR_GROUP_RESUME = {
    "temp": SENSOR_FROZEN_RESUME_C,
    "humidity": 2.0,
    "co2": 40.0,
    "voc": 10.0,
    "ancillary": 10.0,
    "occupancy": 0.5,
    "window": 0.5,
    "ventilation": 0.5,
}

# Coordinator throttle intervals (in cycles of UPDATE_INTERVAL)
HISTORY_WRITE_CYCLES = 6  # ~3 min at 30s cycle
THERMAL_SAVE_CYCLES = 30  # ~15 min
HISTORY_ROTATE_CYCLES = 360  # ~3 hours

# Savings tracker: lifetime comparison against a plain day/night thermostat.
# Daytime holds the room's comfort target, nighttime its eco target.
SAVINGS_DAY_START_HOUR = 7
SAVINGS_NIGHT_START_HOUR = 22
SAVINGS_THERMOSTAT_DEADBAND_K = 0.25
SAVINGS_HISTORY_DAYS = 365
SAVINGS_MIN_PROJECTION_DAYS = 7

# EKF update: accumulate observations before updating (better signal-to-noise)
EKF_UPDATE_MIN_DT = 3.0  # minutes — matches HISTORY_WRITE_CYCLES

# Outdoor sensor watchdog: notify when no valid outdoor temperature for this
# many coordinator cycles (60 × 30 s = 30 min).
OUTDOOR_UNAVAILABLE_NOTIFY_CYCLES = 60
OUTDOOR_UNAVAILABLE_NOTIFICATION_ID = "thermalaccountant_outdoor_unavailable"

# Prediction clamping: max °C change in one prediction step (prevents unrealistic jumps)
MAX_PREDICTION_DELTA = 3.0

# Valve protection (anti-seize): periodic cycling of idle TRV valves
VALVE_PROTECTION_CHECK_CYCLES = 120  # ~1 hour — how often to scan for stale valves
VALVE_PROTECTION_CYCLE_DURATION = 15  # seconds — minimum before closing (actual ≥ UPDATE_INTERVAL)
DEFAULT_VALVE_PROTECTION_INTERVAL = 7  # days — default idle threshold before cycling

# Mold risk detection & prevention
MOLD_RISK_OK = "ok"
MOLD_RISK_WARNING = "warning"
MOLD_RISK_CRITICAL = "critical"
MOLD_SURFACE_RH_WARNING = 70.0  # estimated surface RH % — warning threshold
MOLD_SURFACE_RH_CRITICAL = 80.0  # estimated surface RH % — critical threshold
DEFAULT_MOLD_HUMIDITY_THRESHOLD = 70.0  # room air RH % — notification trigger
DEFAULT_MOLD_SUSTAINED_MINUTES = 30  # minutes risk must persist before notification
DEFAULT_MOLD_COOLDOWN_MINUTES = 60  # minutes between repeated notifications per room
MOLD_PREVENTION_DELTAS = {"light": 1.0, "medium": 2.0, "strong": 3.0}
MOLD_HYSTERESIS = 5.0  # surface RH must drop this much below warning to clear
# ...and stay there this long: the estimate follows the air, which a heater warms in minutes
MOLD_PREVENTION_RELEASE_MINUTES = 30
DEFAULT_MOLD_F_RSI = 0.80  # DIN 4108-2 temperature factor; realistic for standard existing buildings

# Heating system profiles — residual heat modeling per system type
# tau_minutes: exponential decay time constant of residual heat after heating stops
# initial_fraction: fraction of beta_h at t=0 (fully charged thermal mass)
# tau_charge_minutes: time constant for thermal mass to charge (how long heating must run)
# min_run_minutes: minimum heating run time for the RHC optimizer
HEATING_SYSTEM_PROFILES: dict[str, dict[str, float]] = {
    "radiator": {
        "tau_minutes": 10.0,
        "initial_fraction": 0.3,
        "tau_charge_minutes": 15.0,
        "min_run_minutes": 10.0,
    },
    "underfloor": {
        "tau_minutes": 90.0,
        "initial_fraction": 0.85,
        "tau_charge_minutes": 60.0,
        "min_run_minutes": 30.0,
    },
}
RESIDUAL_HEAT_CUTOFF = 0.02  # below this q_residual is treated as zero
# Only radiator rooms learn their residual heat and stop a run early on it; underfloor
# keeps its own pre-heat synthesis (rhc_optimizer) with the fixed profile.
HEATING_SYSTEM_RADIATOR = "radiator"

# Learned residual heat: after each heating run the room is watched for
# RESIDUAL_LEARN_WINDOW_MINUTES; the rise beyond the model's idle drift, divided by
# the rise the profile predicts, is one sample of the room's residual scale
# (multiplier on the profile's initial_fraction). A run that restarts earlier still
# counts after RESIDUAL_LEARN_MIN_MINUTES. The window is longer than a radiator's
# profile tau on purpose: the scale then matches the total stored heat, which is
# what decides the overshoot, even when the real radiator cools slower than tau.
# The cap is far above the profile's own scale: real rooms (a 7-day HA history, short
# runs on TRVs with boosted setpoints) released 8-25x the profile's heat after a stop,
# mostly because the heating rate learned during a short run trails the radiator.
RESIDUAL_LEARN_WINDOW_MINUTES = 60.0
RESIDUAL_LEARN_MIN_MINUTES = 15.0
RESIDUAL_LEARN_MIN_EXPECTED_K = 0.03  # profile-predicted rise below this carries no signal
RESIDUAL_SCALE_MIN = 0.0
RESIDUAL_SCALE_MAX = 15.0
RESIDUAL_SCALE_EMA_ALPHA = 0.2
# The profile (scale 1) counts as this many earlier samples: a sample moves the scale by
# 1 / (weight + n + 1) until that reaches the EMA alpha, so one run disturbed by something
# the model does not know cannot set the scale on its own (one sample reached the cap of
# 15 in a real room).
RESIDUAL_SCALE_PRIOR_WEIGHT = 2.0

# Learned decay time of a radiator room's afterglow. The profile's 10 min is a guess; in
# real rooms the sensor kept rising for 40-60 min after a stop (radiator and room air
# release the heat slowly), while a valve that shuts hard showed a short bump. After each
# full observation window the measured rise is fitted against these decay times (same
# total heat), and the best one is one sample. Weighed like the scale (prior: the profile).
RESIDUAL_TAU_GRID = (5.0, 7.5, 10.0, 15.0, 20.0, 25.0, 30.0, 40.0, 50.0, 60.0)
RESIDUAL_TAU_MIN = 5.0
RESIDUAL_TAU_MAX = 60.0
RESIDUAL_TAU_MIN_RISE_K = 0.3  # the shape of a smaller rise is lost in the sensor's 0.1-0.2 K steps
# Radiator decisions look this many decay times past the min run, so the overshoot a
# stored-heat afterglow causes 30-60 min after a stop is inside what the plan weighs.
# At the profile's 10 min this gives the base lookahead (6 blocks).
RADIATOR_LOOKAHEAD_TAUS = 2.0
# A radiator room whose learned afterglow of one regular min run lifts the room more than
# this runs for a single block instead: the stored heat of a 10-min run overshot heavy
# radiators by ~0.5 K even at the lowest power (the TRV opens fully once its head sits below
# a boosted setpoint), so holding the target needs a smaller quantum.
RADIATOR_SHORT_RUN_AFTERGLOW_K = 0.5

# AC rebound: while an AC cools, the air drops below the building mass; after it
# stops the air relaxes back within minutes. Charge relaxes towards the cooling
# power fraction while cooling and decays with this time constant otherwise.
AC_REBOUND_TAU_MINUTES = 10.0
AC_REBOUND_CUTOFF = 0.01  # below this the rebound charge is treated as zero

# Blind/cover control
COVER_SOLAR_MIN: float = 0.15
DEFAULT_COVERS_OUTDOOR_MIN_TEMP: float = 10.0  # °C outdoor below which the sun is not shaded (None = this)
COVER_HYSTERESIS: float = 1.0
COVER_MIN_HOLD_SECONDS: int = 900
COVER_POS_SCALE: float = 50.0
COVER_MAX_EFFECTIVENESS: float = 0.85
COVER_USER_CONFLICT_THRESHOLD: int = 15
COVER_USER_OVERRIDE_MINUTES: int = 60
COVER_TRANSITION_SETTLE_S: int = 90  # seconds after commanding before override detection activates
COVER_DEFAULT_BETA_S: float = 3.0  # °C/h per unit q_solar (default for rooms without learned data)
COVER_LINEAR_LOOKAHEAD_H: float = 1.0  # linear fallback: 1h (no heat-loss correction → keep short)
COVER_COOLING_LOOKAHEAD_H: float = 3.0  # rooms that cool: solar input the learned model counts (unit removes it all)
COVER_COOLING_LINEAR_H: float = 2.0  # same with the default gain (~2x a learned one) while the model is not confident
COVER_DIRECT_SUN_ANGLE_DEG: float = 60.0  # sun within this angle of the facade normal counts fully
COVER_PREDICTION_DT_MINUTES: float = 5.0  # time step for RC trajectory simulation
COVER_MAX_PREDICTION_STD: float = 0.5  # max idle+solar prediction_std to activate RC tier
COVER_CONFIDENCE_REFERENCE_SOLAR: float = 0.5  # reference q_solar for confidence check
COVER_MIN_IDLE_FOR_LEARNED: int = 30  # Min idle observations before trusting EKF's beta_s
COVER_POS_DEADBAND: int = 20  # min position change (%) to trigger motor movement
COVER_REOPEN_STEP: int = 40  # min partial reopening (%) within a shading episode
COVER_REOPEN_HOLD_SECONDS: int = 3600  # min time since the last move before a partial reopening
COVER_REOPEN_SNAP_PCT: int = 5  # a reopening ending this close to open (or the baseline) goes all the way
COVER_DAILY_LOOKAHEAD_H: float = 8.0  # hours ahead to search for daily solar peak (Tier 2)
COVER_SMOOTHING_MINUTES: float = 30.0  # EMA time constant for room temp and shading excess (AC cycles)
COVER_SMOOTHING_RISE_MINUTES: float = 10.0  # faster EMA while the shading excess climbs

# Heat source orchestration — smart routing for rooms with multiple heating device types
DEFAULT_HEAT_SOURCE_PRIMARY_DELTA = 1.5  # °C gap to engage primary (boiler/radiator)
DEFAULT_HEAT_SOURCE_OUTDOOR_THRESHOLD = 5.0  # °C outdoor: above = prefer AC, below = prefer boiler
DEFAULT_HEAT_SOURCE_AC_MIN_OUTDOOR = -15.0  # °C hard-disable AC heating below this
HEAT_SOURCE_HYSTERESIS = 0.3  # °C hysteresis band to prevent oscillation
HEAT_SOURCE_LARGE_GAP_MULTIPLIER = 2.0  # activate both sources when gap > primary_delta * this
HEAT_SOURCE_SECONDARY_POWER_SCALE = 0.7  # throttle secondary when both active (prevent overshoot)

# Compressor group defaults
DEFAULT_COMPRESSOR_MIN_RUN_MINUTES = 15
DEFAULT_COMPRESSOR_MIN_OFF_MINUTES = 5
# Optional per-device nameplate specs (panel device tiles). All absent = the
# generic proxy COP with no part-load shape (the default behavior).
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
    "heat_fuel",
    "heat_fuel_aux",
    "cool_fuel",
    "cool_eta_pct",
    "heat_active",
    "heat_aux_active",
    "cool_active",
)
# Specs that describe the shared exterior unit (outdoor compressor or boiler),
# not the indoor head unit: stored once on the compressor group, never per
# head unit. btu_head is the one per-head spec and stays on the device.
COMPRESSOR_GROUP_SPEC_KEYS = tuple(key for key in DEVICE_SPEC_KEYS if key != "btu_head")
# Devices without usable state (IR blasters) get an unchanged command once more after this long.
# Long enough that it is not audible as a beep pattern (#416), short enough to heal a lost frame,
# a change on the remote or a restarted device within one comfortable stretch.
COMMAND_CACHE_REASSERT_SECONDS = 1800
# Setpoint changed on the device itself (#259): after ThermalAccountant switches a device's mode, the device may
# restore a setpoint it stored for that mode. A setpoint change reported up to DEVICE_SETPOINT_MODE_REPORT_SECONDS
# after the device showed the new mode, within DEVICE_SETPOINT_SETTLE_SECONDS of the switch (cloud integrations
# report minutes later), is that restore.
DEVICE_SETPOINT_SETTLE_SECONDS = 300
DEVICE_SETPOINT_MODE_REPORT_SECONDS = 60
# A setpoint ThermalAccountant sent this recently is its own echo when the device reports it late (sleepy TRVs).
DEVICE_SETPOINT_ECHO_SECONDS = 900
# A device reading older than this (room resting, processing skipped) says nothing about a change since.
DEVICE_SETPOINT_GAP_SECONDS = 300
# A resolved target that moved by more than this since the last active command is a deliberate change (°C)
COMPRESSOR_HOLD_RETARGET_TOLERANCE = 0.05
# Compressor hold: a heating unit keeps its boost until the room is this far above the heating target
# (and at least at the cooling target), the cooling side mirrored. With single-point targets (heat == cool)
# the margin keeps "target reached" from ending the hold; 0.5 K is a typical sensor/setpoint resolution.
HOLD_OVERSHOOT_MARGIN = 0.5
COMPRESSOR_STATE_SETTLE_SECONDS = (
    120  # An "off" reading this soon after our own start is state lag, not a manual switch-off
)

# Compressor group master device — conflict resolution strategies
CONFLICT_RESOLUTION_HEATING_PRIORITY = "heating_priority"
CONFLICT_RESOLUTION_COOLING_PRIORITY = "cooling_priority"
CONFLICT_RESOLUTION_MAJORITY = "majority"
CONFLICT_RESOLUTION_OUTDOOR_TEMP = "outdoor_temp"
CONFLICT_RESOLUTIONS = [
    CONFLICT_RESOLUTION_HEATING_PRIORITY,
    CONFLICT_RESOLUTION_COOLING_PRIORITY,
    CONFLICT_RESOLUTION_MAJORITY,
    CONFLICT_RESOLUTION_OUTDOOR_TEMP,
]
DEFAULT_CONFLICT_RESOLUTION = CONFLICT_RESOLUTION_HEATING_PRIORITY

# Time-of-Use (TOU) tariff awareness
# Normalized tier vocabulary every tariff source is mapped onto.
TOU_TIER_PEAK = "peak"
TOU_TIER_MID = "mid"
TOU_TIER_OFF = "off"
TOU_TIER_ULTRA_LOW = "ultra_low"
TOU_TIER_UNKNOWN = "unknown"
TOU_TIERS = [TOU_TIER_PEAK, TOU_TIER_MID, TOU_TIER_OFF, TOU_TIER_ULTRA_LOW]

# Which entity class the panel treats as THE source for the current tier and
# for future-tier lookahead. "auto" = legacy cascade (period -> flags -> rate;
# calendars -> next-change) so existing installs are unchanged until the user
# picks a mode explicitly. "relative" = rank a bound rate against observed
# history (the ported price-manager heuristic).
TOU_TIER_SOURCES = ["auto", "period", "rate", "relative", "flags"]
TOU_LOOKAHEADS = ["auto", "calendar", "next_change_rate", "next_change", "none"]

# Tariff rule library + the engine's native advanced schedule records
# (settings["tou_rules"] / settings["tou_schedules"], see
# managers/tou_manager.py::_rule_records / _compile_schedules). A rule row
# (tier, edge) -> (action, heat, cool, end); a blank side skips that mode.
TOU_SIDES = ["heat", "cool"]
TOU_EDGES = ["start", "end"]
TOU_PHASES = ["before", "after"]
TOU_UNTILS = ["minutes", "window", "next_change", "clock", "next_tier_change"]
# "comfort"/"eco" name the room's own configured targets — plain values any
# record may aim at (resolved at apply time per side). "to_mode" carries a
# climate_mode string: the record suppresses its side when that mode parks
# the room's heating/cooling, keeps it when the mode still runs the side.
TOU_VALUE_MODES = ["set", "shift", "arrive", "comfort", "eco", "to_mode"]
TOU_SHIFT_DIRECTIONS = ["raise", "lower"]
TOU_SCHEDULE_MINUTES_MIN = 5
TOU_SCHEDULE_MINUTES_MAX = 720
TOU_SCHEDULE_SHIFT_MIN = 0.5
TOU_SCHEDULE_SHIFT_MAX = 8.0
TOU_SCHEDULE_TEMP_MIN = 5.0
TOU_SCHEDULE_TEMP_MAX = 40.0

# Room tariff-rule rows (device card): one row anchors an action to a tier
# boundary; "arrive" is the decay-derived action, "change_mode" parks the
# room's sides in a climate mode of the row's choice, and a blank side skips
# that mode. End modes for card rows: the anchored period, a fixed duration,
# or a wall clock.
TOU_ROW_ACTIONS = ["set", "raise", "lower", "arrive", "change_mode"]
TOU_ROW_UNTILS = ["tier_window", "minutes", "clock"]
# Parked climate modes a change-mode rule may aim a side at (the sides of such
# a row carry a mode name instead of a temperature).
TOU_PARK_TARGETS = ["fan_only", "dry", "device_auto", "off"]
# When both stopped sides chose different parked modes, the one keeping most
# airflow wins.
TOU_PARK_PRIORITY = TOU_PARK_TARGETS

# Canonical weekday names for manual tariff windows (date.weekday() order).
TOU_WEEKDAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]

# Parity sources (port of the base price manager, PR-04a): when a rate is
# bound but nothing classifies it — no thresholds, no period sensor — the
# tier is ranked RELATIVE to observed history (quantile bands from
# price_utils: top third peak, bottom third off, middle mid; the unit does
# not matter and negative prices work). One price sample per this many
# seconds suffices to rank hours; a change of relative tier applies only once
# it held this long — a PV surplus flag flickering with every cloud must not
# flap the tariff state, only a sustained price regime may.
TOU_RELATIVE_SAMPLE_S = 300.0
TOU_LEVEL_HOLD_S = 900.0

# Grace window for classifying the tier from the LAST KNOWN valid cost when the
# cost sensor itself is momentarily gone: a flaky provider integration must not
# silently blind tariff shaping, but a stale price must not guess a tier either.
# Display falls back to the last known price far longer than this does.
TOU_LAST_RATE_TIER_MAX_AGE_S = 3600.0
# Rolling window for the per-tier price history min/max; an observation past
# the window starts a fresh one (seasons change prices; ranges must follow).
TOU_PRICE_HISTORY_WINDOW_S = 14 * 24 * 3600.0
# Minimum spacing between price-history store writes (observations are every
# cycle; the write only matters on values, not ticks).
TOU_PRICE_HISTORY_SAVE_MIN_INTERVAL_S = 60.0

# How far ahead the tariff timeline is built (minutes). Covers the RHC's
# longest pre-heat lead (12 h) plus margin.
TOU_TIMELINE_HORIZON_MINUTES = 960

# Store-layer consent limits (settings; each value optionally overridden per
# room, blank = inherit). The band is the hard consent: no tariff machinery
# commands a target outside it. The swing bounds how far the auto layer moves
# a room from its scheduled target. The min savings percent is what must
# justify even trying: how much cheaper the cheapest window must be than the
# expensive one.
DEFAULT_TOU_HEAT_MIN = 17.0
DEFAULT_TOU_HEAT_MAX = 28.0
DEFAULT_TOU_COOL_MIN = 18.0
DEFAULT_TOU_COOL_MAX = 30.0
DEFAULT_TOU_SWING = 3.0  # max auto deviation from the scheduled target, °C
DEFAULT_TOU_MIN_SAVINGS_PCT = 0.0  # percent a cheaper window must save before a store run starts
DEFAULT_TOU_COAST_MAX_MINUTES = 480  # cap when a tier_window end is not in the timeline
DEFAULT_TOU_ARRIVE_SOLVER = True  # unified segment solver for arrive + store shaping
DEFAULT_TOU_COP_WEIGHTING = False  # phase 2: COP-aware block pricing (device specs)

def store_gap_from_savings_pct(pct: float) -> float:
    """Price ratio equivalent of a savings percent (0 -> 1x, 50 -> 2x, 99 -> 100x)."""
    p = min(max(float(pct), 0.0), 99.0)
    return 1.0 / (1.0 - p / 100.0)


# Per-block energy-price multipliers when no settings are available at all.
# With settings present the objective is cost-weighted kWh: cost per kWh of the
# block divided by the average known cost, not a fixed tier table.
TOU_PRICE_MULTIPLIERS: dict[str, float] = {
    TOU_TIER_PEAK: 3.0,
    TOU_TIER_MID: 1.6,
    TOU_TIER_OFF: 1.0,
    TOU_TIER_ULTRA_LOW: 0.8,
    TOU_TIER_UNKNOWN: 1.0,
}

# "arrive"/pre-charge curve amplification cap: bounds what an aggressive or
# not-yet-realistic learned loss rate can demand at the coast boundary; the
# consent band applies on top.
TOU_ARRIVAL_EXPONENT_CAP = 3.0
# Learned-model confidence below which pre-charge holds the flat temperature
# (classic coast behavior) instead of deriving a boundary temperature.
TOU_ARRIVAL_MIN_CONFIDENCE = 0.5


def tier_entry(settings: dict[str, Any], tier: str) -> dict[str, Any] | None:
    for entry in settings.get("tou_extra_tiers") or []:
        if isinstance(entry, dict) and str(entry.get("id") or "") == tier:
            return entry
    return None


def _is_number(value: Any) -> TypeGuard[float]:
    return isinstance(value, (int, float)) and not isinstance(value, bool)


def _observed_grid_price(settings: dict[str, Any], tier: str) -> float | None:
    history = settings.get("tou_price_history")
    if isinstance(history, dict):
        entry = history.get(tier)
        if isinstance(entry, dict) and _is_number(entry.get("rate")):
            rate = float(entry["rate"])
            return rate if rate > 0 else None
    return None


def _positive_known_costs(settings: dict[str, Any]) -> list[float]:
    """Every positive cost the user has entered or the tariff has observed."""
    costs: list[float] = []
    for tier in TOU_TIERS:
        rate = _observed_grid_price(settings, tier)
        if rate is not None:
            costs.append(rate)
    for entry in settings.get("tou_extra_tiers") or []:
        if not isinstance(entry, dict):
            continue
        cost = entry.get("cost")
        if _is_number(cost) and float(cost) > 0:
            costs.append(float(cost))
    # Typed fuel costs ($/input-kWh) join the same delivered-energy scale.
    fuel_costs = settings.get("fuel_costs")
    if isinstance(fuel_costs, dict):
        for value in fuel_costs.values():
            if _is_number(value) and float(value) > 0:
                costs.append(float(value))
    return costs


def _any_known_cost(settings: dict[str, Any]) -> bool:
    """Whether the user has entered or observed any numeric cost at all."""
    if _positive_known_costs(settings):
        return True
    for entry in settings.get("tou_extra_tiers") or []:
        if not isinstance(entry, dict):
            continue
        cost = entry.get("cost")
        if _is_number(cost):
            return True
    return False


def energy_cost_reference(settings: dict[str, Any]) -> float:
    """Average of all known positive costs; 1.0 when nothing is known yet.

    An average, rather than the cheapest grid tier, makes "no costs entered"
    fall out as equal weights. Free and export-credit prices are excluded from
    the average: they are real prices for their own source, but a bad stand-in
    for a source whose price is missing.
    """
    costs = _positive_known_costs(settings)
    return sum(costs) / len(costs) if costs else 1.0


def tou_cost_for_tier(tier: str, settings: dict[str, Any] | None, rate: float | None = None) -> float | None:
    """Effective cost per kWh of a block, before weight bounds.

    Resolution order: the block's explicit rate, the source's typed cost, the
    grid tier's observed cost, the average of the other electricity tiers, the
    average of all known costs, then None (flat weight). Explicit zero stays
    zero and negative stays negative; only *missing* costs inherit an average.
    """
    if not settings:
        return None
    if _is_number(rate):
        return float(rate)
    entry = tier_entry(settings, tier)
    if entry is not None:
        cost = entry.get("cost")
        if _is_number(cost):
            return float(cost)
        # Unpriced source: no type registry exists, so inherit from all costs.
        costs = _positive_known_costs(settings)
        return sum(costs) / len(costs) if costs else None
    observed = _observed_grid_price(settings, tier)
    if observed is not None:
        return observed
    if tier in TOU_TIERS:
        grid = [r for name in TOU_TIERS if name != tier if (r := _observed_grid_price(settings, name)) is not None]
        if grid:
            return sum(grid) / len(grid)
    costs = _positive_known_costs(settings)
    return sum(costs) / len(costs) if costs else None


def tou_price_multiplier(tier: str, settings: dict[str, Any] | None = None, rate: float | None = None) -> float:
    """Bounded cost weight the RHC applies to a block.

    The unit is cost-weighted kWh: cost per kWh divided by the average known
    cost. A free or credit-priced source maps to the floor, never zero, never
    infinity; a very expensive source maps to the cap. With no costs known at
    all every source has weight 1.0 until prices are entered or mapped.
    """
    if settings is None or not _any_known_cost(settings):
        # No cost has been entered or mapped yet: the tier table is the map.
        return TOU_PRICE_MULTIPLIERS.get(tier, 1.0)
    cost = tou_cost_for_tier(tier, settings, rate)
    if cost is None:
        return 1.0
    weight = float(cost) / energy_cost_reference(settings)
    return min(max(weight, TOU_MULTIPLIER_FLOOR), TOU_MULTIPLIER_CAP)


# Tariff source kinds reported in diagnostics/snapshot.
TOU_SOURCE_PERIOD = "period_sensor"
TOU_SOURCE_FLAGS = "flags"
TOU_SOURCE_RATE = "rate_thresholds"
TOU_SOURCE_NONE = "none"
TOU_SOURCE_EXTRA = "extra_tiers"


#: Extra tariff tiers the user defines (settings["tou_extra_tiers"]): on-site
#: energy sources the grid tariff cannot describe — a generator burning gas,
#: solar production, export credit. Sensor-driven (no calendar, no schedule):
#: they simply are active when their sensor says so, and while active they
#: outrank the grid tier. Each carries its own cost per kWh, which may be 0
#: (self-consumed solar) or negative (feed-in credit).
TOU_EXTRA_TIER_KINDS = ["binary_on", "numeric_above", "numeric_below", "state"]
TOU_EXTRA_TIER_ID_CHARS = set("abcdefghijklmnopqrstuvwxyz0123456789_")

#: Bounds for the RHC's cost weight. A zero or negative cost (free solar,
#: export credit) reads as "as cheap as it gets" but never as zero: a free
#: source is highly favored, not an unbounded request for infinite energy.
#: The spread also stops a cheap source from making every paid tier look like
#: an expensive arbitrage run.
TOU_MULTIPLIER_FLOOR = 0.1
TOU_MULTIPLIER_CAP = 4.0


# Far-future sentinel: vacation active indefinitely (year 2999)
VACATION_SENTINEL_UNTIL = 32503680000.0


def is_override_active(room: dict) -> bool:
    """Return True when a manual override is currently active."""
    if room.get("override_heat") is None and room.get("override_cool") is None:
        return False
    override_until = room.get("override_until")
    return override_until is None or time.time() < override_until


def is_override_suppressed(room: dict, settings: dict, presence_away: bool) -> bool:
    """Return True when an active override should be ignored due to presence."""
    if not presence_away:
        return False
    if room.get("ignore_presence", False):
        return False
    return bool(settings.get("presence_clears_override", False))


def build_override_live(room: dict, suppressed: bool = False) -> dict:
    """Build override fields for live data from a room config dict.

    When *suppressed* is True the override is held in the store but currently
    has no effect (e.g. presence-away with presence_clears_override enabled).
    Live data still reports the underlying intent so the UI can render a
    "paused" indicator.
    """
    active = is_override_active(room)
    return {
        "override_active": active,
        "override_type": room.get("override_type") if active else None,
        "override_heat": room.get("override_heat") if active else None,
        "override_cool": room.get("override_cool") if active else None,
        "override_until": room.get("override_until") if active else None,
        "override_suppressed": active and suppressed,
    }
