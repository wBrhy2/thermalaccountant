/**
 * Locale for Intl number, date and time formatting. Only English ships, so the panel
 * formats the same on every install: "1,100.5", "48%", 24-hour "18:00" (see hourCycle).
 */
export const UI_LOCALE = "en-GB";

/** Far-future sentinel timestamp (year 3000): vacation active indefinitely. */
export const VACATION_SENTINEL = 32503680000;

/** Minutes until an empty room drops to eco; mirrors DEFAULT_OCCUPANCY_ECO_DELAY_MINUTES (#180). */
export const DEFAULT_OCCUPANCY_ECO_DELAY = 15;
/** Lower bound of the delay; mirrors MIN_OCCUPANCY_ECO_DELAY_MINUTES. */
export const MIN_OCCUPANCY_ECO_DELAY = 5;
/** Minutes empty before a manually-used room returns to ThermalAccountant; mirrors the const.py pair (#590). */
export const DEFAULT_OCCUPANCY_MANUAL_RESUME_DELAY = 15;
export const MIN_OCCUPANCY_MANUAL_RESUME_DELAY = 1;

/** A "calibrate from" reference must have reported within these minutes to seed a live offset; mirrors CALIBRATE_FROM_MAX_AGE_MIN. */
export const CALIBRATE_FROM_MAX_AGE_MIN = 5;

/** Observations a learned offset needs before it applies; mirrors SENSOR_OFFSET_MIN_N. Shown as progress until then. */
export const SENSOR_OFFSET_MIN_N = 3;

/** CO2 threshold in ppm and its bounds; mirror DEFAULT/MIN/MAX_CO2_THRESHOLD (#267). */
export const DEFAULT_CO2_THRESHOLD = 1000;
export const MIN_CO2_THRESHOLD = 800;
export const MAX_CO2_THRESHOLD = 5000;
/** Air counts as good again below this share of the threshold; mirrors AIR_QUALITY_CLEAR_FACTOR. */
export const AIR_QUALITY_CLEAR_FACTOR = 0.8;

/** RHC data gate; mirror MIN_IDLE_UPDATES, MIN_ACTIVE_UPDATES and RHC_MAX_PREDICTION_STD (rhc_controller). */
export const RHC_MIN_IDLE_SAMPLES = 60;
export const RHC_MIN_ACTIVE_SAMPLES = 20;
export const RHC_MAX_PREDICTION_STD = 0.5;
