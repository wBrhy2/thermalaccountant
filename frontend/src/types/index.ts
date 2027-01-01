/**
 * Core type definitions for ThermalAccountant frontend.
 */

/** The room's HVAC mode family: control modes steer temperatures, parked
 *  modes hold the devices in the matching HVAC mode (device_auto is the
 *  device's own auto; off switches the devices off). */
export type ClimateMode =
  "auto" | "heat_only" | "cool_only" | "fan_only" | "dry" | "device_auto" | "off";
/** Modes with normal temperature control (the parked ones stop it). */
export const CLIMATE_CONTROL_MODES: ClimateMode[] = ["auto", "heat_only", "cool_only"];
export const CLIMATE_PARKED_MODES: ClimateMode[] = ["fan_only", "dry", "device_auto", "off"];

/** Live room modes; the parked ones mean devices hold an HVAC mode and no
 *  temperature control runs (change-mode rules report them too). */
export type RoomMode = "idle" | "heating" | "cooling" | "fan" | "dry" | "device_auto";

export type OverrideType = "boost" | "eco" | "custom";

export interface NotificationTarget {
  entity_id: string;
  person_entity: string;
  notify_when: "always" | "home_only";
}

export interface ScheduleEntry {
  entity_id: string;
}

export interface CoverScheduleEntry {
  entity_id: string;
  mode?: "force" | "gate";
}

export interface TempSourceDetail {
  entity: string;
  /** "primary", "backup", "cache" or null-ish; climate units are primary/backup like any view. */
  kind: string;
  value: number;
  age_min: number | null;
  manual: number;
  learned: number;
  /** In-progress EMA before the confidence gate applies it (display only). */
  learned_raw?: number;
  learned_n: number;
  /** True when the source is a climate unit's own sensor. */
  unit?: boolean;
  /** True when a learned head offset backed the unit reading this cycle. */
  corrected?: boolean;
  /** Head offset on the unit's current direction, in °C (EMA before the gate too). */
  head?: number;
  /** Samples behind that head offset; feeds progress the same way learned_n does. */
  head_n?: number;
  /** True while the room suspends this source as a frozen/replayed reading. */
  suspended?: boolean;
  active: boolean;
}

/** Per-group calibration, references and switches saved on a room. */
export interface SensorGroupConfig {
  backups?: string[];
  calibration?: Record<string, number>;
  calibrate_from?: Record<string, string>;
  auto_calibrate?: boolean;
  frozen_check?: boolean;
}

/** One source's live reading inside a sensor group. */
export interface SensorGroupDetail {
  entity: string;
  value: number | null;
  raw: number | null;
  manual: number;
  learned: number;
  learned_raw?: number;
  learned_n: number;
  suspended: boolean;
  active: boolean;
}

/** A resolved sensor group for the room page. */
export interface SensorGroupSnapshot {
  kind: string;
  numeric: boolean;
  unit: string;
  sensors: string[];
  details: SensorGroupDetail[];
  value: number | null;
  active: string | null;
  suspended: Record<string, string>;
  auto_calibrate: boolean;
  frozen_check: boolean;
}

export interface RoomLiveData {
  current_temp: number | null;
  /** Mean of the configured rolling window behind the readouts; null before samples exist. */
  current_temp_smoothed?: number | null;
  current_humidity: number | null;
  /** Active ancillary heat duty (0-1) the model learned and predicts with this cycle. */
  q_aux?: number;
  target_temp: number | null;
  heat_target: number | null;
  cool_target: number | null;
  mode: RoomMode;
  heating_power: number; // 0-100
  device_setpoint: number | null; // Device target temp in Full Control mode
  override_active: boolean;
  override_type: OverrideType | null;
  override_heat: number | null;
  override_cool: number | null;
  override_until: number | null;
  override_suppressed: boolean;
  active_schedule_index: number;
  window_open: boolean;
  confidence: number | null;
  /** Model complexity picture for this room: what serves under what ceiling. */
  complexity?: {
    ceiling: number;
    served: string;
    shadows: number[];
    has_src: boolean;
    joint_served?: boolean;
  } | null;
  rhc_active: boolean;
  temp_source?: string | null;
  temp_source_entity?: string | null;
  temp_source_age_min?: number | null;
  temp_source_details?: TempSourceDetail[];
  /** entity_id -> reason text for sources the room currently suspends (frozen readings). */
  sensor_suspended?: Record<string, string>;
  /** Per-group live readings, calibration and suspension state. */
  sensor_groups?: Record<string, SensorGroupSnapshot>;
  presence_away: boolean;
  occupancy_vacant?: boolean;
  /** True while "manual while occupied" keeps the room out of ThermalAccountant's hands (#590). */
  manual_hold?: boolean;
  /** Parked climate mode in force now (user's mode or a price rule hold). */
  parked_mode?: ClimateMode | null;
  /** Climate mode a change-mode tariff rule holds the room in right now. */
  tou_hold?: ClimateMode | null;
  /** Rule id behind the active `tou_hold`, null when the mode is the user's. */
  tou_hold_rule?: string | null;
  /** Air quality readings (#267), null without sensor or reading. */
  co2?: number | null;
  voc?: number | null;
  air_quality_bad?: boolean;
  air_quality_reason?: "co2" | "voc" | null;
  /** ThermalAccountant runs the room's ventilation entity for bad air. */
  ventilation_active?: boolean;
  mold_risk_level: "ok" | "warning" | "critical";
  mold_surface_rh: number | null;
  mold_surface_temp: number | null;
  mold_prevention_active: boolean;
  /** Applied electricity price shift per side (K), 0 when none. */
  price_shift_heat?: number;
  price_shift_cool?: number;
  price_level?: "cheap" | "normal" | "expensive" | null;
  /** Stricter target a running pre-heat (pre-cool) aims at and when it starts (Unix s). */
  preheat?: { mode: "heating" | "cooling"; target: number; at: number } | null;
  /** Devices kept on at their setback target while the room is idle; `until` = earliest switch-off (Unix s). */
  setback?: { devices: string[]; until: number | null } | null;
  mold_prevention_delta: number;
  blind_position: number | null;
  cover_auto_paused: boolean;
  cover_override_until?: number | null;
  cover_forced_reason: string;
  cover_reason?: string;
  active_cover_schedule_index: number;
  active_heat_sources: string | null;
  learning_paused_reason: "outdoor_unavailable" | null;
  /** Model updates so far (one per ~3 min of learning). */
  n_observations?: number;
  /** `n_observations` when "learn faster" was last used, null if never (counts the fade). */
  boost_applied_at?: number | null;
  compressor_protection_active: boolean;
  compressor_protection_reason: "min_off" | "min_run" | null;
  compressor_protection_until: number | null;
  coil_dry_active: boolean;
  coil_dry_phase: "drain" | "blow" | null;
  coil_dry_until: number | null;
  coil_dry_entities: string[];
  schedule_temp_warnings: ScheduleTempWarning[];
  /** Last 6 h of room temperature, `[unix_ts, temp, target]`, oldest first (dashboard cards). */
  recent_temps?: [number, number | null, number | null][];
  /** The RHC's current plan horizon, present only while the activity log is on. */
  rhc_plan?: RhcPlanView | null;
}

