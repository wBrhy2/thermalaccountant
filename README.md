# ThermalAccountant

ThermalAccountant is a Home Assistant integration for room-level climate control and energy cost optimization. It manages heating and cooling per room, plans ahead with a learned thermal model, and shifts targets to cheaper tariff periods.

Energy sources are priced in $/kWh regardless of fuel type. Grid tariffs, generators, solar production and export credits share one scale.

Rooms rank their temperature sources in trust order and suspend frozen readings. Sensors calibrate against each other within a group. An AC's own thermistor counts as a full source, not a fallback.

## Author

ThermalAccountant is made by [Beacondark](https://www.beacondark.com).

If you find ThermalAccountant useful, consider supporting its development at [ko-fi.com/beacondark](https://ko-fi.com/beacondark).

## Temperature sources

- **Multizone temperature model:** Rooms with interior openings plan as one house. Heat moving between rooms is modelled separately from heat loss to the outside. The forecast also includes heat pump capacity falloff at low outdoor temperatures.
- **Multi-source temperature:** Rooms rank temperature sources in trust order, including sensors, `input_number` helpers and the devices' own sensors. The first source that reported within the staleness window sets the room temperature. A higher-priority source that agrees but stops reporting stays in control. A change-only sensor in a stable room is silent, not dead.
- **Climate devices as temperature sources:** Rank a climate device like any sensor. Its current temperature reading is corrected by the learned head offset for each run mode and can set the room temperature. Until the offset is learned, it still steers comfort but does not train the thermal model. The offset learner never calibrates a unit against itself. A room with no extra sensor is fully controllable.
- **Device timestamps:** A `last_seen` attribute from Zigbee2MQTT, epoch or ISO takes priority over Home Assistant's timestamps. A retained replay re-dates an old measurement. The device's clock decides staleness. Every ranked source shows "reported X ago" in the room's sensor settings.
- **Frozen-source suspension:** Opt-in with a global default and per-room and per-group overrides. The window is configurable from 15 to 120 minutes. When a source does not move through a full window while the room runs hard heating or cooling and sits measurably off target, it is a replayed or dead reading. The source is suspended. The next ranked source in its group takes over and a notification fires. The source returns when it moves again. A source that freezes on target is a room in equilibrium and is never suspended. Every sensor group (humidity, CO2, VOC, occupancy, window, ventilation, ancillary) uses the same check against the other sources in its group. A source that holds its number while another source of the same type moves is suspended. A group with one source also uses active heating or cooling as the movement signal.
- **Inter-sensor calibration:** Set a manual offset per source with a `+`/`-` correction in the sensor's own unit. Or choose "calibrate from" a ranked reference. One calibration aligns the source from live readings. The learned offset then tunes against that reference while it reports. Learning progress shows before it applies. Calibration, ranking and stuck detection stay inside each sensor group. A humidity sensor is never a backup or reference for CO2. Changing either global switch rewrites every room's per-group switches to the new default.

## Energy sources and cost

- **Time-of-use tariff awareness:** Reads the current tariff tier from a cost sensor, period sensor, or period flags. Builds a tariff timeline for the next 16 hours.
- **Future tariff planning:** Uses tariff calendars, manual tariff windows, next-change rate sensors, or next-change sensors. Supports a mode with no future view.
- **Tariff price history and dictionary:** Stores observed prices per tier. Shows live and last-known prices. Maps unknown provider period names to tiers.
- **Energy price rules:** Supports per-room tariff rules and a shared rule library. Rules can shift, set, hold, or arrive at comfort, eco, or fixed targets.
- **Segment solver for arrive and store targets:** One solver handles arrive-by-clock, arrive-by-period-end and store pre-charge and relax targets. It walks each tariff segment back from the deadline. Coasting works where the numbers allow it. Where it does not, pre-charge stops at the band cap inside a bounded lead window. The remaining deficit goes to the cheapest effective blocks. Early heat decays before the deadline, so a late trickle often beats an early blast. The best feasible plan wins. Turn off **Segment solver for pre-charging** in the Time-of-Use settings to use the classic back-cast.
- **Store runs follow the savings percent:** A stretch becomes a store run when the cheapest window is at least the min % savings below it. The setting is global and runs from 0 to 99. 50% means the cheap price is half the expensive one. No absolute price level gates it, so a tier below the tariff average still pre-charges when it saves.
- **Efficiency-aware pricing:** Each block price divides by efficiency at that hour. Heat pumps use a COP curve. SEER2 anchors the curve when set. Low-temperature BTU shapes cold-weather capacity falloff. Resistance heat uses efficiency 1.0 at every temperature. Gas, oil, and propane heat use AFUE, constant at every temperature. Dual-fuel heats on gas and cools on the heat pump. Aux heat takes over at or below the minimum operating temperature. Fuel-fired cooling uses cooling efficiency percent. Compressor and burner staging shape part-load cost. Inverter and modulating units prefer mid-load running. Fixed-speed and single-stage units prefer completed blocks. Typed fuel costs sit in Settings -> Energy price as $/input-kWh. Fuel costs join the shared cost reference with grid tiers and generator costs. One delivered-kWh scale prices every fuel.
- **Device nameplate specs:** Head BTU/h stays per device. The other specs describe the exterior unit, not the head. Devices in a compressor group share them from the group. A device with no group keeps its specs on itself. Heating fuel, aux heating fuel, and cooling fuel are separate slots. Each slot has an Active for pricing switch. Heat options are heat pump, resistance, gas, oil, and propane. Cooling offers heat pump/AC or unspecified. Burning heat adds AFUE percent and burner stages. Heat pump slots add SEER2, SEER, exterior compressor heating and cooling BTU/h, and inverter type. Low-temperature fields cover rating-point BTU/h, rating-point temperature, and minimum operating temperature. Blank fields keep the generic model. Specs feed efficiency pricing. The electrical estimator uses the same curves. Control targets do not read specs.
- **Heat-pump electrical estimates for external accounting:** ThermalAccountant converts delivered heat into electrical input for one physical compressor unit. A shared exterior unit is counted once, not once per room. The estimate uses the active mode, outdoor and indoor temperatures, capacity, part-load behaviour and any accepted calibration. Missing inputs give no estimate. A known off state gives zero watts. ThermalAccountant supplies power only. An accounting integration owns cumulative energy, cost and calibration evidence.
- **Savings so far and next-year estimate:** The top of the Rooms tab compares ThermalAccountant's calculated heating and cooling cost with a plain set-temperature thermostat. The baseline holds the room's comfort target by day (07:00 to 22:00) and eco target at night, under the same weather and energy prices. Lifetime totals persist across restarts. The next-year figure averages the trailing 365 days and appears after 7 days of tracking. Tracking starts with the first priced cycle and needs an energy price configured.
- **Timing from observed transitions and announced prices:** Tariff periods come from the tier sensor. Rules open when the sensor reports a period and hold until their own clock. The optimizer trades only against prices the source provides: the current rate and the announced next rate.
- **Time-of-Use replaces the simple price shift:** When Time-of-Use is enabled, the per-room electricity price shift is cleared and no longer applies. Only the Time-of-Use store plan moves the target. Without this rule the two mechanisms stack.
- **Sensor-driven energy tiers:** Treats generator, solar production or export credit sensors as tariff tiers. Includes an energy tier editor in settings.
- **RHC price weighting:** Weights the RHC energy cost in cost-weighted kWh. Every block is priced by its real cost when a forecast or rate window supplies one. A price that moves hour to hour inside a single tier moves the plan too.
- **Missing costs inherit an average:** A tier without an observed price borrows the average of the other electricity tiers. A source without a typed cost borrows the average of all known costs. Until any cost is entered or mapped, the tariff tiers carry the weighting. A typed `0` or a negative feed-in credit is a real price, never a missing one.
- **Free energy stays bounded:** A free or credited source maps to a clamped floor and cap. It is strongly favored for pre-conditioning but never treated as a zero cost without limit. A credited source never makes every paid tier look like an expensive arbitrage run.
- **Tariff sensors and dashboard controls:** Exposes tariff status as sensors. Shows tariff level and price controls in room cards and the dashboard.
- **Weather split sources:** Allows separate weather entities or sensors for values missing from the selected forecast: temperature, cloud coverage, wind speed, humidity and precipitation. Wind, humidity and precipitation feed the Weather model level.

Details: Time-of-Use Guide.

## Control while learning, overrides and modes

- **Self-learning RHC:** The per-room thermal model learns heat loss, heating and cooling power and solar response. RHC (receding-horizon control) then plans ahead. See [How It Works](#how-it-works).
- **Interior boundaries:** Per room, optional. Declare an opening or a door toward another room section. Sections are the rooms on the Rooms tab. A new section created in the dialog becomes a real room there. A door follows its open/closed sensor. Without a sensor, you pick the assumed state. Each connection is declared once. The other room shows it read-only and names the declaring room. Heat crossing indoors counts apart from loss to outdoors. At `Settings -> Model complexity` level **Structure**, the model learns an adjustment per connection. It starts from 60 W/K for an opening and 80 W/K for an open door. Boundaries to virtual zones are removed on update.
- **Prior RHC while learning:** Rooms with a compressor plan on conservative stand-in values from the first cycle. The values use clamped power, setpoints kept near the target and an assumed heater size when the room sets none. Other uncalibrated rooms use an on/off fallback.
- **Override until the next schedule change:** A temporary temperature (comfort, eco or custom) can hold until the next schedule block instead of a fixed time. It works from the panel and the dashboard card alike.
- **Parked room modes:** A room can sit in Fan only, Dry or Device auto through ThermalAccountant. The ACs hold that mode and heating and cooling pause. The mode stays chosen while `Off` parks the same way. `climate.turn_on` or setting a temperature later resumes the mode held before.
- **Ancillary Heat Sources:** Per room, optional. Add devices that warm a room without being its heating, such as an oven, water heater or dryer. ThermalAccountant reads a power sensor, an on/off state or a kWh counter as a live duty fraction of declared wattage. The model learns what a full load adds. The valve, pre-heating and RHC plan subtract it while the device runs. Idle sources count for nothing. Rooms with two to four sources also learn each device alongside the combined model and use the better fit.
- **Model complexity levels:** Settings choose what the thermal model learns. **Core** covers losses and heater rates. **Standard** adds sun, occupancy and AC air lag. **Full** adds ancillary heat. **Structure** adds interior boundary effects. **Response** adds weather-dependent capacity and settling during a run. **Weather** adds wind, humidity and rain and snow envelope effects. Every level trains on every observation. Switching keeps all learned data and flips back without a relearn. The simplest model that predicts within tolerance of the best fit serves. The settings page shows each room's ladder with structure, one-step error, explained share (R²) and sample counts per level. Rooms can set their own ceiling.
- **Joules ledger:** Per room and per day, the model compares its energy flows with the change in stored heat. The flows are delivered heat, sun, occupancy and appliance gains, envelope loss and interior boundary exchange. The difference is a diagnostic in `Settings -> Analytics -> Diagnostics`. It is not a control input. A room whose learned model disagrees with physics shows up in the ledger before it shows up as a comfort complaint.

## Generic features

These features also exist in other climate integrations and work the same way here.

Control engine:

- **Proportional Valve Control:** TRVs receive calculated setpoints instead of on/off, so temperature curves land with less overshoot.
- **Heat Source Orchestration:** Rooms with both TRVs and ACs route heating demand to the most efficient device, by temperature gap and outdoor conditions.
- **Separate Heat/Cool Targets:** Independent comfort and eco temperatures for heating and cooling in auto mode.
- **Per-Device Setpoint Mode:** Proportional (boost setpoint) or direct (exact target) per device. Direct devices get a setpoint offset for their internal sensor reading differently from the room sensor.
- **Direct Valve Control:** TRVs that expose their opening as `number` entities (e.g. SONOFF TRVZB) are held at the opening the room needs instead of switching fully open or closed. This means fewer movements and steadier heat.
- **Fan-only & Setback Idle Modes:** ACs and heat pumps idle in fan-only or setback instead of off. Setback can switch the device off after a long pause with no demand ahead.

Schedules, presence, and overrides:

- **Multi-Scheduler:** Multiple `schedule.*` entities per room, with selector switching through `input_boolean` or `input_number`.
- **Manual Override:** Boost, eco, or custom temperature with configurable duration and instant UI feedback.
- **Changes Made on the Device:** Per room, optional: a setpoint changed on the TRV dial or AC remote becomes the room target until the next schedule change instead of being overwritten. Needs devices that report their setpoint. Leave off for devices that run their own schedule or are driven by automations.
- **Presence Detection:** Link `person.*`, `device_tracker.*`, `binary_sensor.*`, or `input_boolean.*` entities globally or per room. When all assigned persons are away the room drops to eco. Rooms can opt out and always follow the schedule.
- **Eco When the Room Is Empty / Manual While Occupied:** Occupancy sensors always feed the thermal model. Optionally one of two modes also controls. Empty (after the delay, default 15 minutes) holds eco until someone returns. Occupied means the room is never commanded below its schedule. An unavailable sensor counts as occupied, and the delay restarts after a Home Assistant restart. Mold prevention keeps commanding in both modes.
- **Vacation Mode:** Global setback temperature with an end date.
- **Window/Door Pause:** Pauses climate control while openings are detected, with configurable delays. After a restart, a sensor that has not reported counts as closed after at most 5 minutes. A log warning appears once Home Assistant has finished starting. A briefly dropped sensor keeps its last state.
- **Per-Room Climate Toggle / Outdoor Areas:** Disable control for individual rooms. Mark balconies and yards as outdoor to keep monitoring without control.

Panel and dashboards:

- **Management Panel:** Dedicated sidebar panel for rooms, sensors, schedules, settings and analytics. Responsive layout with an HA-native toolbar for the companion app.
- **Dashboard Card:** A room card for any dashboard: temporary override, mode, climate control switch, comfort/eco temperatures, each part optional. See [Dashboard Card](#dashboard-card).
- **House Map Card:** Interactive house plan for a dashboard using the saved House Map layout. Tap a room for its manual action controls and climate toggle, tap a placed entity to toggle it, and confirm or end manual actions directly from plan pills. See Manual action prompts.
- **Analytics Dashboard:** Room history and model insights over 24h to 90 days. See [Analytics](#analytics).
- **Activity Log:** Optional. The last 24 hours of control decisions with their reasons (gates, tariff shifts, compressor, coil-drying and mold holds, override changes), filterable by room and event type. Enable it in `Settings -> Control`.
- **English UI:** The panel and card ship in English. Other languages fall back to it.

## House Map

The House Map editor is available from the panel Map tab. It edits floors, areas, connections, placements and vertical links.

- **Drawing areas:** Paint free cells into the selected area. Click a start cell, then click an end cell to paint a straight line between them. Repeat for each segment of a shape. Esc cancels. Double-click inside a closed frame to fill it. Open frames are refused.
- **Undo:** The undo button steps back through edits made since the last save or reload. Ctrl+Z and Cmd+Z also undo.
- **Placing devices:** The place tool's picker sits in the toolbar and lists devices and entities already assigned to the room first.
- **Backup and export:** Each map save keeps the previous saved map as a backup. If the current map fails validation, the editor falls back to that backup and keeps the rejected map until the next explicit save. Export map downloads the saved map as a JSON file.
- **Negative coordinates:** Draw on any side of the grid origin. Save shifts each floor so its geometry starts at 0,0.
- **Area colours:** Map cells use the saved area colour from the area list. Room labels show the current temperature and target when the overlay is on.
- **Plan theme:** The dark plan button switches between the dark and light plan palettes. The browser keeps that choice.
- **Connections:** Click borders to add corners. Click a border on the run, double-click the last border or press Enter to finish. Esc cancels. A run is one connection and follows one room pair. Selecting or erasing any segment acts on the whole run. A new run beside it stays separate.
- **Vertical links:** Pick Vertical link in the connection kinds, then click borders around the opening footprint and close the loop. The interior cells draw with an X. A dialog assigns the source room, target floor and target room. The first link between two floors establishes their alignment. Later links on that floor pair land at the matching spot after picking the floor. Without alignment, the other floor opens for a ghost footprint drop. Vertical links are always openings. Door links are rejected.
- **Saved room links:** Save map links interior opening and door runs to room boundaries. Existing boundaries are reused. Missing boundaries are created on one side. Map-created boundaries are removed when their run is deleted.
- **Corners and cuts:** Connection bands have rounded corners. Separate connections that touch get a dark separator line.
- **Connection list:** The Connections card lists every run on the floor with kind, location, size and R rating. Click a row to edit it.
- **Presets:** Doors, walls and windows have construction presets with typical R values. The last entry is Custom. Door presets cover hollow, solid, panel, steel, fiberglass and timber doors, patio and glass doors, and garage doors from uninsulated single steel panels through insulated steel and sandwich panels, each with an approximate R-value and construction note. Wall presets cover common frame thickness and insulation. Window presets cover single, double and triple glazing with air, argon or krypton. Air options note that leaked gas-filled windows fall into that group.
- **Window and wall values:** Window runs set width, height, sill height and R rating. Interior and exterior wall runs set R rating. Interior walls also choose solid or hollow fill. Width defaults to the run length times the tile size.
- **Wall defaults:** A building-wide default type, R rating and interior hollow setting apply to new walls and to walls without their own override. Interior wall runs conduct heat between rooms by area and R value.
- **Wall openings:** One wall run may share a border with one window or door run. The opening area is subtracted from the wall area. A door sensor field appears only on doors.
- **Exterior loss split:** Exterior wall and window runs split the room's learned external loss by area and R value. Walls use net area after openings. The room's total learned loss stays unchanged. The map shows each run's share and live loss.
- **Threshold bands:** Connections draw as solid bands that extend 1/3 tile to each side of the threshold. Connection colours are reserved and never used by room fills.
- **Live flow:** The temperature overlay shows heat flow across interior thresholds. The label gives live watts and the equivalent room temperature rate in °C/h. A missing room temperature shows `no temp` on the connection. The selected connection card shows signed rates for both rooms.
- **North rose:** Drag the compass rose in the map corner to point north. The map stores the angle for future sun and orientation calculations.
- **Side cards:** Every card in the right column can collapse. Click its title to open or close the card.
- **Saving:** The working copy stays local until Save map.

## Airflow model

The airflow simulation adds wind and stack driven opening flow, interior door exchange, mechanical ventilation, fans, moisture and CO2 transport on top of the House Map. Missing inputs stay missing with a reason. Forecasts compare opening scenarios under the same weather, tariff and equipment, with uncertainty ranges. A commanded opening is not treated as measured.

## Envelope surveys

The Surveys tab turns the House Map into a guided IR walk-through for exterior walls, windows and doors. It draws the element from its mapped size, marks matching inside and outside dots, and asks for the air temperature beside each surface. The result is a bounded R range with confidence, suspected cold spots from point anomalies, and relative loss shares across measured elements in the same room. When most of a room's exterior area is measured, its learned loss provides an effective R per element. An accepted estimate can update the mapped R while the survey keeps the range and provenance.

Calibration prompts are opt-in after a survey. The model tracks several live opportunities across any element or room, but asks one prompt at a time, inside a persistent hour range defaulting to 09:00 to 21:00. A prompt can start the survey, snooze once while the opportunity stays live, or turn calibration prompts off. Another prompt needs a fresh confirmation. An ignored prompt or missing confirmation turns prompts off. Details: Envelope Surveys.

## Manual action prompts

When live conditions call for something only a person can do, ThermalAccountant sends a prompt with a Done action and a Dismiss action. Confirming "Done, opened" on a hot room with operable mapped windows starts a tracked session. Climate control pauses in that room like an open-window pause, so the AC and heating stop. When the room reaches its cooling target, rain or wind arrives, the maximum open time is reached, or the room leaves the safe band, a second prompt asks to close the windows. Control resumes once confirmed. A doorway fan suggestion between two mapped rooms works the same way with a turn on and turn off prompt, without holding climate control. Prompts arrive as Companion app notification actions with a sidebar fallback. The panel shows pending prompts and active sessions at the top of every page. Native per-room and per-action helper entities track the state, reset on every cycle end and expose terminate buttons for dashboards and automations. Rooms with no physical window sensor get a persisted virtual window switch. Mapped doors or openings with no sensor get a virtual door switch. ThermalAccountant and your automations share that state. Sequences and notification deliveries advance on the existing 60 second tick, and state survives restarts. The **Add interactive cards with automation?** option in Settings -> General also adds a ThermalAccountant dashboard view with the house map and room cards during automatic setup. Details: Manual action prompts.

## Voice assistants and MCP

ThermalAccountant has no MCP server of its own. Through Home Assistant's MCP integration, exposed ThermalAccountant climate entities, switches and sensors can be read and controlled like other entities. The panel and its actions, such as surveys, map edits, settings and model resets, are not exposed through MCP. Use the panel for those.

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
entities on first setup. See the migration notes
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

The house map card draws the saved House Map layout on a dashboard and makes rooms and placed entities tappable. Tapping a placed entity toggles it, or presses button entities. Tapping a room shows its manual action controls and climate control switch. Rooms with a pending or active manual action get a tap pill directly on the plan to confirm, dismiss or end it. In YAML:

```yaml
type: custom:thermalaccountant-map-card
floor: Ground          # optional floor name or id
title: House map       # optional
compact: false
```

## Analytics

Select a room and time range (24h / 7d / 30d / 90d / custom) to view temperature and humidity history, heating/cooling power, solar irradiance, and model predictions. Export as CSV or diagnostics report.

- **This period:** time on target (within 0.5° of the wanted band, open windows left out), too cold/too warm shares, mean deviation, heating and cooling hours with the number of runs, and window-open hours.
- **Daily rhythm:** an overview of at least 14 days by hour, with the selected range marked. It stays on the latest days, grows with a longer range (up to 31 days) and moves back for an older one. One view shows when the room heats or cools and when windows were open, the other when it missed its target. Hover or tap an hour for its figures. Tap a day to show it in the chart above.
- **Heat loss in the model card:** how many degrees per hour the room loses without heating at 10° difference to outside, for comparing rooms or a renovation before and after. Degrees per hour, not watts, because the integration does not know the room size.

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
| **Thermal model** | Learns room behavior, RHC optimizes | No learning, no optimization |

In **Full Control**, setpoints come from the RHC power plan: instead of sending 22°C to a TRV or AC it may send 28°C so the device heats at full capacity. This covers devices whose internal sensors or built-in deadbands keep them from turning on. Each room shows its current mode ("Full Control" or "Managed") in the detail view.

### RHC Climate Control

The thermal model observes temperature changes and learns each room's heat loss rate, heating and cooling power and solar response. Once calibrated (prediction accuracy better than 0.5 C), the RHC optimizer plans ahead and calculates proportional power for smoother control. Until calibrated, control falls back to on/off with hysteresis.

`Settings -> Control -> Control Mode` decides whether RHC is used at all. **Intelligent (RHC)** is the default. **Simple** keeps every room on the on/off control with hysteresis. The thermal model still learns in the background and feeds the analytics prediction, but it never makes heating or cooling decisions. Automatic blinds then shade from a simpler solar estimate instead of the RHC forecast.

For a more detailed explanation of the price participation switches and limits, device types, setpoint modes, idle behavior, and smart source selection, see the Control and Device Guide.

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

**RHC shows "learning" for a long time:** Calibration needs ~60 idle and ~20 active observations, which can take a few days for rooms that heat rarely. Check progress in the Analytics tab.

**Room not heating/cooling when expected:** Check outdoor gating thresholds in Settings > Control. Default: no cooling below 16 C, no heating above 22 C. An active manual override ignores these limits.

**Override entity switched on without a temperature:** Turning `climate.thermalaccountant_{area_id}_override` on creates an override from the targets currently in force. Because an override ignores the outdoor limits, ThermalAccountant waits 3 seconds for the follow-up temperature before acting on it. A repeated `turn_on` within that time does not shorten the wait. Reloading the integration within those 3 seconds drops the wait. The targets in force are then used right away, as for a plain `turn_on` without a follow-up temperature.

## Additional features

These features come from RoomMind by SnazzyBean (https://github.com/snazzybean/roommind), published under the MIT License (see LICENSE).

- **Mold Risk Detection & Prevention:** Surface humidity estimation per DIN 4108-2, configurable notifications and an automatic temperature raise.
- **Air Quality (CO₂/VOC):** Per room, optional. Past the threshold (CO₂: 1000 ppm by default) the room shows a hint and `binary_sensor.thermalaccountant_{area_id}_air_quality` turns on, off again below 80 % of it. VOC thresholds are entered in the sensor's own unit. An optional ventilation entity (`fan.*`, `switch.*` or `input_boolean.*`) is switched on with bad air and off 15 minutes after it turns good. Only what it switched on itself gets switched off. An AC's recirculating fan is never used for this.
- **Automatic Blind/Cover Shading:** Covers deploy against predicted solar overheating. Night close, manual override detection, cover schedules, and an optional per-room hold that keeps covers up while a window is open (checked every 30 s, a cover already moving is not stopped).
- **Coil Drying:** After cooling the fan keeps blowing so the evaporator dries. A global setting with per-device overrides, for AC and heat-pump devices only.
- **Valve Protection:** Idle TRV valves cycle periodically against seizing and calcification.
- **Compressor Group Protection:** Minimum run and off times for groups sharing an outdoor compressor. Until the minimum run time has elapsed, a device keeps its last active setpoint, including a boost, so overshoot can grow. Deliberate target changes (override, vacation, schedule off, presence) still pass through right away. The group also stores the shared exterior-unit specs for its members.
