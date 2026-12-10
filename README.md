# ThermalAccountant

> ThermalAccountant is the new name (v3.0) of this RoomMind fork. It was published as "RoomMind" up to v2.x. The rename changed the integration domain and ids, not the behavior, and v2 installs migrate automatically. See [NOTICE](NOTICE) and [docs/migration-3.0.md](docs/migration-3.0.md).

[![Open in HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=wBrhy2&repository=thermalaccountant&category=integration)
[![Home Assistant](https://img.shields.io/badge/Home%20Assistant-2026.5%2B-blue.svg)](https://www.home-assistant.io/)

Current work in progress: RHC rename and sophistication with internal heat transfers, time of use + quadratic gains and losses, more flexible dynamic power pricing accounting. Exploring possibility of changing to a joule model that tracks energy in and out rather than simple temp tracking.

This fork is maintained separately from the original RoomMind project. My focus is multiple energy sources and energy cost optimization. The fork occurred at v2.0. Integrating my energy management entities created too many changes in the original program, and the pull to bring them in was far too sweeping and broke his progress. Without knowing the original creator's plans, I can't account for them, so I maintain my own version here.

For power management, I convert everything to $/kWh regardless of fuel type. I work from experience with grids that have dynamic pricing, where a simple time-of-day schedule doesn't cut it: my setup has 3 power sources, and one of them runs 2 schedules with up to 4 blocks per day.

For sensors, HA helpers can aggregate multi-source readings and scripts can prioritize, average or drop stale values, but that is a DIY step. This fork builds that into the rooms. I also removed the upstream blocking of the AC unit's own thermistor. It is usually considered less accurate, but it is reliable: if it is down, the whole AC is down. Not everyone has a bunch of extra sensors, and zigbee battery sensors kinda suck for reliability. Multiply that by needing 5-10 of them, and you're always chasing failed sensors.

Below: what this fork added and improved, the generic features it keeps unchanged, and the legacy core inherited from RoomMind.

## Features added and improved by this fork

### Temperature sources

- **Improved temperature modelling** - The thermal prediction model is being rebuilt as a hierarchical multizone model with within and between variance accounting. This lets it account for the polynomial nature of energy distribution, as well as the spread of hot air between rooms, which is faster than heat loss to the outside. External terms are taken into account with more granularity too, such as the heat pump capacity falloff at low outdoor temperatures.
- **Multi-source temperature, no special cases** - Rooms rank temperature sources in trust order (sensors, `input_number` helpers and the devices' own sensors alike). The first that reported within the staleness window is the room's truth. A quiet-but-agreeing higher-priority source stays in charge, because a change-only sensor in a stable room is silent, not dead.
- **Unit sensors are full citizens** - The original project treats an AC's own thermistor as a last-resort reading that must never steer. That premise is stripped: rank a climate device like any sensor. Its `current_temperature` is corrected by the learned head offset (per run mode) and can be the truth. Until the offset is learned it still steers comfort, but it does not teach the thermal model, and the offset learner never calibrates a unit against itself. A room with no extra hardware is fully controllable.
- **Device-real freshness** - A `last_seen` attribute (Zigbee2MQTT, epoch or ISO) outranks Home Assistant's bus stamps: a retained replay re-dates an old measurement, but it is still the device's clock that decides staleness. Every ranked source shows "reported X ago" in the room's sensor settings.
- **Frozen-source suspension** - Opt-in (a global default plus per-room and per-group overrides, window configurable 15-120 minutes). When a source does not move at all through a full window while the room drives hard and sits measurably off target, it is a replayed or dead reading. The source is suspended, the next ranked view in its group takes over, a notification fires, and the source returns to duty on its own the moment it moves again. Freezing *on target* is a room in equilibrium and never suspends. Every sensor group (humidity, CO2, VOC, occupancy, window, ventilation, ancillary) gets the same treatment with a group-relative verdict: a source holding its number while another source of the same type moves is suspended. A group with one source also uses active heating or cooling as the movement signal.
- **Inter-sensor calibration** - Manual per-source offsets (a `+`/`-` correction in the sensor's own unit), or "calibrate from" a chosen ranked reference: one-shot align from the live readings, then the learned offset keeps fine-tuning against that instrument while it reports. Learning progress shows before it applies, so you can watch a correction being built. Calibration, ranking and stuck detection stay inside each sensor group. A humidity sensor is never a backup or reference for CO2. Changing either global switch rewrites every room's per-group switches to the new default.
- **Migration** - The "AC reading as last resort" switches are gone. A room that had it enabled gets its first AC appended to the ranked backups automatically on load.

### Energy sources and cost

- **Time-of-use tariff awareness** - Reads the current tariff tier from a cost sensor, period sensor, or period flags. Builds a tariff timeline for the next 16 hours.
- **Future tariff planning** - Uses tariff calendars, manual tariff windows, next-change rate sensors, or next-change sensors. Supports a mode with no future view.
- **Tariff price history and dictionary** - Stores observed prices per tier. Shows live and last-known prices. Maps unknown provider period names to tiers.
- **Energy price rules** - Supports per-room tariff rules and a shared rule library. Rules can shift, set, hold, or arrive at comfort, eco, or fixed targets.
- **TOU store layer** - Pre-charges before expensive periods and relaxes targets during expensive periods. Uses the learned decay model, consent band, swing, and price gap.
- **Bounded pre-charge window** - Pre-charge starts only inside the feasible lead window before an expensive period, capped by `tou_coast_max_minutes`. When the learned decay model shows the room cannot coast the whole period, it charges the bounded window instead of holding the swing cap for the entire tier.
- **Timing from observed transitions and announced prices** - Tariff periods are never assumed: rules open when a tier sensor reports a period, survive flips until their own clock, and the optimizer trades only against the prices the source provides (the current rate plus the announced next one).
- **TOU replaces the simple price shift** - When Time-of-Use is enabled, the per-room electricity price shift is cleared and no longer applied. Only the TOU store layer moves the target. Without that rule the two mechanisms stack.
- **Sensor-driven energy tiers** - Treats generator, solar production, or export credit sensors as tariff tiers. Includes an energy tier editor in settings.
- **RHC price weighting** - Weights the RHC's energy cost in cost-weighted kWh: every block is priced by its real cost when a forecast or a rate window supplies one, so a price that moves hour to hour inside a single tier moves the plan too, not only tier changes.
- **Missing costs inherit an average** - A tier without an observed price borrows the average of the other electricity tiers. A source without a typed cost borrows the average of all known costs. Until any cost is entered or mapped, the tariff tiers carry the weighting. A typed `0` or a negative feed-in credit is a real price, never a missing one.
- **Free energy stays bounded** - A free or credited source maps to a clamped floor and cap: strongly favored for pre-conditioning, but never a zero cost the optimizer chases without limit, and never a yardstick that makes every paid tier look like an expensive arbitrage run.
- **Tariff sensors and dashboard controls** - Exposes tariff status as sensors. Shows tariff level and price controls in room cards and the dashboard.
- **Weather split sources** - Allows separate weather entities for values missing from the selected forecast.

Details: [Time-of-Use Guide](docs/tou-preconditioning.md).

### Control while learning, overrides and modes

- **Self-Learning RHC** - The per-room thermal model (Extended Kalman Filter) RoomMind built, renamed from MPC to RHC (receding-horizon control) in v3.1: it learns heat loss, heating/cooling power and solar response, then plans ahead. Being extended into a hierarchical multizone model with interior boundaries. See [How It Works](#how-it-works).
- **Interior boundaries** - Per room, optional: declare an opening (a doorless connection, kitchen to dining, a hallway) or a door (tracked with its open/closed sensor, learned apart for each state) toward another room or toward a hallway zone (no devices, no sensors, estimated from its boundaries). Heat leaking indoors then counts separately from the loss to outdoors, over the whole planning horizon: a zone-graph pass integrates the house forward from each room's last plan. At `Settings -> Model complexity` level **Structure** the model learns a conductance adjustment per connection (each starts at your declared W/K), below it behavior is unchanged (room page -> Interior boundaries; hallways are created there).
- **Prior RHC while learning** - Rooms with a compressor plan on conservative stand-in values (clamped power, setpoints kept near the target, an assumed heater size when the room sets none) from the first cycle, instead of the on/off fallback other uncalibrated rooms get.
- **Override until the next schedule change** - A temporary temperature (comfort, eco or custom) can hold until the next schedule block instead of a fixed time, from the panel and the dashboard card alike.
- **Parked room modes** - A room can sit in Fan only, Dry or Device auto through ThermalAccountant: the ACs hold that mode, heating and cooling pause, and the mode stays chosen while `Off` parks the same way. `climate.turn_on` or setting a temperature later resumes the mode held before.
- **Ancillary Heat Sources** - Per room, optional: devices that warm a room without being its heating (oven, water heater, dryer), read from a power sensor, an on/off state, or a kWh counter as a live duty fraction of declared wattage. The model learns what a full load adds. The valve, the pre-heating and the RHC plan subtract it while the device runs, and idle sources count for nothing. Rooms with two to four sources train a per-device model alongside the aggregate one, and the better fit controls.
- **Model complexity levels** - Settings choose how many channels the thermal model learns: Core (losses and heater rates), Standard (plus sun, occupancy, AC air lag), Full (plus ancillary heat), Structure (plus interior boundary conductances), Response (plus weather-dependent capacity and in-run settling). Every level trains on every observation, so switching keeps all learned data and flips back without a relearn. The simplest model that predicts within tolerance of the best fit serves. The settings page shows each room's ladder with structure, one-step error, explained share (R²) and sample counts per level, and rooms can set their own ceiling.
- **Joules ledger** - Per room and per day, the model's own energy flows are summed through its effective capacitance: delivered heat, sun/occupancy/appliance gains, envelope loss and interior boundary exchange, against the change in stored heat. The conservation residual is a diagnostic (settings/analytics/diagnostics), not a control input: when a room's learned channels disagree with physics, it shows up in the ledger before it shows up as a comfort complaint.

## Generic features kept unchanged (not claimed as new)

These features exist in RoomMind upstream and work the same way here. I do not claim them as new.

Control engine:

- **Proportional Valve Control** - TRVs receive calculated setpoints instead of on/off, so temperature curves land with less overshoot.
- **Heat Source Orchestration** - Rooms with both TRVs and ACs route heating demand to the most efficient device, by temperature gap and outdoor conditions.
- **Separate Heat/Cool Targets** - Independent comfort and eco temperatures for heating and cooling in auto mode.
- **Per-Device Setpoint Mode** - Proportional (boost setpoint) or direct (exact target) per device. Direct devices get a setpoint offset for their internal sensor reading differently from the room sensor.
- **Direct Valve Control** - TRVs that expose their opening as `number` entities (e.g. SONOFF TRVZB) are held at the opening the room needs instead of switching fully open/closed: fewer movements, steadier heat.
- **Compressor Group Protection** - Minimum run and off times for groups sharing an outdoor compressor. Until `min_run_minutes` has elapsed a device keeps its last active setpoint (a boost included), so overshoot can grow. Deliberate target changes (override, vacation, schedule off, presence) still pass through right away.
- **Fan-only & Setback Idle Modes** - ACs and heat pumps idle in fan-only or setback instead of off. Setback can switch the device off after a long pause with no demand ahead.
- **Coil Drying** - After cooling the fan keeps blowing so the evaporator dries. A global setting with per-device overrides, for AC and heat-pump devices only.
- **Valve Protection** - Idle TRV valves cycle periodically against seizing and calcification.

Schedules, presence, and overrides:

- **Multi-Scheduler** - Multiple `schedule.*` entities per room, with selector switching via `input_boolean` or `input_number`.
- **Manual Override** - Boost, eco, or custom temperature with configurable duration and instant UI feedback.
- **Changes Made on the Device** - Per room, optional: a setpoint changed on the TRV dial or AC remote becomes the room target until the next schedule change instead of being overwritten. Needs devices that report their setpoint. Leave off for devices that run their own schedule or are driven by automations.
- **Presence Detection** - Link `person.*`, `device_tracker.*`, `binary_sensor.*`, or `input_boolean.*` entities globally or per room. When all assigned persons are away the room drops to eco. Rooms can opt out and always follow the schedule.
- **Eco When the Room Is Empty / Manual While Occupied** - Occupancy sensors always feed the thermal model. Optionally one of two modes also controls. Empty (after the delay, default 15 minutes) holds eco until someone returns. Occupied means the room is never commanded below its schedule. An unavailable sensor counts as occupied, and the delay restarts after a Home Assistant restart. Mold prevention keeps commanding in both modes.
- **Vacation Mode** - Global setback temperature with an end date.
- **Window/Door Pause** - Pauses climate control while openings are detected, configurable delays. After a restart a sensor that has not reported counts closed after at most 5 minutes, with a log warning once Home Assistant has finished starting. A briefly dropped sensor keeps its last state.
- **Per-Room Climate Toggle / Outdoor Areas** - Disable control for individual rooms. Mark balconies and yards as outdoor to keep monitoring without control.

Air and surfaces:

- **Air Quality (CO₂/VOC)** - Per room, optional. Past the threshold (CO₂: 1000 ppm by default) the room shows a hint and `binary_sensor.thermalaccountant_{area_id}_air_quality` turns on, off again below 80 % of it. VOC thresholds are entered in the sensor's own unit. An optional ventilation entity (`fan.*`, `switch.*` or `input_boolean.*`) is switched on with bad air and off 15 minutes after it turns good. Only what it switched on itself gets switched off. An AC's recirculating fan is never used for this.
- **Mold Risk Detection & Prevention** - Surface humidity estimation per DIN 4108-2, configurable notifications and an automatic temperature raise.
- **Automatic Blind/Cover Shading** - Covers deploy against predicted solar overheating. Night close, manual override detection, cover schedules, and an optional per-room hold that keeps covers up while a window is open (checked every 30 s, a cover already moving is not stopped).

Panel and dashboards:

- **Management Panel** - Dedicated sidebar panel for rooms, sensors, schedules, settings and analytics. Responsive layout with an HA-native toolbar for the companion app.
- **Dashboard Card** - A room card for any dashboard: temporary override, mode, climate control switch, comfort/eco temperatures, each part optional. See [Dashboard Card](#dashboard-card).
- **Analytics Dashboard** - Room history and model insights over 24h to 90 days. See [Analytics](#analytics).
- **Activity Log** - Optional. The last 24 hours of control decisions with their reasons (gates, tariff shifts, compressor, coil-drying and mould holds, override changes), filterable by room and event type. Enable it in `Settings -> Control`.
- **English UI** - The panel and card ship in English. Other languages fall back to it.

## Legacy: inherited from RoomMind

The core climate engine this fork builds on comes from RoomMind by SnazzyBean. Upstream: https://github.com/snazzybean/roommind. RoomMind is published under the MIT License (see LICENSE). Its copyright notice stays verbatim in this fork.

Behavior inherited unchanged unless a section above says otherwise: the self-learning thermal model (Extended Kalman Filter), the MPC / RHC planner core, proportional valve control, schedules, presence handling, mold prevention, and the management panel.

## Installation

### HACS (Recommended)

1. Open HACS in Home Assistant
2. While this repository is not yet in the HACS default list, add it as a
   custom repository first (HACS -> three-dot menu -> Custom repositories ->
   `https://github.com/wBrhy2/thermalaccountant`)
3. Search for "ThermalAccountant" and install
4. Restart Home Assistant
5. Go to **Settings > Devices & Services > Add Integration > ThermalAccountant**

Migrating from RoomMind v2? ThermalAccountant adopts your rooms, models and
entities on first setup. Read [docs/migration-3.0.md](docs/migration-3.0.md)
before you remove anything.

## Dashboard Card

Each part can be hidden in the card editor, e.g. a card for the family that only offers the override. **Compact layout** makes the card smaller: icon-only buttons side by side and a smaller status block. With every part hidden it is a plain status card. Hiding only changes what the card shows. Every Home Assistant user can still change these settings in the ThermalAccountant panel. Tap the room name to open the room in the panel. Outdoor areas show their readings only. In YAML:

```yaml
type: custom:thermalaccountant-room-card
area: living_room           # area ID of the room
compact: false
hide_override: false
hide_mode: false
hide_climate_control: false
hide_temperatures: false
```

The pre-rename type `custom:roommind-room-card` still renders the same card.

## Analytics

Select a room and time range (24h / 7d / 30d / 90d / custom) to view temperature and humidity history, heating/cooling power, solar irradiance, and model predictions. Export as CSV or diagnostics report.

- **This period**: time on target (within 0.5° of the wanted band, open windows left out), too cold/too warm shares, mean deviation, heating and cooling hours with the number of runs, and window-open hours.
- **Daily rhythm**: an overview of at least 14 days by hour, with the selected range marked. It stays on the latest days, grows with a longer range (up to 31 days) and moves back for an older one. One view shows when the room heats or cools and when windows were open, the other when it missed its target. Hover or tap an hour for its figures. Tap a day to show it in the chart above.
- **Heat loss** in the model card: how many degrees per hour the room loses without heating at 10° difference to outside, for comparing rooms or a renovation before and after. Degrees per hour, not watts, because the integration does not know the room size.

Humidity needs a humidity sensor on the room. Humidity and time on target start with the first readings after the update. Older history has neither. Rooms with a CO₂ sensor get a CO₂ plot below the temperature, from the first reading on.

## How It Works

### Target Temperature Priority

```
Manual Override > Vacation > Presence Away > Schedule Block > Comfort / Eco  (+Mold Delta)
```

"Eco when the room is empty" lowers the schedule result to eco while the room is empty. Override, vacation and presence away still take priority.

### Full Control vs. Managed Mode

Full control needs at least one ranked temperature source.

| | Full Control | Managed Mode |
|---|---|---|
| **When** | A ranked temperature source exists (sensor or unit's own) | No source ranked at all |
| **How** | ThermalAccountant decides heating/cooling/idle | Device self-regulates |
| **Setpoints** | Proportional boost (e.g. 28°C to force heating at 80% power) | Exact target sent to device |
| **Thermal model** | EKF learns room behavior, RHC optimizes | No learning, no optimization |

In **Full Control**, setpoints come from the RHC power plan: instead of sending 22°C to a TRV or AC it may send 28°C so the device heats at full capacity. This covers devices whose internal sensors or built-in deadbands keep them from turning on. Each room shows its current mode ("Full Control" or "Managed") in the detail view.

### RHC Climate Control

The Extended Kalman Filter observes temperature changes and learns each room's heat loss rate, heating/cooling power, and solar responsiveness. Once calibrated (prediction accuracy < 0.5 C), the RHC optimizer plans ahead and calculates proportional power for smoother control. Until calibrated, control falls back to on/off with hysteresis.

`Settings -> Control -> Control Mode` decides whether RHC is used at all. **Intelligent (RHC)** is the default. **Simple** keeps every room on the on/off control with hysteresis. The thermal model still learns in the background and feeds the analytics prediction, but it never makes heating or cooling decisions. Automatic blinds then shade from a simpler solar estimate instead of the RHC forecast.

For a more detailed explanation of the price participation switches and limits, device types, setpoint modes, idle behavior, and smart source selection, see the [Control and Device Guide](docs/control-and-devices.md).

## Entities Created

| Entity | Description |
|--------|-------------|
| `climate.thermalaccountant_{area_id}` | The room as one thermostat, see [Room climate entity](#room-climate-entity) |
| `switch.thermalaccountant_vacation` | Global vacation mode toggle |
| `switch.thermalaccountant_climate_control` | Global climate control toggle, the same as `Settings -> General`. Off stops ThermalAccountant controlling all rooms and leaves the devices as they are, e.g. for a summer/winter automation |
| `switch.thermalaccountant_{area_id}_cover_auto` | Per-room automatic cover control toggle |
| `binary_sensor.thermalaccountant_{area_id}_cover_paused` | On when manual cover override is detected |
| `binary_sensor.thermalaccountant_{area_id}_air_quality` | On while the room's CO₂ or VOC is past its threshold (rooms with an air quality sensor). Attributes: `co2`, `voc`, `reason`, `ventilation_active` |
| `sensor.thermalaccountant_energy_rate` | The current energy cost per kWh as the tariff sources feed it. A source without its own price falls back to the last known rate, flagged stale (added while Time-of-Use is enabled) |
| `sensor.thermalaccountant_energy_period` | The current tariff tier: `peak`, `mid`, `off` or `ultra_low`, or the id of a holding energy tier such as a generator or solar (added while Time-of-Use is enabled) |
| `sensor.thermalaccountant_energy_next_change` | The next tariff change the future view can see (added while Time-of-Use is enabled) |

## Room climate entity

`climate.thermalaccountant_{area_id}` shows and controls a room the way a thermostat card, an automation or a voice assistant expects:

| Climate feature | In ThermalAccountant |
|---|---|
| Target temperature (range in Auto mode) | The targets currently in force. Changing it sets an override that holds until the next change of the active schedule. Without a schedule it holds until you pick the preset `none`. If the schedule helper cannot be read at that moment (unavailable, deleted), it holds for 4 hours. Sending the value already in force changes nothing. A single temperature in Auto mode (e.g. from a voice assistant) sets the heating side and keeps the cooling side at least at comfort cooling. |
| Presets Comfort / Eco | Comfort or eco override, also until the next schedule change |
| Preset Manual | Shown while a custom temperature is held (set here, in the panel or on the old override entity). Picking it holds the targets in force until the next schedule change |
| Preset Schedule (`none`) | Ends the override and returns to the schedule |
| HVAC mode `heat` / `cool` / `heat_cool` | Climate mode Heat only / Cool only / Auto, and turns control on. `climate.turn_on` turns control on and keeps the climate mode. In Heat only, an AC in a room with thermostats stays off unless Smart source selection is on. |
| HVAC mode `fan_only` / `dry` / `auto` | Climate mode Fan only / Dry / Device Auto. Picking one clears a held temperature. Offered when a room AC supports it, a device without the mode falls back to off |
| HVAC mode `off` | Switches the room's devices off and stops controlling them. The mode pickers' `Off` choice is the same stop kept as a climate mode |
| `hvac_action` | What ThermalAccountant is doing: `heating`, `cooling`, `idle`, `fan`, `drying`, `auto` or `off` |
| Current temperature and humidity | The room's readings |

Attributes: `override_until`, `window_open`, `presence_away`, `occupancy_vacant`, `manual_hold`, `vacation`. An open window shows as `idle` with `window_open: true`.

The entity is placed in the room's area when it is created, so it shows up on area cards and Assist finds it by the area ("set the temperature in the living room to 22"). An area you change or remove later is kept. For voice control, hide the room's own thermostats and ACs from Assist (Settings → Voice assistants → Expose), otherwise Assist finds several climate entities in the room and cannot pick one.

Like every override, one set here also lifts the outdoor temperature limits for heating and cooling while it lasts.

A wall display or a thermostat ThermalAccountant does not control can be linked with an automation: its setpoint → `climate.set_temperature` on the room entity, and the room entity's target → the display, so the display always shows what applies.

## Troubleshooting

**RHC shows "learning" for a long time** - Calibration needs ~60 idle and ~20 active observations, which can take a few days for rooms that heat rarely. Check progress in the Analytics tab.

**Room not heating/cooling when expected** - Check outdoor gating thresholds in Settings > Control. Default: no cooling below 16 C, no heating above 22 C. An active manual override ignores these limits.

**Override entity switched on without a temperature** - Turning `climate.thermalaccountant_{area_id}_override` on creates an override from the targets currently in force. Because an override ignores the outdoor limits, ThermalAccountant waits 3 seconds for the follow-up temperature before acting on it, and a repeated `turn_on` within that time does not shorten the wait. Reloading the integration within those 3 seconds drops the wait, and the seeded targets are then used right away, as for a plain `turn_on` without a follow-up temperature.