/** One block action of the optimizer's plan, as the Activity tab draws it. */
export interface RhcPlanView {
  dt_minutes: number;
  actions: string[];
  power_fractions: number[];
  temperatures: number[];
  preheat_blocks: number;
  lookahead_blocks: number;
  truncated: boolean;
}

/** One recorded control decision of the last 24 h (thermalaccountant/activity/get). */
export interface ActivityEvent {
  ts: number;
  area_id: string;
  kind:
    | "mode"
    | "target"
    | "setpoint"
    | "reason"
    | "window"
    | "rhc"
    | "compressor"
    | "coil_dry"
    | "price"
    | "presence"
    | "override"
    | "mold";
  message: string;
  data: Record<string, unknown>;
}

/** A schedule block temperature the backend discarded as implausible (#395). */
export interface ScheduleTempWarning {
  day: string; // lowercase English weekday, e.g. "monday"
  from: string; // "HH:MM:SS"
  field: "temperature" | "heat_temperature" | "cool_temperature";
  value: string; // the offending raw value; may not be numeric
}

export type DeviceType = "trv" | "ac";
export type DeviceRole = "primary" | "secondary" | "auto";

export interface DeviceConfig {
  entity_id: string;
  type: DeviceType;
  role: DeviceRole;
  heating_system_type?: string;
  idle_action?: "off" | "fan_only" | "setback" | "low"; // default "off"
  idle_fan_mode?: string; // default "low"
  setback_auto_off?: boolean; // setback ends in off after an hour without demand, default off (#255)
  setpoint_mode?: "proportional" | "direct"; // default "proportional"
  setpoint_offset?: number; // °C added to the room target in direct mode, default 0
  coil_dry?: "inherit" | "on" | "off"; // default "inherit"
  coil_dry_minutes?: number; // 0 = inherit global
  coil_dry_mode?: "" | "fan_only" | "dry"; // "" = inherit global
  coil_dry_fan_mode?: string; // "" = inherit global, "__keep__" = keep current
  valve_opening_entity?: string; // number entity for direct valve opening degree (0-100%)
  valve_closing_entity?: string; // number entity for direct valve closing degree (0-100%)
  valve_closing_mode?: "closing_degree" | "idle_opening"; // idle_opening: the second entity is the opening while idle (SONOFF TRV-ZBT)
  // Nameplate specs for COP/capacity modeling (optional; absent = proxy model)
  seer?: number;
  seer2?: number;
  btu_heating?: number; // compressor rated heating capacity, BTU/h at 47 °F
  btu_cooling?: number; // compressor rated cooling capacity, BTU/h
  btu_head?: number; // indoor head-unit capacity, BTU/h, when it differs
  low_temp_btu?: number; // heating capacity at low_temp_point_c, BTU/h
  low_temp_point_c?: number; // rating-point outdoor temp stored in °C
  min_operating_temp_c?: number; // unit cut-out below this (°C stored)
  inverter_type?: "" | "inverter" | "fixed_speed" | "dual_stage";
  fuel_type?: "" | "electric" | "gas" | "oil" | "propane" | "dual_fuel";
  heat_fuel?: "" | "heat_pump" | "resistance" | "gas" | "oil" | "propane";
  heat_fuel_aux?: "" | "heat_pump" | "resistance" | "gas" | "oil" | "propane";
  cool_fuel?: "" | "heat_pump" | "gas" | "oil" | "propane";
  cool_eta_pct?: number;
  heat_active?: boolean;
  heat_aux_active?: boolean;
  cool_active?: boolean;
  electric_type?: "" | "heat_pump" | "resistance"; // heat exchange (COP) vs resistive (eta 1.0)
  afue_pct?: number; // fuel-burning efficiency, percent (nameplate AFUE)
  burner_stages?: "" | "single_stage" | "two_stage" | "modulating";
}

