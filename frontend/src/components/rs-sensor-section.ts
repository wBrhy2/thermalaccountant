import { LitElement, html, css, nothing, type PropertyValues } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import type {
  AncillarySource,
  AncillarySourceKind,
  HomeAssistant,
  HassArea,
  RoomLiveData,
  SensorGroupConfig,
  SensorGroupDetail,
  TempSourceDetail,
} from "../types";
import { getEntitiesForArea } from "../utils/room-state";
import { localize } from "../utils/localize";
import { getSelectValue, openEntityInfo } from "../utils/events";
import { showToast } from "../utils/toast";
import { tempUnit, formatTemp, toDisplayDelta, toCelsiusDelta } from "../utils/temperature";
import { formatMinutes, formatNumber, formatPercent } from "../utils/format";
import { entityReportAgeSeconds } from "../utils/report-age";
import { tokens } from "../styles/tokens";
import { inputStyles } from "../styles/input-styles";
import { formStyles } from "../styles/form-styles";
import {
  CALIBRATE_FROM_MAX_AGE_MIN,
  DEFAULT_CO2_THRESHOLD,
  DEFAULT_OCCUPANCY_ECO_DELAY,
  DEFAULT_OCCUPANCY_MANUAL_RESUME_DELAY,
  MAX_CO2_THRESHOLD,
  MIN_CO2_THRESHOLD,
  MIN_OCCUPANCY_ECO_DELAY,
  MIN_OCCUPANCY_MANUAL_RESUME_DELAY,
  SENSOR_OFFSET_MIN_N,
} from "../utils/constants";
import "./shared/rs-field";
import "./shared/rs-number-field";
import "./shared/rs-icon-button";
import "./shared/rs-info-icon";
import "./shared/rs-list-row";

type SensorKind =
  "temp" | "humidity" | "occupancy" | "window" | "co2" | "voc" | "ventilation" | "ancillary";
type SingleKind = "temp" | "humidity" | "co2" | "voc" | "ventilation";

const OCCUPANCY_CLASSES = ["occupancy", "motion", "presence"];
const WINDOW_CLASSES = ["window", "door", "opening"];
// Ancillary sources: anything that meters or flags a resistive load
const ANCILLARY_DOMAINS = ["sensor", "binary_sensor", "switch", "input_boolean", "water_heater"];
const AUX_KINDS: AncillarySourceKind[] = ["", "power", "binary", "energy"];
// VOC sensors report an index, ppb or µg/m³; ESPHome's SGP4x index comes as aqi or without a class
const VOC_CLASSES = ["volatile_organic_compounds", "volatile_organic_compounds_parts", "aqi"];
const VENTILATION_DOMAINS = ["fan", "switch", "input_boolean"];
const SINGLE_KEYS: Record<SingleKind, string> = {
  temp: "temperature_sensor",
  humidity: "humidity_sensor",
  co2: "co2_sensor",
  voc: "voc_sensor",
  ventilation: "ventilation_entity",
};

interface GroupMeta {
  primary?: string;
  backups?: string;
  list?: string;
  numeric: boolean;
  unit: string;
  min: number;
  max: number;
  step: number;
}

/** Every group keeps its own ranked sources, calibration and switches. */
const GROUP_META: Partial<Record<SensorKind, GroupMeta>> = {
  humidity: {
    primary: "humidity_sensor",
    backups: "backup_humidity_sensors",
    numeric: true,
    unit: "%",
    min: -20,
    max: 20,
    step: 0.5,
  },
  co2: {
    primary: "co2_sensor",
    backups: "backup_co2_sensors",
    numeric: true,
    unit: "ppm",
    min: -500,
    max: 500,
    step: 10,
  },
  voc: {
    primary: "voc_sensor",
    backups: "backup_voc_sensors",
    numeric: true,
    unit: "",
    min: -1000,
    max: 1000,
    step: 1,
  },
  ancillary: {
    list: "ancillary_sources",
    numeric: true,
    unit: "",
    min: -1000,
    max: 1000,
    step: 1,
  },
  occupancy: { list: "occupancy_sensors", numeric: false, unit: "", min: 0, max: 0, step: 1 },
  window: { list: "window_sensors", numeric: false, unit: "", min: 0, max: 0, step: 1 },
  ventilation: {
    primary: "ventilation_entity",
    backups: "backup_ventilation_sensors",
    numeric: false,
    unit: "",
    min: 0,
    max: 0,
    step: 1,
  },
};

@customElement("rs-sensor-section")
export class RsSensorSection extends LitElement {
  @property({ attribute: false }) public hass!: HomeAssistant;
  @property({ attribute: false }) public area!: HassArea;
  @property({ type: String }) public temperatureSensor = "";
  @property({ type: String }) public humiditySensor = "";
  /** Backup temperature sensors, ordered: the first that reported within the staleness window wins. */
  @property({ attribute: false }) public backupTemperatureSensors: string[] = [];
  /** Manual calibration in °C added to a source's reading before ThermalAccountant uses it. */
  @property({ attribute: false }) public sensorCalibration: Record<string, number> = {};
  /** "Calibrate from": reference entity per source. The seed aligned to it live, the learned EMA measures against it. */
  @property({ attribute: false }) public sensorCalibrateFrom: Record<string, string> = {};
  /** Learned corrections switch: measure quiet instruments against the truth and correct automatically. */
  @property({ type: Boolean }) public sensorAutoCalibrate = true;
  /** Room override for frozen-source suspension; null = follow the global setting. */
  @property({ attribute: false }) public sensorFrozenCheck: boolean | null = null;
  @property({ attribute: false }) public backupHumiditySensors: string[] = [];
  @property({ attribute: false }) public backupCo2Sensors: string[] = [];
  @property({ attribute: false }) public backupVocSensors: string[] = [];
  @property({ attribute: false }) public backupVentilationSensors: string[] = [];
  /** Per-group calibration, references and switches. */
  @property({ attribute: false }) public sensorGroups: Record<string, SensorGroupConfig> = {};
  /** Global defaults: a room with no explicit group switch inherits these. */
  @property({ type: Boolean }) public sensorFrozenCheckEnabled = false;
  @property({ type: Boolean }) public sensorAutoCalibrateEnabled = true;
  @property({ attribute: false }) public occupancySensors: Set<string> = new Set();
  @property({ type: Boolean }) public occupancyEcoEnabled = false;
  @property({ type: Number }) public occupancyEcoDelay = DEFAULT_OCCUPANCY_ECO_DELAY;
  /** "Manual while occupied": sensors suspend control while the room is used (#590). */
  @property({ type: Boolean }) public occupancyManualEnabled = false;
  @property({ type: Number }) public occupancyManualResumeDelay =
    DEFAULT_OCCUPANCY_MANUAL_RESUME_DELAY;
  @property({ attribute: false }) public windowSensors: Set<string> = new Set();
  @property({ type: Number }) public windowOpenDelay = 0;
  @property({ type: Number }) public windowCloseDelay = 0;
  /** Ancillary heat sources (ovens, water heaters, dryers) feeding the model's beta_a channel. */
  @property({ attribute: false }) public ancillarySources: AncillarySource[] = [];
  @property({ type: String }) public co2Sensor = "";
  @property({ type: Number }) public co2Threshold = DEFAULT_CO2_THRESHOLD;
  @property({ type: String }) public vocSensor = "";
  @property({ attribute: false }) public vocThreshold: number | null = null;
  @property({ type: String }) public ventilationEntity = "";
  /** Live state of the room: air quality judgement and whether ThermalAccountant runs the ventilation. */
  @property({ attribute: false }) public live?: RoomLiveData;
  @property({ type: String }) public heatingSystemType = "";
  @property({ type: Boolean }) public editing = false;
  /** Outdoor area: only temperature and humidity, nothing that controls. */
  @property({ type: Boolean }) public outdoor = false;
  @property() public language = "en";

  /** Kind whose entity picker is open. */
  @state() private _pickerFor: SensorKind | null = null;
  /** Sources whose calibration control shows the "calibrate from" picker instead of the offset field. */
  @state() private _calFromOpen: Record<string, boolean> = {};
  private _focusKind: SensorKind | null = null;
  private _areaIds = new Set<string>();