export type ConflictResolution =
  "heating_priority" | "cooling_priority" | "majority" | "outdoor_temp";

/** A stored room whose Home Assistant area was deleted; it rests until the area is back (#494). */
export interface RoomWithoutArea {
  area_id: string;
  display_name: string;
}

export interface CompressorGroup {
  id: string;
  name: string;
  members: string[];
  min_run_minutes: number;
  min_off_minutes: number;
  master_entity: string;
  conflict_resolution: ConflictResolution;
  action_script: string;
  enforce_uniform_mode: boolean;
  // Shared exterior-unit nameplate (one outdoor unit/boiler for all members).
  // Mirrors the DeviceConfig spec fields except btu_head, which is per head unit.
  seer?: number;
  seer2?: number;
  btu_heating?: number;
  btu_cooling?: number;
  low_temp_btu?: number;
  low_temp_point_c?: number;
  min_operating_temp_c?: number;
  inverter_type?: "" | "inverter" | "fixed_speed" | "dual_stage";
  fuel_type?: "" | "electric" | "gas" | "oil" | "propane" | "dual_fuel";
  electric_type?: "" | "heat_pump" | "resistance";
  afue_pct?: number;
  burner_stages?: "" | "single_stage" | "two_stage" | "modulating";
  heat_fuel?: "" | "heat_pump" | "resistance" | "gas" | "oil" | "propane";
  heat_fuel_aux?: "" | "heat_pump" | "resistance" | "gas" | "oil" | "propane";
  cool_fuel?: "" | "heat_pump" | "gas" | "oil" | "propane";
  cool_eta_pct?: number;
  heat_active?: boolean;
  heat_aux_active?: boolean;
  cool_active?: boolean;
}

/** How a room's ancillary heat source reports itself; "" auto-detects from the entity. */
export type AncillarySourceKind = "" | "power" | "binary" | "energy";

/** One declared ancillary heat source (oven, water heater, dryer, …). */
export interface AncillarySource {
  entity_id: string;
  kind: AncillarySourceKind;
  /** Nameplate load in watts; the duty weights and the model's full-scale prior. */
  nominal_w: number;
  label: string;
}

/** Interior boundary toward another room section (control/zone_graph.py). */
export type InteriorBoundaryKind = "opening" | "door";
export type InteriorBoundaryFlow = "auto" | "linear" | "power_law";

export interface InteriorBoundary {
  id: string;
  /** The room section on the other side of the edge. */
  neighbor_area_id?: string;
  kind: InteriorBoundaryKind;
  /** Door edges only: binary sensor that says open/closed. */
  sensor_entity?: string;
  /**
   * Backend-owned exchange tuning, kept in the type because stored values
   * pass through untouched on save. The panel never sets these: absent or
   * 0/auto means the backend default, then learning takes over.
   */
  g_nominal_wk?: number;
  closed_factor?: number;
  flow?: InteriorBoundaryFlow;
  /** Door without a readable sensor: assumed state. */
  default_state?: "open" | "closed";
  label?: string;
}

/** Aggregate-vs-per-source estimator comparison for the ancillary heat channels. */
export interface AuxDiagnostics {
  active: "agg" | "src";
  sources: string[];
  beta_src: number[];
  beta_agg: number | null;
  innovation_ema: { agg: number | null; src: number | null };
  n_updates: { agg: number; src: number };
}

export interface RoomConfig {
  area_id: string;
  thermostats: string[];
  acs: string[];
  devices?: DeviceConfig[];
  temperature_sensor: string;
  /** Ordered backup temperature sensors; the first that reported within the staleness window wins. */
  backup_temperature_sensors?: string[];
  /** Manual °C correction per source entity, added before use. */
  sensor_calibration?: Record<string, number>;
  /** "Calibrate from": entity -> reference entity. The seed aligned to it live, the learned EMA measures against it. */
  sensor_calibrate_from?: Record<string, string>;
  /** Learned-corrections master for this room's sources. */
  sensor_auto_calibrate?: boolean;
  /** Room override for frozen-source suspension; null/undefined = follow the global setting. */
  sensor_frozen_check?: boolean | null;
  /** Ranked backup sensors for groups that used to hold just one entity. */
  backup_humidity_sensors?: string[];
  backup_co2_sensors?: string[];
  backup_voc_sensors?: string[];
  backup_ventilation_sensors?: string[];
  /** Per-group calibration, references and switches. */
  sensor_groups?: Record<string, SensorGroupConfig>;
  humidity_sensor: string;
  occupancy_sensors?: string[];
  /** Ancillary heat sources (ovens, water heaters, dryers) feeding the model's beta_a channel. */
  ancillary_sources?: AncillarySource[];
  /** Interior boundaries toward rooms/virtual zones; zone graph substrate (M2). */
  interior_boundaries?: InteriorBoundary[];
  /** Effective capacitance for W/K ↔ per-hour bridging (Wh/K); null = default. */
  c_ref_wh_per_k?: number | null;
  occupancy_eco_enabled?: boolean;
  occupancy_eco_delay?: number;
  /** "Manual while occupied": sensors suspend control while the room is used (#590). */
  occupancy_manual_enabled?: boolean;
  occupancy_manual_resume_delay?: number;
  co2_sensor?: string;
  /** ppm; good again below 80 % of it. */
  co2_threshold?: number;
  voc_sensor?: string;
  /** In the VOC sensor's unit; null = shown, not judged. */
  voc_threshold?: number | null;
  /** fan.*, switch.* or input_boolean.* ThermalAccountant switches on for bad air. */
  ventilation_entity?: string;
  preheat_enabled?: boolean;
  /** K the schedule target may move with the electricity price, 0 = off. */
  price_shift?: number;
  follow_device_setpoint?: boolean;
  /** How long device overrides stick: 30-minute steps, 0 = until changed back, null = until next schedule change. */
  device_override_hold_minutes?: number | null;
  window_sensors: string[];
  window_open_delay: number;
  window_close_delay: number;
  climate_mode: ClimateMode;
  schedules: ScheduleEntry[];
  schedule_selector_entity: string;
  comfort_temp?: number;
  eco_temp?: number;
  comfort_heat: number;
  comfort_cool: number;
  eco_heat: number;
  eco_cool: number;
  override_heat?: number | null;
  override_cool?: number | null;
  override_until?: number | null;
  override_type?: OverrideType | null;
  presence_persons?: string[];
  display_name?: string;
  heating_system_type?: string;
  covers?: string[];
  covers_auto_enabled?: boolean;
  covers_deploy_threshold?: number;
  covers_min_position?: number;
  covers_override_minutes?: number;
  cover_schedules?: CoverScheduleEntry[];
  cover_schedule_selector_entity?: string;
  cover_orientations?: Record<string, number>;
  covers_outdoor_min_temp?: number | null;
  covers_night_close?: boolean;
  covers_night_position?: number;
  covers_night_close_elevation?: number;
  covers_night_close_offset_minutes?: number;
  covers_snap_deploy?: boolean;
  covers_window_hold?: boolean;
  cover_min_positions?: Record<string, number>;
  ignore_presence?: boolean;
  /** Complexity ceiling override: null = follow Settings → Model complexity. */
  model_complexity_max?: 1 | 2 | 3 | 4 | 5 | 6 | null;
  is_outdoor?: boolean;
  valve_protection_exclude?: string[];
  heat_source_orchestration?: boolean;
  heat_source_primary_delta?: number;
  heat_source_outdoor_threshold?: number;
  heat_source_ac_min_outdoor?: number;
  /** Orchestration: expensive electricity prefers the primary source, cheap the AC. */
  heat_source_price_aware?: boolean;
  climate_control_enabled?: boolean;
  tou_store_enabled?: boolean;
  tou_heat_min?: number | null;
  tou_heat_max?: number | null;
  tou_cool_min?: number | null;
  tou_cool_max?: number | null;
  tou_swing?: number | null;
  /** Tariff rule rows: thin references into the shared library. */
  tou_overrides?: TouOverrideRow[];
  /** Gates the whole tariff schedule section on this room's card. */
  tou_schedule_enabled?: boolean;
  live?: RoomLiveData;
}

/** One run of the complexity ladder for one room (thermalaccountant/model/ladder). */
export interface ModelLadderEntry {
  id: "l1" | "l2" | "agg" | "src" | "joint";
  level: number;
  rc: string;
  channels: string[];
  status: "serving" | "trained" | "warming" | "capped" | "not built";
  innovation_ema_k: number | null;
  r2: number | null;
  n_updates: number;
  params: Record<string, number | number[]>;
  sources?: string[];
  beta_a_channels?: number;
}

export interface ModelLadder {
  ceiling: number;
  served: string;
  best_fit: string | null;
  levels: ModelLadderEntry[];
  /** Level-6 joint boundary view currently serving this room. */
  joint_served?: boolean;
}

export interface ModelLadderResponse {
  rooms: Record<string, ModelLadder>;
  default_ceiling: number;
}

/** Learned effective boundary flow for one room pair (zone graph diagnostics):
 * conductance in W/K and signed heat flow into the viewing room in watts. */
export interface BoundaryFlowEntry {
  g_wk: number;
  flux_w: number | null;
}

/** Normalized tariff tier used by the Time-of-Use module. */
export type TouTier = "peak" | "mid" | "off" | "ultra_low";

/** Which source class answers the current tier ("auto" = legacy cascade). */
export type TouTierSource = "auto" | "period" | "rate" | "flags";

/** Which source provides the future-tier timeline ("auto" = calendars, then
 * next-change; "next_change_rate" = classify the provider's next-period rate
 * with the cost thresholds; "none" = shape only, no pre-conditioning/coasting
 * planning). */
export type TouLookahead = "auto" | "calendar" | "next_change_rate" | "next_change" | "none";

/** Binding of one tariff calendar: which calendar entity carries which tier. */
export interface TouCalendarBinding {
  entity_id: string;
  tier: TouTier;
}