  static styles = [
    tokens,
    inputStyles,
    formStyles,
    css`
      :host {
        display: block;
        --rs-form-inline: var(--rs-space-4);
        container-type: inline-size;
      }

      .temp-backup {
        display: flex;
        flex-direction: column;
        gap: var(--rs-space-3);
        margin-top: var(--rs-space-3);
      }

      .backup-heading {
        font-size: 0.85em;
        opacity: 0.8;
      }

      .cal-row {
        display: flex;
        align-items: center;
        gap: var(--rs-space-2);
        /* tucks the control under the row it belongs to */
        margin: calc(-1 * var(--rs-space-2)) var(--rs-space-2) var(--rs-space-1) var(--rs-space-4);
      }

      .cal-row rs-number-field,
      .cal-row ha-select {
        flex: 1;
        min-width: 0;
      }

      .cal-note {
        font-size: 0.8em;
        opacity: 0.7;
        white-space: nowrap;
      }

      .backup-order {
        opacity: 0.6;
        font-size: 0.8em;
        min-width: 2ch;
      }

      .backup-name {
        flex: 1;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .src-table {
        display: flex;
        flex-direction: column;
        gap: var(--rs-space-2);
        margin-top: var(--rs-space-2);
      }

      .src-row {
        display: flex;
        align-items: baseline;
        gap: var(--rs-space-2);
        opacity: 0.75;
      }

      .src-row.src-active {
        opacity: 1;
        font-weight: 500;
      }

      .src-val {
        font-variant-numeric: tabular-nums;
      }

      .src-off,
      .src-age {
        font-size: 0.8em;
        opacity: 0.85;
      }

      .group-title ha-icon {
        --mdc-icon-size: 18px;
        margin-inline-end: var(--rs-space-1);
      }

      .rows {
        display: flex;
        flex-direction: column;
      }

      .picker {
        display: flex;
        align-items: center;
        gap: var(--rs-space-2);
      }

      .picker ha-entity-picker {
        flex: 1;
        min-width: 0;
      }

      .pair {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: var(--rs-space-3);
      }

      @container (max-width: 520px) {
        .pair {
          grid-template-columns: 1fr;
        }
      }
    `,
  ];

  render() {
    if (!this.editing) {
      return this._renderViewMode();
    }
    return this._renderEditMode();
  }

  // ─── View mode ───

  private _renderViewMode() {
    const l = this.hass.language;
    const delays = [
      this.windowOpenDelay
        ? `${localize("devices.window_open_delay", l)}: ${this.windowOpenDelay} s`
        : "",
      this.windowCloseDelay
        ? `${localize("devices.window_close_delay", l)}: ${this.windowCloseDelay} s`
        : "",
    ].filter(Boolean);
    const occupancyNote =
      this.occupancySensors.size === 0
        ? ""
        : this.occupancyManualEnabled
          ? localize("devices.occupancy_manual_view", l, {
              time: formatMinutes(this.occupancyManualResumeDelay, l),
            })
          : this.occupancyEcoEnabled
            ? localize("devices.occupancy_eco_view", l, {
                time: formatMinutes(this.occupancyEcoDelay, l),
              })
            : "";

    return html`
      ${
        this.temperatureSensor
          ? this._row(
              this.temperatureSensor,
              "mdi:thermometer",
              this.temperatureSensor.startsWith("climate.")
                ? `${localize("detail.sensors.temperature", l)} · ${localize("sensors.device_sensor", l)}`
                : localize("detail.sensors.temperature", l),
              this._tempValue(this.temperatureSensor),
            )
          : html`<rs-list-row
              clickable
              chevron
              icon="mdi:thermometer-off"
              .heading=${localize("detail.sensors.temperature", l)}
              .secondary=${localize(
                this.outdoor ? "sensors.outdoor_no_temperature" : "detail.sensors.no_temperature",
                l,
              )}
              @row-click=${this._fireEdit}
            ></rs-list-row>`
      }
      ${
        this.humiditySensor
          ? this._row(
              this.humiditySensor,
              "mdi:water-percent",
              localize("detail.sensors.humidity", l),
              this._humidityValue(this.humiditySensor),
            )
          : nothing
      }
      ${this.outdoor ? nothing : this._renderControlRows(delays, occupancyNote)}
      ${this.outdoor ? nothing : this._renderAirRows()}
      <rs-list-row
        clickable
        plain-icon
        variant="primary"
        icon="mdi:plus"
        .heading=${localize("detail.sensors.add", l)}
        @row-click=${this._fireEdit}
      ></rs-list-row>
    `;
  }

  /** Window and occupancy rows; they only matter where ThermalAccountant controls. */
  private _renderControlRows(delays: string[], occupancyNote: string) {
    const l = this.hass.language;
    return html`
      ${[...this.windowSensors].map((id) => {
        const open = this.hass.states[id]?.state === "on";
        return this._row(
          id,
          open ? "mdi:window-open-variant" : "mdi:window-closed-variant",
          [localize("detail.sensors.window", l), ...delays].join(" · "),
          this._binaryValue(id, "detail.sensors.open", "detail.sensors.closed"),
          open ? "var(--rs-warn)" : "",
        );
      })}
      ${[...this.occupancySensors].map((id) => {
        const on = this.hass.states[id]?.state === "on";
        return this._row(
          id,
          "mdi:motion-sensor",
          [localize("detail.sensors.occupancy", l), occupancyNote].filter(Boolean).join(" · "),
          this._binaryValue(id, "detail.sensors.occupied", "detail.sensors.free"),
          on ? "var(--rs-ok)" : "",
        );
      })}
      ${this.ancillarySources.map((s) =>
        this._row(
          s.entity_id,
          "mdi:heat-wave",
          [localize("detail.sensors.ancillary", l), this._ancillaryKindNote(s, l)]
            .filter(Boolean)
            .join(" · "),
          this._auxValue(s),
          this._auxActive(s) ? "var(--rs-warn)" : "",
        ),
      )}
    `;
  }

  /** Kind + declared watts summary for a source line. */
  private _ancillaryKindNote(s: AncillarySource, l: string): string {
    const kind = s.kind || localize("sensors.ancillary_kind_auto", l);
    return s.nominal_w ? `${kind} · ${Math.round(s.nominal_w)} W` : kind;
  }

  private _auxActive(s: AncillarySource): boolean {
    const state = this.hass.states[s.entity_id]?.state;
    if (state == null || state === "unavailable" || state === "unknown") return false;
    if (s.kind === "power" || s.kind === "energy") return this._auxDuty(s) > 0.03;
    return ["on", "heating", "active", "running", "boosting", "drying"].includes(String(state));
  }

  /** Live watts reading of a power source; duty of an energy counter is not recomputable here. */
  private _auxDuty(s: AncillarySource): number {
    const raw = Number(this.hass.states[s.entity_id]?.state);
    if (!Number.isFinite(raw) || !s.nominal_w) return 0;
    const unit = String(
      this.hass.states[s.entity_id]?.attributes?.unit_of_measurement ?? "W",
    ).toLowerCase();
    const watts = unit === "kw" ? raw * 1000 : unit === "mw" ? raw * 1e6 : raw;
    return Math.min(1, watts / s.nominal_w);
  }

  private _auxValue(s: AncillarySource): string {
    if (s.kind === "energy") return "";
    const state = this.hass.states[s.entity_id]?.state;
    if (state == null || state === "unavailable" || state === "unknown") return "";
    if (s.kind === "power") return `${this._numberValue(s.entity_id)}`;
    return this._binaryValue(s.entity_id, "sensors.ancillary_running", "sensors.ancillary_idle");
  }

  /** Per-source kind and watts editors below the assigned rows. */
  private _renderAuxSettings(l: string) {
    const select = (s: AncillarySource) => html`
      <div class="cal-row">
        <label class="backup-heading">${this._entityName(s.entity_id)}</label>
        <select
          aria-label=${localize("sensors.ancillary_kind", l)}
          @change=${(e: Event) =>
            this._updateAux(s.entity_id, { kind: getSelectValue(e) as AncillarySourceKind })}
        >
          ${AUX_KINDS.map(
            (k) =>
              html`<option value=${k} ?selected=${s.kind === k}>
                ${k === "" ? localize("sensors.ancillary_kind_auto", l) : localize(`sensors.ancillary_kind_${k}`, l)}
              </option>`,
          )}
        </select>
        <rs-number-field
          .label=${localize("sensors.ancillary_nominal", l)}
          suffix="W"
          .min=${0}
          .max=${20000}
          .step=${100}
          .value=${s.nominal_w}
          @value-changed=${(e: CustomEvent<{ value: number }>) =>
            this._updateAux(s.entity_id, { nominal_w: e.detail.value })}
        ></rs-number-field>
      </div>
    `;
    return html`${this.ancillarySources.map(select)}`;
  }