/** Manual tariff-window row: a rate applied between two wall-clock times on
 * the chosen weekdays. Empty days list = every day; an end not after the
 * start wraps past midnight. Maps to a tier through the cost thresholds. */
export interface TouRateWindow {
  id: string;
  rate: number;
  start: string;
  end: string;
  days: string[];
}

/**
 * Global store limits (Settings -> Energy price fine-tune): the consent band
 * per side, the max deviation from the schedule and the price-gap ratio that
 * must justify storing. Effective values reach rooms via the `tou_limits`
 * view on rooms/list; defaults live in const.py (DEFAULT_TOU_*).
 */
export interface TouLimits {
  heat_min: number;
  heat_max: number;
  cool_min: number;
  cool_max: number;
  swing: number;
}

/**
 * A room's optional overrides of the global limits. A null/missing key means
 * "inherit the global value" — the same semantics TouManager.make_adjuster
 * applies server-side (room value else settings value else default).
 */
export type TouRoomLimits = Partial<Record<keyof TouLimits, number | null>>;

/**
 * One sensor-driven energy tier (settings["tou_extra_tiers"]): an on-site
 * source the grid tariff cannot describe. While its sensor evidence holds,
 * the tier overrides the grid tariff — state, price and rule anchoring.
 * List order = priority (the first holding entry wins).
 */
export interface TouExtraTier {
  id: string;
  name: string;
  entity_id: string;
  kind: "binary_on" | "numeric_above" | "numeric_below" | "state";
  threshold?: number;
  states?: string[];
  for_seconds?: number;
  /** Price per kWh in the household unit: 0 = free (self-consumed solar),
   * negative = export credit, null/absent = unpriced (inherits the average of
   * the known costs). */
  cost?: number | null;
  unit?: string;
  enabled?: boolean;
}

/** What a tariff rule row does at its anchor (const.py TOU_ROW_ACTIONS). */
export type TouOverrideAction = "set" | "raise" | "lower" | "arrive" | "change_mode";

/**
 * One side of a rule row: a °C target for set/arrive, a Δ for raise/lower,
 * or a climate mode name for change_mode (comfort/eco named targets too).
 */
export type TouRuleSide = number | "comfort" | "eco" | ClimateMode;

/** How long a card row's window stays in force (TOU_ROW_UNTILS). */
export type TouOverrideUntil = "tier_window" | "minutes" | "clock";

/**
 * A card-authored rule definition: an action anchored to a tier boundary.
 * heat/cool hold a °C target for set/arrive and a Δ for raise/lower; a blank
 * side skips that mode. The library owns ids, so definitions never carry one
 * (websocket_api._TOU_RULE_DEF_FIELDS mirrors this shape).
 */
export interface TouRuleDef {
  name: string;
  tier: TouTier | "any";
  edge: "start" | "end";
  action: TouOverrideAction;
  heat?: TouRuleSide | null;
  cool?: TouRuleSide | null;
  until: TouOverrideUntil;
  minutes?: number;
  clock?: string;
  days?: string[];
  between?: { from: string; to: string } | null;
}

/** One entry of the shared rule library (settings["tou_rules"]). */
export type TouRule = TouRuleDef & { id: string };

/**
 * A tariff row on the room card: a thin reference into the library with a
 * per-row toggle. `definition` rides along only while the card stages a
 * create/edit; the server upserts it and stores the reference stripped.
 */
export interface TouOverrideRow {
  id: string;
  rule_id: string;
  enabled?: boolean;
  definition?: TouRuleDef;
}

/** Per-tier confirmation data from the bound tariff sources (see
 * TouManager.tier_info): the price the sources know for that tier and the
 * raw period vocabulary that resolves to it. Kind marks where the number
 * came from: live now, provider's next-period price, persisted last known
 * (source currently down), manual window, or configured cutoff. */
export interface TouTierInfoTier {
  rate: number | null;
  kind: "live" | "next" | "last" | "window" | "cutoff" | "source" | null;
  min?: number | null;
  max?: number | null;
  count?: number;
  ts?: number | null;
  /** Display name of an extra tier; null on the grid four (i18n names). */
  label?: string | null;
  names: string[];
  current: boolean;
}

export interface TouTierInfo {
  unit: string;
  tiers: Record<string, TouTierInfoTier>;
  unmapped: { state: string; count: number }[];
  current: { tier: TouTier; rate: number; stale: boolean } | null;
  next: { ts: number | null; tier: TouTier; rate: number | null; stale: boolean } | null;
  /** Why the future view is incomplete while its sensors are bound:
   * "no_tier" (nothing says which period follows), "no_time" (the change
   * sensor is not a timestamp), "no_price" (no price for the coming tier). */
  next_hint?: "no_tier" | "no_time" | "no_price" | "";
}

export interface GlobalSettings {
  outdoor_temp_sensor: string;
  outdoor_humidity_sensor: string;
  outdoor_cooling_min?: number;
  outdoor_heating_max?: number;
  control_mode?: "rhc" | "bangbang";
  weather_entity?: string;
  weather_split_enabled?: boolean;
  forecast_temp_entity?: string;
  forecast_cloud_entity?: string;
  current_cloud_sensor?: string;
  current_wind_sensor?: string;
  forecast_wind_entity?: string;
  outdoor_unavailable_notify?: boolean;
  sensor_stale_minutes?: number;
  /** Minutes of rolling mean behind the temperature readout; 0 keeps the raw value. */
  temp_readout_window_min?: number;
  /** Global default for freezing suspended sources; each room can override. */
  sensor_frozen_check_enabled?: boolean;
  sensor_frozen_minutes?: number;
  /** Global default for the per-group automatic calibration switches. */
  sensor_auto_calibrate_enabled?: boolean;
  climate_control_active?: boolean;
  learning_disabled_rooms?: string[];
  /** Thermal model complexity ceiling served globally (1 core, 2 standard, 3 ancillary, 4 structure, 5 response). */
  model_complexity?: number;
  /** Stored virtual zones (hallways) and the zone graph's live estimates. */
  zones?: Record<
    string,
    { zone_id: string; name?: string; c_wh_per_k?: number | null; alpha_out_wk?: number | null }
  >;
  zone_graph?: {
    zones: Record<
      string,
      {
        name: string;
        temp: number | null;
        alpha_out_wk?: number;
        boundaries: Array<{ other: string; kind: string; state: string; g_wk: number }>;
      }
    >;
    rooms: Record<
      string,
      Array<{ other: string; kind: string; state: string; g_wk: number; mirrored: boolean }>
    >;
  };
  hidden_rooms?: string[];
  prediction_enabled?: boolean;
  vacation_temp?: number;
  vacation_until?: number | null;
  presence_enabled?: boolean;
  presence_persons?: string[];
  presence_away_action?: "eco" | "off";
  presence_clears_override?: boolean;
  schedule_off_action?: "eco" | "off";
  valve_protection_enabled?: boolean;
  valve_protection_interval_days?: number;
  coil_dry_enabled?: boolean;
  coil_dry_minutes?: number;
  coil_dry_mode?: "fan_only" | "dry";
  coil_dry_fan_mode?: string;
  coil_dry_min_cooling_minutes?: number;
  coil_dry_drain_minutes?: number;
  mold_detection_enabled?: boolean;
  mold_humidity_threshold?: number;
  mold_f_rsi?: number;
  mold_sustained_minutes?: number;
  mold_notification_cooldown?: number;
  mold_notifications_enabled?: boolean;
  mold_notification_targets?: NotificationTarget[];
  mold_prevention_enabled?: boolean;
  mold_prevention_intensity?: "light" | "medium" | "strong";
  mold_prevention_notify_enabled?: boolean;
  mold_prevention_notify_targets?: NotificationTarget[];
  compressor_groups?: CompressorGroup[];
  room_order?: string[];
  group_by_floor?: boolean;
  boost_applied_at?: Record<string, number>;
  /** Time-of-Use tariff awareness (managers/tou_manager.py). */
  tou_enabled?: boolean;
  /** Shared tariff rule library, so cards resolve row rule_id -> definition. */
  tou_rules?: TouRule[];
  /** Sensor-driven energy tier registry (S6): drives the rule tier selects. */
  tou_extra_tiers?: TouExtraTier[];
  tou_tier_source?: TouTierSource;
  tou_lookahead?: TouLookahead;
  tou_rate_entity?: string;
  tou_period_entity?: string;
  tou_next_change_entity?: string;
  tou_next_rate_entity?: string;
  tou_next_period_entity?: string;
  tou_next_change_tier?: TouTier | "";
  tou_calendar_entities?: TouCalendarBinding[];
  tou_rate_windows?: TouRateWindow[];
  tou_flag_entities?: Partial<Record<TouTier, string>>;
  tou_price_weighting?: boolean;
  tou_arrive_solver?: boolean;
  tou_cop_weighting?: boolean;
  fuel_costs?: Partial<Record<"gas" | "oil" | "propane", number>>;
  tou_peak_threshold?: number | null;
  tou_mid_threshold?: number | null;
  tou_ultra_threshold?: number | null;
  tou_heat_min?: number;
  tou_heat_max?: number;
  tou_cool_min?: number;
  tou_cool_max?: number;
  tou_swing?: number;
  tou_min_savings_pct?: number;
  tou_coast_max_minutes?: number;
  tou_period_aliases?: Record<string, string>;
  /** Opt-in 24 h control-decision log (the Activity tab). */
  activity_log_enabled?: boolean;
}

// HA types for panel integration
export interface HassConnection {
  addEventListener(event: string, callback: () => void): void;
  removeEventListener(event: string, callback: () => void): void;
}

export interface HomeAssistant {
  callWS: <T>(msg: Record<string, unknown>) => Promise<T>;
  callService: (domain: string, service: string, data?: Record<string, unknown>) => Promise<void>;
  states: Record<string, HassEntity>;
  areas: Record<string, HassArea>;
  floors?: Record<string, HassFloor>;
  entities: Record<string, HassEntityRegistryEntry>;
  devices: Record<string, HassDeviceRegistryEntry>;
  language: string;
  config: { unit_system: { temperature: string }; time_zone?: string; currency?: string };
  user?: { is_admin: boolean; name?: string };
  connection?: HassConnection;
  /** Translated state as Home Assistant shows it (e.g. "Heating"); missing in old releases. */
  formatEntityState?: (stateObj: HassEntity) => string;
  formatEntityAttributeValue?: (stateObj: HassEntity, attribute: string, value?: unknown) => string;
  /** HA's own light/dark choice (may differ from the OS). */
  themes?: { darkMode?: boolean };
}