  /** CO2, VOC and the ventilation entity (#267). */
  private _renderAirRows() {
    const l = this.hass.language;
    const reason = this.live?.air_quality_bad ? this.live.air_quality_reason : null;
    const vocNote = this.vocThreshold == null ? localize("sensors.voc_not_judged", l) : "";
    return html`
      ${
        this.co2Sensor
          ? this._row(
              this.co2Sensor,
              "mdi:molecule-co2",
              [
                localize("detail.sensors.co2", l),
                reason === "co2" ? localize("sensors.air_bad", l) : "",
              ]
                .filter(Boolean)
                .join(" · "),
              this._numberValue(this.co2Sensor),
              reason === "co2" ? "var(--rs-warn)" : "",
            )
          : nothing
      }
      ${
        this.vocSensor
          ? this._row(
              this.vocSensor,
              "mdi:air-filter",
              [
                localize("detail.sensors.voc", l),
                reason === "voc" ? localize("sensors.air_bad", l) : vocNote,
              ]
                .filter(Boolean)
                .join(" · "),
              this._numberValue(this.vocSensor),
              reason === "voc" ? "var(--rs-warn)" : "",
            )
          : nothing
      }
      ${
        this.ventilationEntity && (this.co2Sensor || this.vocSensor)
          ? this._row(
              this.ventilationEntity,
              "mdi:fan",
              [
                localize("detail.sensors.ventilation", l),
                this.live?.ventilation_active ? localize("sensors.ventilation_running", l) : "",
              ]
                .filter(Boolean)
                .join(" · "),
              this._onOffValue(this.ventilationEntity),
              this.live?.ventilation_active ? "var(--rs-ok)" : "",
            )
          : nothing
      }
    `;
  }

  private _row(entityId: string, icon: string, secondary: string, value: string, color = "") {
    const name =
      (this.hass.states[entityId]?.attributes?.friendly_name as string | undefined) || entityId;
    return html`<rs-list-row
      clickable
      chevron
      .icon=${icon}
      .iconColor=${color}
      icon-label=${localize("detail.more_info", this.hass.language)}
      .heading=${name}
      .secondary=${secondary}
      .value=${value}
      @row-click=${this._fireEdit}
      @icon-click=${() => openEntityInfo(this, entityId)}
    ></rs-list-row>`;
  }

  /** Reading of a temperature sensor or climate entity, already in Home Assistant's unit. */
  private _tempValue(entityId: string): string {
    const st = this.hass.states[entityId];
    const raw = entityId.startsWith("climate.") ? st?.attributes?.current_temperature : st?.state;
    const num = Number(raw);
    if (raw == null || raw === "" || !Number.isFinite(num)) {
      return st ? localize("detail.devices.unavailable", this.hass.language) : "";
    }
    return `${formatNumber(num, this.hass, 1)}\u00a0${tempUnit(this.hass)}`;
  }

  private _humidityValue(entityId: string): string {
    const st = this.hass.states[entityId];
    const num = Number(st?.state);
    if (st?.state != null && st.state !== "" && Number.isFinite(num))
      return formatPercent(num, this.hass);
    return st ? localize("detail.devices.unavailable", this.hass.language) : "";
  }

  /** A CO2/VOC reading with the sensor's own unit. */
  private _numberValue(entityId: string): string {
    const st = this.hass.states[entityId];
    const num = Number(st?.state);
    if (st?.state == null || st.state === "" || !Number.isFinite(num)) {
      return st ? localize("detail.devices.unavailable", this.hass.language) : "";
    }
    const unit = st.attributes?.unit_of_measurement as string | undefined;
    return [formatNumber(num, this.hass, 0, Math.abs(num) < 10 ? 2 : 0), unit]
      .filter(Boolean)
      .join("\u00a0");
  }

  private _onOffValue(entityId: string): string {
    const state = this.hass.states[entityId]?.state;
    if (state === "on") return localize("detail.on", this.hass.language);
    if (state === "off") return localize("detail.off", this.hass.language);
    return localize("detail.devices.unavailable", this.hass.language);
  }

  private _binaryValue(
    entityId: string,
    onKey: "detail.sensors.open" | "detail.sensors.occupied" | "sensors.ancillary_running",
    offKey: "detail.sensors.closed" | "detail.sensors.free" | "sensors.ancillary_idle",
  ): string {
    const state = this.hass.states[entityId]?.state;
    if (state === "on") return localize(onKey, this.hass.language);
    if (state === "off") return localize(offKey, this.hass.language);
    return localize("detail.devices.unavailable", this.hass.language);
  }

  private _fireEdit(e: Event) {
    e.stopPropagation();
    this.dispatchEvent(new CustomEvent("edit-click", { bubbles: true, composed: true }));
  }

  // ─── Edit mode ───

  /** The pressed row or button is gone after an add or remove: keep the focus in its section. */
  protected updated(changed: PropertyValues): void {
    if (changed.has("_pickerFor") && changed.get("_pickerFor") !== undefined) {
      this._focusPicker(changed.get("_pickerFor") as SensorKind | null);
    }
    if (!this._focusKind || !this.editing) return;
    const lists = [
      "temperatureSensor",
      "humiditySensor",
      "occupancySensors",
      "windowSensors",
      "co2Sensor",
      "vocSensor",
      "ventilationEntity",
    ];
    if (!lists.some((p) => changed.has(p))) return;
    const section = this.renderRoot.querySelector(`section[data-kind="${this._focusKind}"]`);
    this._focusKind = null;
    const target = section?.querySelector<HTMLElement & { updateComplete?: Promise<unknown> }>(
      "rs-list-row[clickable], rs-icon-button",
    );
    void target?.updateComplete?.then(() => target.focus());
  }

  /** Entities a kind accepts: the area candidates and the picker use the same rule. */
  private _accepts(kind: SensorKind, entityId: string): boolean {
    const attrs = this.hass.states[entityId]?.attributes ?? {};
    const domain = entityId.split(".")[0];
    const dc = attrs.device_class as string | undefined;
    switch (kind) {
      case "temp":
        return (
          (domain === "sensor" && dc === "temperature") ||
          (domain === "climate" && attrs.current_temperature != null) ||
          (domain === "input_number" && attrs.unit_of_measurement !== "%")
        );
      case "humidity":
        return (
          (domain === "sensor" && dc === "humidity") ||
          (domain === "input_number" && attrs.unit_of_measurement === "%")
        );
      case "occupancy":
        return (
          (domain === "binary_sensor" && OCCUPANCY_CLASSES.includes(dc ?? "")) ||
          domain === "input_boolean"
        );
      case "window":
        return domain === "binary_sensor" && WINDOW_CLASSES.includes(dc ?? "");
      case "co2":
        return domain === "sensor" && dc === "carbon_dioxide";
      case "voc":
        return (
          domain === "sensor" && (VOC_CLASSES.includes(dc ?? "") || (!dc && /voc/i.test(entityId)))
        );
      case "ventilation":
        return VENTILATION_DOMAINS.includes(domain);
      case "ancillary":
        return ANCILLARY_DOMAINS.includes(domain);
    }
  }

  private _single(kind: SingleKind): string {
    return {
      temp: this.temperatureSensor,
      humidity: this.humiditySensor,
      co2: this.co2Sensor,
      voc: this.vocSensor,
      ventilation: this.ventilationEntity,
    }[kind];
  }

  private _assigned(kind: SensorKind): string[] {
    if (kind === "occupancy" || kind === "window") {
      return [...(kind === "occupancy" ? this.occupancySensors : this.windowSensors)];
    }
    if (kind === "ancillary") return this.ancillarySources.map((s) => s.entity_id);
    if (kind === "temp") return this._tempRanked();
    const meta = GROUP_META[kind];
    if (meta?.list) return this._assignedList(kind);
    return [this._groupPrimary(kind), ...this._groupBackups(kind)].filter(Boolean);
  }