export interface HassArea {
  area_id: string;
  name: string;
  picture: string | null;
  floor_id: string | null;
  icon?: string | null;
}

export interface HassFloor {
  floor_id: string;
  name: string;
  level: number | null;
}

export interface HassEntityRegistryEntry {
  entity_id: string;
  area_id: string | null;
  device_id: string | null;
  platform: string;
}

export interface HassDeviceRegistryEntry {
  id: string;
  area_id: string | null;
  name?: string | null;
  name_by_user?: string | null;
}

export interface HassEntity {
  entity_id: string;
  state: string;
  attributes: Record<string, unknown>;
  last_updated?: string;
  /** Last genuine write by the integration, even when the value repeated; the freshness clock mirrors. */
  last_reported?: string;
}

export interface AnalyticsDataPoint {
  ts: number;
  room_temp: number | null;
  outdoor_temp: number | null;
  target_temp: number | null;
  mode: string;
  predicted_temp: number | null;
  window_open: boolean;
  heating_power: number | null;
  solar_irradiance: number | null;
  blind_position?: number | null;
  cover_reason?: string;
  device_setpoint?: number | null;
  humidity?: number | null;
  /** Room CO2 in ppm (#267). */
  co2?: number | null;
  heat_target?: number | null;
  cool_target?: number | null;
  /** What set the target: "" schedule, else a TargetReason. */
  target_reason?: string;
  mold_boost?: number | null;
  price?: number | null;
  price_level?: string;
  /** Heat-side shift the electricity price applied (cool side moves the other way). */
  price_shift?: number | null;
}

export interface RunOvershoot {
  runs: number;
  mean: number;
  max: number;
}

export interface AnalyticsStats {
  hours: number;
  heating_hours: number;
  cooling_hours: number;
  window_hours: number;
  heating_starts: number;
  cooling_starts: number;
  /** How far past the target the room went after the runs, null without runs. */
  heat_overshoot?: RunOvershoot | null;
  /** Run hours by price level, null without a price source. */
  price?: {
    heating_hours: Partial<Record<"cheap" | "normal" | "expensive", number>>;
    cooling_hours: Partial<Record<"cheap" | "normal" | "expensive", number>>;
    shifted_hours: number;
  } | null;
  cool_overshoot?: RunOvershoot | null;
  comfort: {
    below_pct: number;
    within_pct: number;
    above_pct: number;
    mean_deviation: number;
    /** Mean distance while off target, null when the room never was. */
    miss_deviation: number | null;
  } | null;
}

export interface RhythmDay {
  date: string;
  heat: Array<number | null>;
  cool: Array<number | null>;
  window: Array<number | null>;
  deviation: Array<number | null>;
  /** Share of the judged time too cold / too warm, same tolerance as the period figures. */
  below: Array<number | null>;
  above: Array<number | null>;
  temp: Array<number | null>;
  humidity: Array<number | null>;
  outdoor: Array<number | null>;
  /** The day's judged share on target, null without judged samples. */
  within: number | null;
}

export interface AnalyticsRhythm {
  days: RhythmDay[];
}

export interface ModelDay {
  /** Local date, YYYY-MM-DD. */
  date: string;
  confidence: number;
  rhc_active: boolean;
  /** Mean absolute error of the ~3-min forecast that day (K), null without measurements. */
  error: number | null;
  error_steps: number;
}

export interface SavingsSummary {
  available: boolean;
  lifetime_saved: number;
  lifetime_actual: number;
  lifetime_baseline: number;
  projected_year: number | null;
  tracked_days: number;
  currency?: string;
}

export interface AnalyticsData {
  detail: AnalyticsDataPoint[];
  history: AnalyticsDataPoint[];
  forecast?: AnalyticsDataPoint[];
  stats?: AnalyticsStats;
  rhythm?: AnalyticsRhythm | null;
  /** Unit of the price source (ct/kWh, EUR/kWh, ...), empty for a switch or none. */
  price_unit?: string;
  model: {
    confidence: number;
    /** One entry per local day, oldest first. */
    daily_history?: ModelDay[];
    model: {
      C: number;
      U: number;
      Q_heat: number;
      Q_cool: number;
      Q_solar: number;
      Q_occupancy: number;
      Q_fast?: number;
      Q_aux?: number;
    };
    n_samples: number;
    n_observations: number;
    /** Unix time of the model's last learning step, null before the first or from an older store */
    last_update_at?: number | null;
    n_heating: number;
    n_cooling: number;
    applicable_modes: string[];
    rhc_active: boolean;
    sigma_e: number;
    prediction_std_idle: number;
    prediction_std_heating: number;
    has_occupancy_sensors: boolean;
    /** Sun / occupancy were in the data (variance below its start), else the gain is the start guess */
    solar_learned?: boolean;
    occupancy_learned?: boolean;
    /** Ancillary heat sources: declared, learned, and which estimator currently serves the room */
    has_ancillary_sources?: boolean;
    aux_learned?: boolean;
    aux?: AuxDiagnostics | null;
    solar_gain_now?: number;
    solar_gain_today_max?: number;
    /** Radiator rooms: rise a regular run's stored heat gives after the stop (°C), its decay time */
    afterglow_k?: number;
    afterglow_minutes?: number;
    afterglow_learned?: boolean;
    /** The model one hour ahead on this range (backend model_backtest), null without a model. */
    backtest?: ModelBacktest | null;
  };
}