  private _assignedList(kind: SensorKind): string[] {
    if (kind === "ancillary") return this.ancillarySources.map((s) => s.entity_id);
    return [...(kind === "occupancy" ? this.occupancySensors : this.windowSensors)];
  }

  private _groupPrimary(kind: SensorKind): string {
    return this._single(kind as SingleKind);
  }

  private _groupBackups(kind: SensorKind): string[] {
    switch (kind) {
      case "humidity":
        return this.backupHumiditySensors ?? [];
      case "co2":
        return this.backupCo2Sensors ?? [];
      case "voc":
        return this.backupVocSensors ?? [];
      case "ventilation":
        return this.backupVentilationSensors ?? [];
      default:
        return [];
    }
  }

  /** Commit a re-ranked group back to its own config keys, never across types. */
  private _commitGroupRanked(kind: SensorKind, ranked: string[]) {
    const meta = kind === "temp" ? undefined : GROUP_META[kind];
    if (meta?.list) {
      if (kind === "ancillary") {
        const byId = new Map(this.ancillarySources.map((s) => [s.entity_id, s]));
        this._commitAux(
          ranked.map((id) => byId.get(id) ?? { entity_id: id, kind: "", nominal_w: 0, label: "" }),
        );
      } else {
        this._fireSensorChanged(meta.list, [...ranked]);
      }
      return;
    }
    if (meta?.primary && meta?.backups) {
      this._fireSensorChanged(meta.primary, ranked[0] ?? "");
      this._fireSensorChanged(meta.backups, ranked.slice(1));
    }
  }

  private _moveGroup(kind: SensorKind, index: number, delta: number) {
    const ranked = [...this._assigned(kind)];
    const j = index + delta;
    if (j < 0 || j >= ranked.length) return;
    [ranked[index], ranked[j]] = [ranked[j], ranked[index]];
    if (kind === "temp") this._commitRanked(ranked);
    else this._commitGroupRanked(kind, ranked);
  }

  private _removeGroup(kind: SensorKind, index: number) {
    const ranked = [...this._assigned(kind)];
    ranked.splice(index, 1);
    if (kind === "temp") this._commitRanked(ranked);
    else this._commitGroupRanked(kind, ranked);
  }

  private _groupDetail(kind: SensorKind, entityId: string): SensorGroupDetail | undefined {
    return this.live?.sensor_groups?.[kind]?.details?.find((d) => d.entity === entityId);
  }

  private _groupSwitch(kind: SensorKind, which: "auto_calibrate" | "frozen_check"): boolean {
    const configured = this.sensorGroups[kind]?.[which];
    if (typeof configured === "boolean") return configured;
    if (which === "frozen_check" && typeof this.sensorFrozenCheck === "boolean")
      return this.sensorFrozenCheck;
    if (which === "auto_calibrate" && typeof this.sensorAutoCalibrate === "boolean")
      return this.sensorAutoCalibrate;
    return which === "frozen_check"
      ? this.sensorFrozenCheckEnabled
      : this.sensorAutoCalibrateEnabled;
  }

  private _setGroupSwitch(
    kind: SensorKind,
    which: "auto_calibrate" | "frozen_check",
    value: boolean,
  ) {
    this._setGroupConfig(kind, { [which]: value } as Partial<SensorGroupConfig>);
  }

  private _setGroupConfig(kind: SensorKind, patch: Partial<SensorGroupConfig>) {
    const next: Record<string, SensorGroupConfig> = {
      ...this.sensorGroups,
      [kind]: { ...(this.sensorGroups[kind] ?? {}), ...patch },
    };
    this.dispatchEvent(
      new CustomEvent("sensor-changed", {
        detail: { key: "sensor_groups", value: next },
        bubbles: true,
        composed: true,
      }),
    );
  }

  /** The ranked temperature list: #1 controls, the rest are its backups in trust order. */
  private _tempRanked(): string[] {
    return [this.temperatureSensor, ...(this.backupTemperatureSensors ?? [])].filter(Boolean);
  }

  private _renderEditMode() {
    const areaIds = getEntitiesForArea(this.area.area_id, this.hass?.entities, this.hass?.devices)
      .map((e) => e.entity_id)
      .filter((id) => !id.substring(id.indexOf(".") + 1).startsWith("thermalaccountant_"));
    this._areaIds = new Set(areaIds);
    // Candidates: input_number helpers only through the picker. Climate units measure the air
    // at their own spot, converted by the learned head offset: full-ranked candidates.
    const inArea = (kind: SensorKind) =>
      this.hass?.states
        ? areaIds.filter(
            (id) =>
              !id.startsWith("input_number.") &&
              (kind !== "ventilation" || id.startsWith("fan.")) &&
              this._accepts(kind, id),
          )
        : [];
    const l = this.hass.language;

    return html`
      ${this._renderKind("temp", inArea("temp"), this._renderTempTail(l), this._renderTempNote(l))}
      ${this._renderKind("humidity", inArea("humidity"), nothing)}
      ${
        this.outdoor
          ? nothing
          : html`${this._renderKind("window", inArea("window"), this._renderWindowSettings(l))}
            ${this._renderKind("occupancy", inArea("occupancy"), this._renderOccupancySettings(l))}
            ${this._renderKind("co2", inArea("co2"), this._renderCo2Settings(l))}
            ${this._renderKind("voc", inArea("voc"), this._renderVocSettings(l))}
            ${
              this.outdoor
                ? nothing
                : this._renderKind(
                    "ancillary",
                    inArea("ancillary"),
                    this.ancillarySources.length ? this._renderAuxSettings(l) : nothing,
                    html`<p class="note">${localize("sensors.ancillary_note", l)}</p>`,
                  )
            }
            ${
              this.co2Sensor || this.vocSensor || this.ventilationEntity
                ? this._renderKind(
                    "ventilation",
                    inArea("ventilation"),
                    nothing,
                    html`<p class="note">${localize("sensors.ventilation_note", l)}</p>`,
                  )
                : nothing
            }`
      }
    `;
  }

  /** Opened: focus the picker; closed with its button: back to the row that opened it. */
  private _focusPicker(previous: SensorKind | null) {
    type Focusable = HTMLElement & { updateComplete?: Promise<unknown>; open?: () => void };
    const kind = this._pickerFor ?? previous;
    if (!kind || this._focusKind) return;
    const section = this.renderRoot.querySelector(`section[data-kind="${kind}"]`);
    const target = section?.querySelector<Focusable>(
      this._pickerFor ? "ha-entity-picker" : "rs-list-row[variant=primary]",
    );
    // HA's picker opens its search list itself; older releases only take the focus
    void target?.updateComplete?.then(() =>
      typeof target.open === "function" ? target.open() : target.focus(),
    );
  }

  private _kindMeta(kind: SensorKind) {
    switch (kind) {
      case "temp":
        return {
          icon: "mdi:thermometer",
          title: "detail.sensors.temperature",
          info: "sensors.temp_info",
        } as const;
      case "humidity":
        return {
          icon: "mdi:water-percent",
          title: "detail.sensors.humidity",
          info: "sensors.humidity_info",
        } as const;
      case "window":
        return {
          icon: "mdi:window-open-variant",
          title: "detail.sensors.window",
          info: "sensors.window_info",
        } as const;
      case "occupancy":
        return {
          icon: "mdi:motion-sensor",
          title: "detail.sensors.occupancy",
          info: "sensors.occupancy_info",
        } as const;
      case "co2":
        return {
          icon: "mdi:molecule-co2",
          title: "detail.sensors.co2",
          info: "sensors.co2_info",
        } as const;
      case "voc":
        return {
          icon: "mdi:air-filter",
          title: "detail.sensors.voc",
          info: "sensors.voc_info",
        } as const;
      case "ventilation":
        return {
          icon: "mdi:fan",
          title: "detail.sensors.ventilation",
          info: "sensors.ventilation_info",
        } as const;
      case "ancillary":
        return {
          icon: "mdi:heat-wave",
          title: "detail.sensors.ancillary",
          info: "sensors.ancillary_info",
        } as const;
    }
  }

  private _renderKind(
    kind: SensorKind,
    areaCandidates: string[],
    settings: unknown,
    note: unknown = nothing,
  ) {
    const l = this.hass.language;
    const meta = this._kindMeta(kind);
    const assigned = this._assigned(kind);
    const single = kind !== "occupancy" && kind !== "window";
    const suggestions = areaCandidates.filter((id) => !assigned.includes(id));
    return html`<section class="group" data-kind=${kind}>
      <h4 class="group-title">
        <ha-icon .icon=${meta.icon} aria-hidden="true"></ha-icon>
        ${localize(meta.title, l)}
        <rs-info-icon .text=${localize(meta.info, l)}></rs-info-icon>
      </h4>
      ${note}
      <div class="rows">
        ${assigned.map((id, i) =>
          kind === "temp"
            ? [this._renderTempRow(id, i, assigned.length, l), this._renderCalibration(id, l)]
            : [
                this._renderAssigned(kind, id, i, assigned.length, l, this._areaIds.has(id)),
                GROUP_META[kind]?.numeric ? this._renderGroupCalibration(kind, id, l) : nothing,
              ],
        )}
        ${
          !assigned.length && kind !== "temp"
            ? html`<p class="note">
                ${localize(kind === "ventilation" ? "sensors.no_ventilation" : "sensors.none_assigned", l)}
              </p>`
            : nothing
        }
        ${suggestions.map(
          (id) =>
            html`<rs-list-row
              clickable
              plain-icon
              icon="mdi:plus"
              .heading=${this._entityName(id)}
              .secondary=${
                kind === "temp"
                  ? localize("sensors.add_backup", l)
                  : localize(
                      single && assigned.length
                        ? "sensors.add_backup"
                        : "detail.devices.add_suggestion",
                      l,
                    )
              }
              .value=${this._kindValue(kind, id)}
              @row-click=${() => this._add(kind, id)}
            ></rs-list-row>`,
        )}
        ${this._renderPicker(kind)}
      </div>
      ${settings}${kind === "temp" ? nothing : this._renderGroupTail(kind, l)}
    </section>`;
  }