export interface BacktestFigures {
  /** Hours (overlapping, one per recorded point) that went into the figure. */
  n: number;
  /** Mean absolute deviation after the horizon (°C), null below the minimum of hours. */
  mae: number | null;
  /** Mean signed deviation: model minus measured, negative = room warmer than the model says. */
  bias: number | null;
}

export interface ModelBacktest {
  horizon_minutes: number;
  idle: BacktestFigures;
  /** Hours with heating or cooling. */
  active: BacktestFigures;
}

export type TimeRange = "12h" | "24h" | "2d" | "7d" | "14d" | "30d" | "90d";

/** Physical house map (control/house_map.py): floors of gridded areas, edges on
 * cell borders, placements, and vertical links between floors. The map stores
 * geometry and measurements only; rooms, zones and learned conductances stay
 * where they already live and bind by reference. */
export type HouseTile = "1ft" | "0.5m";
export type MapUnitMode = "imperial" | "metric";

export interface HouseMapArea {
  area_id: string;
  name: string;
  color: string;
  /** Ceiling height in metres, whatever the tile preset. */
  height_m: number;
  cells: [number, number][];
}

export type MapEdgeKind = "opening" | "door" | "window";

export interface HouseMapEdge {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  kind: MapEdgeKind;
  label?: string;
  sensor_entity?: string;
  /** Room interior-boundary id this edge mirrors; keeps the learned conductance. */
  boundary_id?: string;
  width_m?: number;
  height_m?: number;
  /** Window edges only: sill height from the floor. */
  sill_m?: number;
}

export type MapPlacementKind = "entity" | "object";

export interface HouseMapPlacement {
  id: string;
  area_id: string;
  x: number;
  y: number;
  kind: MapPlacementKind;
  entity_id?: string;
  label?: string;
  icon?: string;
  color?: string;
}

export interface HouseMapFloor {
  id: string;
  name: string;
  level: number;
  ha_floor_id?: string;
  areas: HouseMapArea[];
  edges: HouseMapEdge[];
  placements: HouseMapPlacement[];
}

export type MapLinkKind = "opening" | "door";

export interface HouseMapLinkEnd {
  floor_id: string;
  area_id: string;
  x: number;
  y: number;
}

export interface HouseMapLink {
  id: string;
  kind: MapLinkKind;
  from: HouseMapLinkEnd;
  to: HouseMapLinkEnd;
  label?: string;
  sensor_entity?: string;
  boundary_id?: string;
  default_state?: "open" | "closed";
  width_m?: number;
  height_m?: number;
  depth_m?: number;
}

export interface HouseMap {
  schema: number;
  revision: number;
  tile: HouseTile;
  floors: HouseMapFloor[];
  links: HouseMapLink[];
}

export interface MapEffectiveDims {
  width_m: number;
  height_m: number;
  flow_area_m2: number;
  sill_m?: number;
  depth_m?: number;
  plan_area_m2?: number;
}

export interface MapDerivedEdge {
  id: string;
  kind: MapEdgeKind;
  length_m: number;
  geometry: [number, number, number, number];
  effective: MapEffectiveDims;
  /** Nominal W/K seeded from the flow area; interior edges only. */
  g_nominal_wk?: number;
}

export interface MapDerivedArea {
  floor_area_m2: number;
  volume_m3: number;
  perimeter_m: number;
  exterior_perimeter_m: number;
  exterior_edges: MapDerivedEdge[];
}

export interface MapDerivedConnection {
  areas: [string, string];
  border_length_m: number;
  edges: MapDerivedEdge[];
}

export interface MapDerivedFloor {
  id: string;
  name: string;
  level: number;
  floor_area_m2: number;
  volume_m3: number;
  areas: Record<string, MapDerivedArea>;
  connections: MapDerivedConnection[];
}

export interface MapDerivedLink {
  id: string;
  kind: MapLinkKind;
  from: HouseMapLinkEnd;
  to: HouseMapLinkEnd;
  effective: MapEffectiveDims;
  g_nominal_wk?: number;
}

export interface MapDerived {
  tile: HouseTile;
  tile_m: number;
  unit_mode: MapUnitMode;
  floor_area_m2: number;
  volume_m3: number;
  floors: MapDerivedFloor[];
  links: MapDerivedLink[];
}

/** Map entries whose bound Home Assistant object disappeared; kept, flagged. */
export interface MapOrphans {
  areas: { floor_id: string; area_id: string; name: string }[];
  floors: { floor_id: string; ha_floor_id: string }[];
  placements: { floor_id: string; id: string; entity_id: string }[];
  sensors: { kind: "edge" | "link"; floor_id?: string; id: string; entity_id: string }[];
}

export interface MapHeightChange {
  floor_id: string;
  area_id: string;
  old_height_m: number;
  new_height_m: number;
}

export interface HouseMapResponse {
  map: HouseMap;
  derived: MapDerived;
  orphans: MapOrphans;
  height_changes?: MapHeightChange[];
  from_tile?: HouseTile;
  tile?: HouseTile;
  unit_mode?: MapUnitMode;
}