  private _renderAssigned(
    kind: SensorKind,
    entityId: string,
    index: number,
    total: number,
    l: string,
    inArea: boolean,
  ) {
    const name = this._entityName(entityId);
    const on = this.hass.states[entityId]?.state === "on";
    const detail = this._groupDetail(kind, entityId);
    const suspended = this.live?.sensor_groups?.[kind]?.suspended?.[entityId] ?? detail?.suspended;
    const color = suspended
      ? "var(--rs-warn)"
      : kind === "window" && on
        ? "var(--rs-warn)"
        : kind === "occupancy" && on
          ? "var(--rs-ok)"
          : "";
    const icon =
      kind === "window"
        ? on
          ? "mdi:window-open-variant"
          : "mdi:window-closed-variant"
        : this._kindMeta(kind).icon;
    return html`<rs-list-row
      single-line
      .icon=${icon}
      .iconColor=${color}
      icon-label=${localize("detail.more_info", l)}
      .heading=${name}
      .secondary=${[
        `#${index + 1}`,
        entityId,
        suspended
          ? localize("sensors.suspended_reason", l, {
              reason: this.live?.sensor_groups?.[kind]?.suspended?.[entityId] ?? "",
            })
          : "",
        inArea ? "" : localize("devices.other_area", l),
      ]
        .filter(Boolean)
        .join(" · ")}
      .value=${this._kindValue(kind, entityId)}
      @icon-click=${() => openEntityInfo(this, entityId)}
    >
      <rs-icon-button
        slot="end"
        size="sm"
        icon="mdi:arrow-up"
        .label=${localize("common.move_up_named", l, { name })}
        ?disabled=${index === 0}
        @click=${() => this._moveGroup(kind, index, -1)}
      ></rs-icon-button>
      <rs-icon-button
        slot="end"
        size="sm"
        icon="mdi:arrow-down"
        .label=${localize("common.move_down_named", l, { name })}
        ?disabled=${index === total - 1}
        @click=${() => this._moveGroup(kind, index, 1)}
      ></rs-icon-button>
      <rs-icon-button
        slot="end"
        size="sm"
        icon="mdi:close"
        .label=${localize("common.remove_named", l, { name })}
        @click=${() => this._removeGroup(kind, index)}
      ></rs-icon-button>
    </rs-list-row>`;
  }

  /** Per-source calibration in that group's own unit; references stay in the group. */
  private _renderGroupCalibration(kind: SensorKind, entityId: string, l: string) {
    const meta = GROUP_META[kind];
    if (!meta?.numeric) return nothing;
    const cfg = this.sensorGroups[kind] ?? {};
    const detail = this._groupDetail(kind, entityId);
    const manual = cfg.calibration?.[entityId];
    const learned = detail?.learned || detail?.learned_raw || 0;
    const value =
      manual != null ? manual : Math.abs(learned) >= 0.05 ? Number(learned.toFixed(1)) : null;
    const ref = cfg.calibrate_from?.[entityId] ?? "";
    const key = `${kind}:${entityId}`;
    const fromOpen = this._calFromOpen[key] ?? ref !== "";
    if (fromOpen) {
      const ids = this._assigned(kind).filter((id) => id !== entityId);
      if (ref && !ids.includes(ref)) ids.push(ref);
      return html`<div class="cal-row">
        <ha-select
          .label=${localize("sensors.calibrate_from", l)}
          .options=${[
            { value: "", label: localize("sensors.calibrate_from_clear", l) },
            ...ids.map((id) => ({ value: id, label: this._entityName(id) })),
          ]}
          .value=${ref}
          naturalMenuWidth
          @selected=${(e: Event) => this._pickGroupCalibrateFrom(kind, entityId, getSelectValue(e))}
          @closed=${(e: Event) => e.stopPropagation()}
        ></ha-select>
        <rs-icon-button
          size="sm"
          icon="mdi:plus-minus"
          .label=${localize("sensors.calibration", l)}
          @click=${() => {
            this._calFromOpen = { ...this._calFromOpen, [key]: false };
          }}
        ></rs-icon-button>
      </div>`;
    }
    return html`<div class="cal-row">
      <rs-number-field
        .label=${localize("sensors.calibration", l)}
        .info=${localize("sensors.calibration_info", l)}
        .hint=${localize("sensors.calibration_hint", l)}
        suffix=${meta.unit}
        allow-empty
        .min=${meta.min}
        .max=${meta.max}
        .step=${meta.step}
        .value=${value}
        @value-changed=${(e: CustomEvent<{ value: number | null }>) =>
          this._setGroupCalibration(kind, entityId, e.detail.value)}
      ></rs-number-field>
      <rs-icon-button
        size="sm"
        icon="mdi:target-variant"
        .label=${localize("sensors.calibrate_from", l)}
        ?disabled=${this._assigned(kind).length < 2}
        @click=${() => {
          this._calFromOpen = { ...this._calFromOpen, [key]: true };
        }}
      ></rs-icon-button>
    </div>`;
  }

  private _setGroupCalibration(kind: SensorKind, entityId: string, value: number | null) {
    const cfg = this.sensorGroups[kind] ?? {};
    const next = { ...(cfg.calibration ?? {}) };
    if (value == null || value === 0) delete next[entityId];
    else next[entityId] = value;
    this._setGroupConfig(kind, { calibration: next });
    if ((value == null || value === 0) && this._groupDetail(kind, entityId)?.learned_n)
      void this._resetLearned(entityId);
  }

  private _pickGroupCalibrateFrom(kind: SensorKind, entityId: string, refId: string) {
    const cfg = this.sensorGroups[kind] ?? {};
    const next = { ...(cfg.calibrate_from ?? {}) };
    if (!refId || refId === entityId) delete next[entityId];
    else next[entityId] = refId;
    this._calFromOpen = { ...this._calFromOpen, [`${kind}:${entityId}`]: false };
    this._setGroupConfig(kind, { calibrate_from: next });
  }

  /** Per-group automatic-calibration and stuck-sensor switches. */
  private _renderGroupTail(kind: SensorKind, l: string) {
    const numeric = kind === "temp" || GROUP_META[kind]?.numeric;
    return html`<div class="temp-backup">
      ${
        numeric
          ? html`<rs-list-row
              switch
              wrap
              .heading=${localize("sensors.auto_calibrate", l)}
              .secondary=${localize("sensors.auto_calibrate_info", l)}
              .checked=${this._groupSwitch(kind, "auto_calibrate")}
              @toggle-changed=${(e: CustomEvent<boolean>) =>
                this._setGroupSwitch(kind, "auto_calibrate", e.detail)}
            ></rs-list-row>`
          : nothing
      }
      <rs-list-row
        switch
        wrap
        .heading=${localize("sensors.frozen_check", l)}
        .secondary=${localize("sensors.frozen_check_info", l)}
        .checked=${this._groupSwitch(kind, "frozen_check")}
        @toggle-changed=${(e: CustomEvent<boolean>) =>
          this._setGroupSwitch(kind, "frozen_check", e.detail)}
      ></rs-list-row>
    </div>`;
  }

  /** Assigned temperature source: rank in the trust order plus the arrows that re-rank the whole list. */
  private _renderTempRow(entityId: string, index: number, total: number, l: string) {
    const name = this._entityName(entityId);
    const suspended = this.live?.sensor_suspended?.[entityId];
    return html`<rs-list-row
      single-line
      .icon=${this._kindMeta("temp").icon}
      .iconColor=${suspended ? "var(--rs-warn)" : ""}
      icon-label=${localize("detail.more_info", l)}
      .heading=${name}
      .secondary=${[
        `#${index + 1}`,
        entityId,
        suspended
          ? localize("sensors.suspended_reason", l, { reason: suspended })
          : this._reportedAgo(entityId, l),
        entityId.startsWith("climate.") ? localize("sensors.device_sensor", l) : "",
        this._areaIds.has(entityId) ? "" : localize("devices.other_area", l),
      ]
        .filter(Boolean)
        .join(" · ")}
      .value=${this._tempValue(entityId)}
      @icon-click=${() => openEntityInfo(this, entityId)}
    >
      <rs-icon-button
        slot="end"
        size="sm"
        icon="mdi:arrow-up"
        .label=${localize("common.move_up_named", l, { name })}
        ?disabled=${index === 0}
        @click=${() => this._moveTemp(index, -1)}
      ></rs-icon-button>
      <rs-icon-button
        slot="end"
        size="sm"
        icon="mdi:arrow-down"
        .label=${localize("common.move_down_named", l, { name })}
        ?disabled=${index === total - 1}
        @click=${() => this._moveTemp(index, 1)}
      ></rs-icon-button>
      <rs-icon-button
        slot="end"
        size="sm"
        icon="mdi:close"
        .label=${localize("common.remove_named", l, { name })}
        @click=${() => {
          this._focusKind = "temp";
          this._removeTemp(index);
        }}
      ></rs-icon-button>
    </rs-list-row>`;
  }

  /** The source's calibration, right under its row: an offset field or the "calibrate from" picker. */
  private _renderCalibration(entityId: string, l: string) {
    const ref = this.sensorCalibrateFrom[entityId] ?? "";
    const fromOpen = this._calFromOpen[entityId] ?? ref !== "";
    const own = this._sourceDetail(entityId);
    if (fromOpen) {
      return html`<div class="cal-row">
        <ha-select
          .label=${localize("sensors.calibrate_from", l)}
          .options=${this._calibrateFromOptions(entityId, ref, l)}
          .value=${ref}
          naturalMenuWidth
          @selected=${(e: Event) => this._pickCalibrateFrom(entityId, getSelectValue(e))}
          @closed=${(e: Event) => e.stopPropagation()}
        ></ha-select>
        ${this._calNote(entityId, own, ref, l)}
        <rs-info-icon .text=${localize("sensors.calibrate_from_info", l)}></rs-info-icon>
        <rs-icon-button
          size="sm"
          icon="mdi:plus-minus"
          .label=${localize("sensors.calibration", l)}
          @click=${() => {
            this._calFromOpen = { ...this._calFromOpen, [entityId]: false };
          }}
        ></rs-icon-button>
      </div>`;
    }
    return html`<div class="cal-row">
      <rs-number-field
        .label=${localize("sensors.calibration", l)}
        .info=${localize("sensors.calibration_info", l)}
        .hint=${localize("sensors.calibration_hint", l)}
        suffix=${tempUnit(this.hass)}
        allow-empty
        .min=${-18}
        .max=${18}
        .step=${0.1}
        .value=${
          this.sensorCalibration[entityId] != null
            ? toDisplayDelta(this.sensorCalibration[entityId], this.hass)
            : Math.abs(this._learnedInForce(entityId)) >= 0.05
              ? Number(toDisplayDelta(this._learnedInForce(entityId), this.hass).toFixed(1))
              : null
        }
        @value-changed=${(e: CustomEvent<{ value: number | null }>) =>
          this._setCalibration(
            entityId,
            e.detail.value == null ? null : toCelsiusDelta(e.detail.value, this.hass),
          )}
      ></rs-number-field>
      <rs-icon-button
        size="sm"
        icon="mdi:target-variant"
        .label=${localize("sensors.calibrate_from", l)}
        ?disabled=${this._tempRanked().length < 2}
        @click=${() => {
          this._calFromOpen = { ...this._calFromOpen, [entityId]: true };
        }}
      ></rs-icon-button>
    </div>`;
  }

  /** Pick one of the sources already in charge; stale ones stay visible but seed nothing. */
  private _calibrateFromOptions(entityId: string, currentRef: string, l: string) {
    const ids = this._tempRanked().filter((id) => id !== entityId);
    if (currentRef && !ids.includes(currentRef)) ids.push(currentRef);
    return [
      { value: "", label: localize("sensors.calibrate_from_clear", l) },
      ...ids.map((id) => {
        const d = this._sourceDetail(id);
        return this._isLive(d)
          ? { value: id, label: this._entityName(id) }
          : {
              value: id,
              label: `${this._entityName(id)} (${localize("sensors.calibrate_from_stale", l)})`,
              disabled: true,
            };
      }),
    ];
  }

  private _sourceDetail(entityId: string): TempSourceDetail | undefined {
    return (this.live?.temp_source_details ?? []).find((d) => d.entity === entityId);
  }

  /** "reported 4 min ago" on the resolver's own freshness clock, falling back to the state timestamp. */
  private _reportedAgo(entityId: string, l: string): string {
    const detail = this._sourceDetail(entityId);
    // Live details carry the resolver's clock, last_seen included; only a source
    // with no detail line yet is read straight from the state object here.
    const ageS =
      detail?.age_min != null
        ? detail.age_min * 60
        : entityReportAgeSeconds(this.hass.states[entityId]);
    if (ageS == null) return localize("sensors.no_report", l);
    const ageMin = ageS / 60;
    if (ageMin < 1) return localize("sensors.reported_now", l);
    return localize("sensors.reported_ago", l, { time: formatMinutes(ageMin, l) });
  }

  private _isLive(d?: TempSourceDetail): d is TempSourceDetail {
    return (
      d != null &&
      !d.suspended &&
      d.value != null &&
      d.age_min != null &&
      d.age_min <= CALIBRATE_FROM_MAX_AGE_MIN
    );
  }

  private _pickCalibrateFrom(entityId: string, refId: string) {
    if (!refId) {
      const cleared = { ...(this.sensorCalibrateFrom ?? {}) };
      delete cleared[entityId];
      this._calFromOpen = { ...this._calFromOpen, [entityId]: false };
      this.dispatchEvent(
        new CustomEvent("sensor-changed", {
          detail: { key: "sensor_calibrate_from", value: cleared },
          bubbles: true,
          composed: true,
        }),
      );
      return;
    }
    if (refId === entityId) return;
    const ref = this._sourceDetail(refId);
    if (!this._isLive(ref)) return; // the reference must be a live reading, not a story from hours ago
    const own = this._sourceDetail(entityId);
    const from = { ...(this.sensorCalibrateFrom ?? {}) };
    from[entityId] = refId;
    const cal = { ...(this.sensorCalibration ?? {}) };
    if (own && own.value != null) {
      // One-shot align: shift the manual part by the live gap; the learned EMA keeps fine-tuning from there.
      const next = Math.max(-10, Math.min(10, (cal[entityId] ?? 0) + ref.value - own.value));
      cal[entityId] = Math.round(next * 10) / 10;
    }
    this._calFromOpen = { ...this._calFromOpen, [entityId]: false };
    this.dispatchEvent(
      new CustomEvent("sensor-changed", {
        detail: { key: "sensor_calibrate_from", value: from },
        bubbles: true,
        composed: true,
      }),
    );
    this.dispatchEvent(
      new CustomEvent("sensor-changed", {
        detail: { key: "sensor_calibration", value: cal },
        bubbles: true,
        composed: true,
      }),
    );
  }

  /** Grey live readout beside the picker: the correction this source carries, unfinished learning included. */
  private _calNote(entityId: string, own: TempSourceDetail | undefined, ref: string, l: string) {
    const manual = own?.manual ?? this.sensorCalibration[entityId] ?? 0;
    // The gated learned is 0 until it qualifies; peek's raw value keeps the line honest about progress.
    const learned = own ? own.learned || own.learned_raw || 0 : 0;
    const off = manual + learned;
    const shown = `${off > 0 ? "+" : ""}${toDisplayDelta(off, this.hass).toFixed(1)}`;
    const progress =
      own && own.learned_n > 0 && own.learned_n < SENSOR_OFFSET_MIN_N
        ? ` · ${own.learned_n}/${SENSOR_OFFSET_MIN_N}`
        : "";
    return html`<span class="cal-note"
      >${
        ref
          ? localize("sensors.calibrate_from_note", l, {
              offset: `${shown}${progress}`,
              name: this._entityName(ref),
            })
          : `(${shown}${progress})`
      }</span
    >`;
  }

  private _renderPicker(kind: SensorKind) {
    const l = this.hass.language;
    const label = localize(
      this._assigned(kind).length ? "sensors.choose_other" : "sensors.choose",
      l,
    );
    if (this._pickerFor !== kind) {
      return html`<rs-list-row
        clickable
        plain-icon
        variant="primary"
        icon="mdi:magnify"
        .heading=${label}
        @row-click=${() => {
          this._pickerFor = kind;
        }}
      ></rs-list-row>`;
    }
    const domains = {
      temp: ["sensor", "climate", "input_number"],
      humidity: ["sensor", "input_number"],
      occupancy: ["binary_sensor", "input_boolean"],
      window: ["binary_sensor"],
      co2: ["sensor"],
      voc: ["sensor"],
      ventilation: VENTILATION_DOMAINS,
      ancillary: ANCILLARY_DOMAINS,
    }[kind];
    return html`<div class="picker">
      <ha-entity-picker
        .hass=${this.hass}
        .includeDomains=${domains}
        .entityFilter=${(e: { entity_id: string }) =>
          !e.entity_id.substring(e.entity_id.indexOf(".") + 1).startsWith("thermalaccountant_") &&
          !this._assigned(kind).includes(e.entity_id) &&
          this._accepts(kind, e.entity_id)}
        .value=${""}
        .autofocus=${true}
        .label=${label}
        @value-changed=${(e: CustomEvent) => {
          const id = e.detail?.value as string;
          (e.target as HTMLElement & { value: string }).value = "";
          if (id) this._add(kind, id);
        }}
      ></ha-entity-picker>
      <rs-icon-button
        size="sm"
        icon="mdi:close"
        .label=${localize("common.close", l)}
        @click=${() => {
          this._pickerFor = null;
        }}
      ></rs-icon-button>
    </div>`;
  }

  private _kindValue(kind: SensorKind, entityId: string): string {
    if (kind === "temp") return this._tempValue(entityId);
    if (kind === "humidity") return this._humidityValue(entityId);
    if (kind === "co2" || kind === "voc") return this._numberValue(entityId);
    if (kind === "ventilation") return this._onOffValue(entityId);
    return kind === "window"
      ? this._binaryValue(entityId, "detail.sensors.open", "detail.sensors.closed")
      : this._binaryValue(entityId, "detail.sensors.occupied", "detail.sensors.free");
  }

  private _entityName(entityId: string): string {
    return (
      (this.hass.states[entityId]?.attributes?.friendly_name as string | undefined) || entityId
    );
  }

  private _renderTempNote(l: string) {
    const key = this.outdoor
      ? "sensors.outdoor_note"
      : !this.temperatureSensor
        ? "detail.sensors.no_temperature"
        : this.temperatureSensor.startsWith("climate.")
          ? "sensors.device_sensor_note"
          : "sensors.full_control_note";
    return html`<p class="note">${localize(key, l)}</p>`;
  }

  private _renderWindowSettings(l: string) {
    if (this.windowSensors.size === 0) return nothing;
    return html`
      <div class="pair">
        <rs-number-field
          .label=${localize("devices.window_open_delay", l)}
          .info=${localize("sensors.window_open_delay_info", l)}
          suffix="s"
          .min=${0}
          .value=${this.windowOpenDelay}
          @value-changed=${(e: CustomEvent<{ value: number }>) =>
            this._fireSensorChanged("window_open_delay", e.detail.value)}
        ></rs-number-field>
        <rs-number-field
          .label=${localize("devices.window_close_delay", l)}
          .info=${localize("sensors.window_close_delay_info", l)}
          suffix="s"
          .min=${0}
          .value=${this.windowCloseDelay}
          @value-changed=${(e: CustomEvent<{ value: number }>) =>
            this._fireSensorChanged("window_close_delay", e.detail.value)}
        ></rs-number-field>
      </div>
      ${
        this.heatingSystemType === "underfloor" && this.windowOpenDelay < 300
          ? html`<p class="note warn">
              <ha-icon icon="mdi:information-outline" aria-hidden="true"></ha-icon>
              <span>${localize("devices.underfloor_delay_hint", l)}</span>
            </p>`
          : nothing
      }
    `;
  }

  private _renderOccupancySettings(l: string) {
    if (this.occupancySensors.size === 0) return nothing;
    return html`
      <rs-list-row
        switch
        wrap
        .heading=${localize("devices.occupancy_eco", l)}
        .checked=${this.occupancyEcoEnabled}
        @toggle-changed=${(e: CustomEvent<boolean>) => this._onOccupancyModeToggle("eco", e.detail)}
      >
        <rs-info-icon slot="end" .text=${localize("sensors.occupancy_eco_info", l)}></rs-info-icon>
      </rs-list-row>
      ${
        this.occupancyEcoEnabled
          ? html`<rs-number-field
              .label=${localize("devices.occupancy_eco_delay", l)}
              .info=${localize("sensors.occupancy_eco_delay_info", l)}
              suffix="min"
              .min=${MIN_OCCUPANCY_ECO_DELAY}
              .max=${240}
              .value=${this.occupancyEcoDelay}
              @value-changed=${(e: CustomEvent<{ value: number }>) =>
                this._fireSensorChanged("occupancy_eco_delay", e.detail.value)}
            ></rs-number-field>`
          : nothing
      }
      <rs-list-row
        switch
        wrap
        .heading=${localize("devices.occupancy_manual", l)}
        .checked=${this.occupancyManualEnabled}
        @toggle-changed=${(e: CustomEvent<boolean>) =>
          this._onOccupancyModeToggle("manual", e.detail)}
      >
        <rs-info-icon
          slot="end"
          .text=${localize("sensors.occupancy_manual_info", l)}
        ></rs-info-icon>
      </rs-list-row>
      ${
        this.occupancyManualEnabled
          ? html`<rs-number-field
              .label=${localize("devices.occupancy_manual_delay", l)}
              .info=${localize("sensors.occupancy_manual_delay_info", l)}
              suffix="min"
              .min=${MIN_OCCUPANCY_MANUAL_RESUME_DELAY}
              .max=${240}
              .value=${this.occupancyManualResumeDelay}
              @value-changed=${(e: CustomEvent<{ value: number }>) =>
                this._fireSensorChanged("occupancy_manual_resume_delay", e.detail.value)}
            ></rs-number-field>`
          : nothing
      }
    `;
  }

  /** The two occupancy behaviours take the same sensor input; switching one on switches the other off. */
  private _onOccupancyModeToggle(mode: "eco" | "manual", on: boolean) {
    if (mode === "eco") {
      this._fireSensorChanged("occupancy_eco_enabled", on);
      if (on && this.occupancyManualEnabled) {
        this._fireSensorChanged("occupancy_manual_enabled", false);
      }
    } else {
      this._fireSensorChanged("occupancy_manual_enabled", on);
      if (on && this.occupancyEcoEnabled) {
        this._fireSensorChanged("occupancy_eco_enabled", false);
      }
    }
  }

  /** Every kind holds a ranked list: the first is the truth, the rest are backups. */
  private _add(kind: SensorKind, entityId: string) {
    this._pickerFor = null;
    this._focusKind = kind;
    if (kind === "temp") {
      this._addTemp(entityId);
      return;
    }
    const ranked = [...this._assigned(kind), entityId];
    this._commitGroupRanked(kind, ranked);
  }

  /** Suggestions add to the trust order; the top slot is only taken when the room has no sensor yet. */
  private _addTemp(entityId: string) {
    if (!this.temperatureSensor) this._onSensorSelected(entityId, "temp");
    else this._commitBackups([...this.backupTemperatureSensors, entityId]);
  }

  private _moveTemp(i: number, delta: number) {
    const ranked = this._tempRanked();
    const j = i + delta;
    if (j < 0 || j >= ranked.length) return;
    [ranked[i], ranked[j]] = [ranked[j], ranked[i]];
    this._commitRanked(ranked);
  }

  private _removeTemp(i: number) {
    const ranked = this._tempRanked();
    ranked.splice(i, 1);
    this._commitRanked(ranked);
  }

  /** Re-rank both keys at once: #1 controls, the rest are its backups. */
  private _commitRanked(ranked: string[]) {
    this._onSensorSelected(ranked[0] ?? "", "temp");
    this._commitBackups(ranked.slice(1));
  }

  /** Ancillary sources: the whole list travels as one room field. */
  private _commitAux(next: AncillarySource[]) {
    this.dispatchEvent(
      new CustomEvent("sensor-changed", {
        detail: { key: "ancillary_sources", value: next },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _updateAux(entityId: string, patch: Partial<AncillarySource>) {
    this._commitAux(
      this.ancillarySources.map((s) => (s.entity_id === entityId ? { ...s, ...patch } : s)),
    );
  }

  private _onSensorSelected(entityId: string, kind: SingleKind) {
    const key = SINGLE_KEYS[kind];
    this.dispatchEvent(
      new CustomEvent("sensor-changed", {
        detail: { key, value: entityId },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _renderCo2Settings(l: string) {
    if (!this.co2Sensor) return nothing;
    return html`<rs-number-field
      .label=${localize("sensors.air_threshold", l)}
      .info=${localize("sensors.co2_threshold_info", l)}
      suffix="ppm"
      .min=${MIN_CO2_THRESHOLD}
      .max=${MAX_CO2_THRESHOLD}
      .step=${50}
      .value=${this.co2Threshold}
      @value-changed=${(e: CustomEvent<{ value: number }>) =>
        this._fireSensorChanged("co2_threshold", e.detail.value)}
    ></rs-number-field>`;
  }

  /** In the sensor's own unit: VOC sensors report an index, ppb or µg/m³, no default fits all. */
  private _renderVocSettings(l: string) {
    if (!this.vocSensor) return nothing;
    const unit =
      (this.hass.states[this.vocSensor]?.attributes?.unit_of_measurement as string | undefined) ??
      "";
    return html`<rs-number-field
      .label=${localize("sensors.air_threshold", l)}
      .info=${localize("sensors.voc_threshold_info", l)}
      .hint=${this.vocThreshold == null ? localize("sensors.voc_not_judged", l) : ""}
      .suffix=${unit}
      allow-empty
      .min=${0.1}
      .max=${1000000}
      .step=${0.1}
      .value=${this.vocThreshold}
      @value-changed=${(e: CustomEvent<{ value: number | null }>) =>
        this._fireSensorChanged("voc_threshold", e.detail.value)}
    ></rs-number-field>`;
  }

  /** Below the ranked sources: the live readout and the group switches. */
  private _renderTempTail(l: string) {
    const src = this.live?.temp_source;
    return html`<div class="temp-backup">
      ${this._renderSourceTable(l)} ${this._renderGroupTail("temp", l)}
      ${
        src && src !== "primary" && src !== "managed"
          ? html`<p class="note">
              ${localize("sensors.source_active", l, {
                source: this._sourceLabel(src, this.live?.temp_source_entity ?? "", l),
              })}
            </p>`
          : nothing
      }
    </div>`;
  }

  /** Live per-source readout: value in charge, corrections applied, silence so far. */
  private _renderSourceTable(l: string) {
    const details = this.live?.temp_source_details ?? [];
    if (details.length < 2) return nothing;
    return html`<div class="src-table">
      <div class="backup-heading">${localize("sensors.src_table_title", l)}</div>
      ${details.map((d) => {
        const order = String(this._tempRanked().indexOf(d.entity) + 1);
        const off = d.manual + (d.learned || d.learned_raw || 0);
        return html`<div class="src-row${d.active ? " src-active" : ""}">
          <span class="backup-order">${order}</span>
          <span class="backup-name"
            >${this._entityName(d.entity)}${
              d.unit
                ? ` · ${localize(d.corrected ? "sensors.device_sensor" : "sensors.device_sensor_unlearned", l)}`
                : ""
            }${d.suspended ? ` · ${localize("sensors.suspended", l)}` : ""}</span
          >
          <span class="src-val">${formatTemp(d.value, this.hass)}</span>
          <span class="src-off"
            >(${off > 0 ? "+" : ""}${toDisplayDelta(off, this.hass).toFixed(1)})</span
          >
          <span class="src-age"
            >${
              d.age_min != null
                ? localize("sensors.src_age", l, {
                    age: String(Math.max(0, Math.round(d.age_min))),
                  })
                : ""
            }</span
          >
        </div>`;
      })}
    </div>`;
  }

  private _sourceLabel(kind: string, entity: string, l: string): string {
    if (kind === "backup")
      return `${localize("sensors.source_backup", l)}: ${this._entityName(entity)}`;
    if (kind === "cache") return localize("sensors.source_cache", l);
    return localize("sensors.source_none", l);
  }

  private _commitBackups(list: string[]) {
    this.dispatchEvent(
      new CustomEvent("sensor-changed", {
        detail: { key: "backup_temperature_sensors", value: list },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _setCalibration(id: string, value: number | null) {
    const next = { ...(this.sensorCalibration ?? {}) };
    if (value === null || value === 0) delete next[id];
    else next[id] = value;
    this.dispatchEvent(
      new CustomEvent("sensor-changed", {
        detail: { key: "sensor_calibration", value: next },
        bubbles: true,
        composed: true,
      }),
    );
    // The box shows the in-force correction; emptying it discards the learned half too.
    if ((value === null || value === 0) && this._hasLearned(id)) void this._resetLearned(id);
  }

  /** What the correction learns on its own for this source right now: sensor EMA minus the unit head offset. */
  private _learnedInForce(id: string): number {
    const d = this._sourceDetail(id);
    if (!d) return 0;
    return (d.learned || d.learned_raw || 0) - (d.head || 0);
  }

  /** Any learned state behind this source, gated or not: what a reset would throw away. */
  private _hasLearned(id: string): boolean {
    const d = this._sourceDetail(id);
    if (!d) return false;
    return d.learned_n > 0 || (d.head_n ?? 0) > 0 || Math.abs(this._learnedInForce(id)) >= 0.05;
  }

  private async _resetLearned(id: string) {
    const l = this.hass.language;
    try {
      await this.hass.callWS({ type: "thermalaccountant/offsets/reset", entity_id: id });
      showToast(this, localize("sensors.learned_reset_done", l, { name: this._entityName(id) }), l);
    } catch {
      showToast(this, localize("sensors.learned_reset_failed", l), l);
    }
  }

  private _fireSensorChanged(key: string, value: unknown) {
    this.dispatchEvent(
      new CustomEvent("sensor-changed", {
        detail: { key, value },
        bubbles: true,
        composed: true,
      }),
    );
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "rs-sensor-section": RsSensorSection;
  }
}
