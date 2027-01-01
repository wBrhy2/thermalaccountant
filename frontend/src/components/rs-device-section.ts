import { LitElement, html, css, nothing, type PropertyValues } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import type { CompressorGroup, HomeAssistant, HassArea, DeviceConfig, DeviceType } from "../types";
import { getEntitiesForArea } from "../utils/room-state";
import { localize, type TranslationKey } from "../utils/localize";
import { getSelectValue, openEntityInfo } from "../utils/events";
import { tempUnit, toDisplayDelta } from "../utils/temperature";
import { fanModeLabel, resolveHeatingSystemType } from "../utils/device-utils";
import { formatMinutes, formatNumber } from "../utils/format";
import { tokens } from "../styles/tokens";
import { inputStyles } from "../styles/input-styles";
import { formStyles } from "../styles/form-styles";
import type { RsSegmentOption } from "./shared/rs-segmented";
import "./shared/rs-confirm-dialog";
import "./shared/rs-field";
import "./shared/rs-number-field";
import "./shared/rs-info-icon";
import "./shared/rs-list-row";
import "./shared/rs-segmented";

// Mirrors DEFAULT_IDLE_SETBACK_OFFSET in utils/device_utils.py.
const IDLE_SETBACK_OFFSET_C = 2;

/**
 * UI-only sentinel for "inherit the global setting".  ha-select cannot render an
 * option whose value is the empty string, so the stored "" would show up as a
 * blank field.  Mapped back to "" on save; "__keep__" keeps its own meaning
 * (send no fan mode at all) and must not be folded into this.
 */
const INHERIT = "__inherit__";

const fromInherit = (value: string | undefined): string => (value === INHERIT ? "" : (value ?? ""));

/**
 * Spec keys that describe the shared exterior unit (outdoor compressor or
 * boiler), stored once on the compressor group - everything except btu_head,
 * which is the one per-head-unit spec. Mirrors COMPRESSOR_GROUP_SPEC_KEYS in
 * const.py.
 */
const COMPRESSOR_SPEC_KEYS = [
  "seer",
  "seer2",
  "btu_heating",
  "btu_cooling",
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
] as const;

/** Below this own width the dialog shows the device list and one device's settings in turn. */
const NARROW_PX = 600;

/** `_returnFocus` value: focus the first entry of the device list (after a removal). */
const LIST_FOCUS = "\u0000list";

type IdleAction = NonNullable<DeviceConfig["idle_action"]>;

@customElement("rs-device-section")
export class RsDeviceSection extends LitElement {
  @property({ attribute: false }) public hass!: HomeAssistant;
  @property({ attribute: false }) public area!: HassArea;
  @property({ attribute: false }) public devices: DeviceConfig[] = [];
  /** Compressor groups (rooms/list payload): exterior-unit specs shared by member heads. */
  @property({ type: Array }) public compressorGroups: CompressorGroup[] = [];
  @property({ type: String }) public selectedTempSensor = "";
  @property({ attribute: false }) public valveProtectionExclude: Set<string> = new Set();
  @property({ type: Boolean }) public valveProtectionEnabled = false;
  @property({ type: Boolean }) public coilDryEnabledGlobal = false;
  @property({ type: Number }) public coilDryMinutesGlobal = 20;
  @property({ type: String }) public coilDryModeGlobal = "fan_only";
  @property({ type: String }) public coilDryFanModeGlobal = "low";

  @property({ type: Boolean }) public editing = false;
  /** Device the edit view opens with (e.g. the row the user tapped). */
  @property({ type: String }) public focusEntity = "";
  @state() private _showBoostHint = false;
  @state() private _selectedThermostats: Set<string> = new Set();
  @state() private _selectedCoolingDevices: Set<string> = new Set();
  @state() private _heatingSystemType = "";
  @state() private _selectedForEdit = "";
  /** Narrow layout: the selected device's settings replace the list. */
  @state() private _detailOpen = false;
  @state() private _narrow = false;
  /** Device whose removal waits for confirmation. */
  @state() private _confirmRemove = "";

  private _resize?: ResizeObserver;
  /** Row to focus after going back from a device's settings (narrow layout). */
  private _returnFocus = "";
  /** Device just added; focus moves to it once it arrived in `devices`. */
  private _focusAdded = "";

  connectedCallback(): void {
    super.connectedCallback();
    this._resize = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width ?? 0;
      const narrow = width > 0 && width < NARROW_PX;
      if (narrow !== this._narrow) this._narrow = narrow;
    });
    this._resize.observe(this);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this._resize?.disconnect();
  }

  protected willUpdate(changed: PropertyValues): void {
    if (changed.has("devices")) {
      this._selectedThermostats = new Set(
        this.devices.filter((d) => d.type === "trv").map((d) => d.entity_id),
      );
      this._selectedCoolingDevices = new Set(
        this.devices.filter((d) => d.type === "ac").map((d) => d.entity_id),
      );
      this._heatingSystemType = resolveHeatingSystemType(this.devices);

      // Keep _selectedForEdit valid: clear if device was removed,
      // auto-select first device when nothing is selected.
      const inRoom = new Set(this.devices.map((d) => d.entity_id));
      if (this._selectedForEdit && !inRoom.has(this._selectedForEdit)) {
        this._selectedForEdit = "";
        this._detailOpen = false;
      }
      if (!this._selectedForEdit && this.devices.length > 0) {
        this._selectedForEdit = this._orderedDevices()[0].entity_id;
      }
    }
    if (changed.has("focusEntity") && this.devices.some((d) => d.entity_id === this.focusEntity)) {
      this._selectedForEdit = this.focusEntity;
      this._detailOpen = true;
    }
  }

  protected updated(changed: PropertyValues): void {
    if (!this.editing) return;
    const root = this.renderRoot;
    if (this._returnFocus === LIST_FOCUS) {
      if (changed.has("devices")) {
        this._returnFocus = "";
        void this._focusWhenReady(".list rs-list-row, .list ha-entity-picker");
      }
      return;
    }
    if (this._focusAdded && changed.has("devices")) {
      // The pressed suggestion is gone: continue at the new device's settings or row
      const id = this._focusAdded;
      this._focusAdded = "";
      void this._focusWhenReady(
        this._narrow ? ".back" : `rs-list-row[data-eid="${CSS.escape(id)}"]`,
      );
      return;
    }
    // Only a switch the user made moves the focus; opening the dialog leaves it to the dialog
    if (!this._narrow || changed.get("_detailOpen") === undefined) return;
    if (this._detailOpen) {
      root.querySelector<HTMLElement>(".back")?.focus();
    } else if (this._returnFocus) {
      const selector = `rs-list-row[data-eid="${CSS.escape(this._returnFocus)}"]`;
      this._returnFocus = "";
      void this._focusWhenReady(selector);
    }
  }

  /** Focus after the element rendered its own content (ha-button focuses an inner button). */
  private async _focusWhenReady(selector: string) {
    const el = this.renderRoot.querySelector<HTMLElement & { updateComplete?: Promise<unknown> }>(
      selector,
    );
    await el?.updateComplete;
    el?.focus();
  }

  static styles = [
    tokens,
    inputStyles,
    formStyles,
    css`
      :host {
        display: block;
      }

      .md {
        display: grid;
        grid-template-columns: minmax(0, 260px) minmax(0, 1fr);
        gap: var(--rs-space-5);
        align-items: start;
      }

      .md.single {
        grid-template-columns: minmax(0, 1fr);
      }

      .list {
        display: flex;
        flex-direction: column;
        gap: var(--rs-space-1);
        min-width: 0;
        --rs-list-row-padding: var(--rs-space-3);
      }

      /* rows reach past the column so their text lines up with the titles */
      .list rs-list-row {
        margin-inline: calc(-1 * var(--rs-space-3));
      }

      .list .group-title {
        margin: var(--rs-space-3) 0 var(--rs-space-1);
      }

      .list .group-title:first-child {
        margin-top: 0;
      }

      .list ha-entity-picker {
        margin-top: var(--rs-space-3);
      }

      .detail {
        --rs-form-inline: var(--rs-space-4);
        min-width: 0;
      }

      .detail.box {
        padding: var(--rs-space-2) var(--rs-space-4) var(--rs-space-4);
        border: 1px solid var(--rs-border);
        border-radius: var(--rs-radius);
      }

      .detail.flat {
        --rs-form-inline: var(--rs-space-6);
      }

      .detail-head {
        margin: 0 calc(-1 * var(--rs-form-inline)) var(--rs-space-3);
        --rs-list-row-padding: var(--rs-form-inline);
      }

      .back {
        display: inline-flex;
        align-items: center;
        gap: var(--rs-space-2);
        min-height: var(--rs-touch);
        margin: calc(-1 * var(--rs-space-2)) 0 var(--rs-space-2) calc(-1 * var(--rs-space-2));
        padding: 0 var(--rs-space-3) 0 var(--rs-space-2);
        border: none;
        border-radius: var(--rs-radius-sm);
        background: none;
        color: var(--primary-color);
        font: inherit;
        font-size: var(--rs-font-md);
        font-weight: 500;
        cursor: pointer;
        --mdc-icon-size: 20px;
      }

      .back:hover {
        background: var(--rs-fill-primary);
      }

      .back:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 1px;
      }

      .room-section {
        margin-top: var(--rs-space-6);
        padding-top: var(--rs-space-5);
        border-top: 1px solid var(--rs-border);
      }

      /* Nameplate specs: the head unit's own capacity vs the shared exterior unit. */
      .specs-subhead {
        margin: var(--rs-space-4) 0 var(--rs-space-1);
        font-size: var(--rs-font-sm);
        font-weight: 600;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--secondary-text-color);
      }

      .specs-separator {
        border: none;
        border-top: 1px solid var(--rs-border);
        margin: var(--rs-space-4) 0 0;
      }
    `,
  ];

  render() {
    if (!this.editing) {
      return this._renderViewMode();
    }
    return this._renderEditMode();
  }

  private _renderViewMode() {
    const l = this.hass.language;
    const ordered = [
      ...this.devices.filter((d) => d.type === "trv"),
      ...this.devices.filter((d) => d.type !== "trv"),
    ];
    return html`
      ${ordered.map((d) => this._renderViewRow(d))}
      <rs-list-row
        clickable
        plain-icon
        variant="primary"
        icon="mdi:plus"
        .heading=${localize("detail.devices.add", l)}
        .secondary=${ordered.length ? "" : localize("detail.devices.none_hint", l)}
        ?wrap=${!ordered.length}
        @row-click=${(e: Event) => this._fireEdit(e)}
      ></rs-list-row>
    `;
  }

  /** "Thermostat · Radiator · Setback · Direct valve control": type and what is set apart. */
  private _deviceSummary(device: DeviceConfig): string {
    const l = this.hass.language;
    const parts: string[] = [localize(device.type === "trv" ? "card.thermostat" : "card.ac", l)];
    if (device.type === "trv" && this._heatingSystemType) {
      parts.push(
        this._heatingSystemType === "radiator"
          ? localize("devices.system_type_radiator", l)
          : this._heatingSystemType === "underfloor"
            ? localize("devices.system_type_underfloor", l)
            : this._heatingSystemType,
      );
    }
    if (device.idle_action === "fan_only") {
      parts.push(
        localize("devices.idle_action_fan_only", l) +
          (device.idle_fan_mode ? ` (${device.idle_fan_mode})` : ""),
      );
    } else if (device.idle_action === "low") {
      parts.push(localize("devices.idle_action_low", l));
    } else if (device.idle_action === "setback") {
      parts.push(localize("devices.idle_action_setback", l));
    }
    const hasValve =
      device.type === "trv" && !!device.valve_opening_entity && !!device.valve_closing_entity;
    if (device.setpoint_mode === "direct" && this.selectedTempSensor && !hasValve) {
      parts.push(localize("devices.setpoint_mode_direct", l));
    }
    if (hasValve && this.selectedTempSensor) parts.push(localize("devices.valve_direct_badge", l));
    if (this.valveProtectionEnabled && this.valveProtectionExclude.has(device.entity_id)) {
      parts.push(localize("devices.valve_protection_excluded", l));
    }
    return parts.join(" · ");
  }

  private _renderViewRow(device: DeviceConfig) {
    const l = this.hass.language;
    const entityId = device.entity_id;
    const entityState = this.hass.states[entityId];
    const friendlyName = (entityState?.attributes?.friendly_name as string) || entityId;
    const attrs = entityState?.attributes ?? {};
    const action = attrs.hvac_action as string | undefined;
    const unavailable = !entityState || entityState.state === "unavailable";

    let status = "";
    let color = "";
    if (unavailable) status = localize("detail.devices.unavailable", l);
    else if (action === "heating" || action === "preheating") {
      status = localize("card.state.heating", l);
      color = "var(--rs-heat)";
    } else if (action === "cooling") {
      status = localize("card.state.cooling", l);
      color = "var(--rs-cool)";
    } else if (entityState.state === "off") status = localize("card.state.off", l);
    const ct = attrs.current_temperature;
    // Device readings are already in Home Assistant's unit.
    const temp = typeof ct === "number" ? `${formatNumber(ct, 1)}\u00a0${tempUnit(this.hass)}` : "";
    const value = [status, temp].filter(Boolean).join(" · ");

    return html`<rs-list-row
      clickable
      chevron
      .icon=${device.type === "trv" ? "mdi:thermostat" : "mdi:air-conditioner"}
      .iconColor=${color}
      icon-label=${localize("detail.more_info", l)}
      .heading=${friendlyName}
      .secondary=${this._deviceSummary(device)}
      .value=${value}
      @row-click=${(e: Event) => this._fireEdit(e, entityId)}
      @icon-click=${() => openEntityInfo(this, entityId)}
    ></rs-list-row>`;
  }

  private _fireEdit(e: Event, entityId?: string) {
    e.stopPropagation();
    this.dispatchEvent(
      new CustomEvent("edit-click", { detail: { entityId }, bubbles: true, composed: true }),
    );
  }

  /** TRVs first, then ACs, each in stored order (as on the room page). */
  private _orderedDevices(): DeviceConfig[] {
    return [
      ...this.devices.filter((d) => d.type === "trv"),
      ...this.devices.filter((d) => d.type !== "trv"),
    ];
  }

  private _name(entityId: string): string {
    return (this.hass.states[entityId]?.attributes?.friendly_name as string) || entityId;
  }

  /** What the device does right now and its own reading, for list rows and the detail head. */
  private _liveStatus(
    entityId: string,
    withMode: boolean,
  ): { text: string; color: string; temp: string } {
    const l = this.hass.language;
    const st = this.hass.states[entityId];
    if (!st || st.state === "unavailable") {
      return { text: localize("detail.devices.unavailable", l), color: "", temp: "" };
    }
    const action = st.attributes?.hvac_action as string | undefined;
    let text = "";
    let color = "";
    if (action === "heating" || action === "preheating") {
      text = localize("card.state.heating", l);
      color = "var(--rs-heat)";
    } else if (action === "cooling") {
      text = localize("card.state.cooling", l);
      color = "var(--rs-cool)";
    } else if (st.state === "off") {
      text = localize("card.state.off", l);
    } else if (withMode) {
      text = localize("detail.devices.mode", l, {
        mode: this.hass.formatEntityState?.(st) ?? st.state,
      });
    }
    const ct = st.attributes?.current_temperature;
    // Device readings are already in Home Assistant's unit.
    const temp = typeof ct === "number" ? `${formatNumber(ct, 1)}\u00a0${tempUnit(this.hass)}` : "";
    return { text, color, temp };
  }

  /** Climate entities of the area (ThermalAccountant's own excluded). */
  private _areaClimateIds(): string[] {
    return getEntitiesForArea(this.area.area_id, this.hass?.entities, this.hass?.devices)
      .map((e) => e.entity_id)
      .filter((id) => id.startsWith("climate.") && !id.startsWith("climate.thermalaccountant_"));
  }

  private _renderEditMode() {
    const device = this.devices.find((d) => d.entity_id === this._selectedForEdit);
    if (this._narrow) {
      if (this._detailOpen && device) {
        return html`<button type="button" class="back" @click=${this._onBack}>
            <ha-icon icon="mdi:arrow-left" aria-hidden="true"></ha-icon>
            ${localize("detail.devices.back", this.hass.language)}
          </button>
          <div class="detail flat">${this._renderDeviceDetail(device)}</div>`;
      }
      return html`${this._renderList()} ${this._renderRoomSection()}`;
    }
    return html`
      <div class="md ${device ? "" : "single"}">
        ${this._renderList()}
        ${device ? html`<div class="detail box">${this._renderDeviceDetail(device)}</div>` : nothing}
      </div>
      ${this._renderRoomSection()}
    `;
  }

  private _renderList() {
    const l = this.hass.language;
    const inRoom = new Set(this.devices.map((d) => d.entity_id));
    const suggestions = this._areaClimateIds().filter((id) => !inRoom.has(id));
    return html`<div class="list">
      ${
        this.devices.length
          ? html`<h4 class="group-title">${localize("detail.devices.in_room", l)}</h4>
              ${this._orderedDevices().map((d) => this._renderListRow(d))}`
          : nothing
      }
      ${
        suggestions.length
          ? html`<h4 class="group-title">${localize("detail.devices.in_area", l)}</h4>
              ${suggestions.map((id) => this._renderSuggestion(id))}`
          : nothing
      }
      ${
        !this.devices.length && !suggestions.length
          ? html`<p class="note">${localize("devices.no_climate", l)}</p>`
          : nothing
      }
      <ha-entity-picker
        .hass=${this.hass}
        .includeDomains=${["climate"]}
        .entityFilter=${this._entityFilter}
        .value=${""}
        .label=${localize("detail.devices.add", l)}
        @value-changed=${this._onEntityPicked}
      ></ha-entity-picker>
    </div>`;
  }

  private _renderListRow(device: DeviceConfig) {
    const l = this.hass.language;
    const id = device.entity_id;
    const status = this._liveStatus(id, false);
    const external = !this._areaClimateIds().includes(id);
    const secondary = [
      localize(device.type === "trv" ? "devices.type_thermostat" : "devices.type_ac", l),
      status.text,
      external ? localize("devices.other_area", l) : "",
    ].filter(Boolean);
    return html`<rs-list-row
      clickable
      data-eid=${id}
      .chevron=${this._narrow}
      .selected=${!this._narrow && id === this._selectedForEdit}
      .icon=${device.type === "trv" ? "mdi:thermostat" : "mdi:air-conditioner"}
      .iconColor=${status.color}
      .heading=${this._name(id)}
      .secondary=${secondary.join(" · ")}
      .value=${status.temp}
      @row-click=${() => this._openDetail(id)}
    ></rs-list-row>`;
  }

  private _renderSuggestion(entityId: string) {
    const l = this.hass.language;
    return html`<rs-list-row
      clickable
      plain-icon
      icon="mdi:plus"
      .heading=${this._name(entityId)}
      .secondary=${localize("detail.devices.add_suggestion", l)}
      .value=${this._liveStatus(entityId, false).temp}
      @row-click=${() => this._addDevice(entityId)}
    ></rs-list-row>`;
  }

  /** Heating system type: one value for all TRVs of the room. */
  private _renderRoomSection() {
    if (this._selectedThermostats.size === 0) return nothing;
    const l = this.hass.language;
    return html`<section class="room-section group">
      <h4 class="group-title">
        ${localize("devices.heating_system_type", l)}
        <rs-info-icon .text=${localize("devices.heating_system_type_info", l)}></rs-info-icon>
      </h4>
      <p class="note">${localize("devices.heating_system_type_scope", l)}</p>
      <rs-segmented
        wrap
        .label=${localize("devices.heating_system_type", l)}
        .options=${[
          { value: "", label: localize("devices.system_type_none", l) },
          { value: "radiator", label: localize("devices.system_type_radiator", l) },
          { value: "underfloor", label: localize("devices.system_type_underfloor", l) },
        ]}
        .value=${this._heatingSystemType}
        @value-changed=${(e: CustomEvent<{ value: string }>) => {
          e.stopPropagation();
          this._onHeatingSystemTypeChange(e.detail.value);
        }}
      ></rs-segmented>
      ${
        this._showBoostHint
          ? html`<p class="note">${localize("devices.heating_system_type_boost_hint", l)}</p>`
          : nothing
      }
    </section>`;
  }

  /** Segmented choice with the stored value kept visible even when it is not offered. */
  private _choice(
    label: string,
    options: RsSegmentOption[],
    value: string,
    onPick: (value: string) => void,
    extra?: RsSegmentOption,
  ) {
    const opts = extra && !options.some((o) => o.value === value) ? [...options, extra] : options;
    return html`<rs-segmented
      wrap
      .label=${label}
      .options=${opts}
      .value=${value}
      @value-changed=${(e: CustomEvent<{ value: string }>) => {
        e.stopPropagation();
        onPick(e.detail.value);
      }}
    ></rs-segmented>`;
  }

  private _renderDeviceDetail(device: DeviceConfig) {
    const l = this.hass.language;
    const id = device.entity_id;
    const isTrv = device.type === "trv";
    const status = this._liveStatus(id, true);
    const external = !this._areaClimateIds().includes(id);
    const hasSensor = !!this.selectedTempSensor;
    const hasValve = isTrv && !!device.valve_opening_entity && !!device.valve_closing_entity;
    const showValve = this._showValveFields(device);

    return html`
      <rs-list-row
        class="detail-head"
        wrap
        single-line
        .icon=${isTrv ? "mdi:thermostat" : "mdi:air-conditioner"}
        .iconColor=${status.color}
        icon-label=${localize("detail.more_info", l)}
        .heading=${this._name(id)}
        .secondary=${[id, external ? localize("devices.other_area", l) : ""]
          .filter(Boolean)
          .join(" · ")}
        .value=${[status.text, status.temp].filter(Boolean).join(" · ")}
        @icon-click=${() => openEntityInfo(this, id)}
      ></rs-list-row>

      <div class="group">
        <h4 class="group-title">
          ${localize("devices.type_label", l)}
          <rs-info-icon .text=${localize("devices.type_info", l)}></rs-info-icon>
        </h4>
        ${this._choice(
          localize("devices.type_label", l),
          [
            {
              value: "trv",
              label: localize("devices.type_thermostat", l),
              icon: "mdi:thermostat",
            },
            { value: "ac", label: localize("devices.type_ac", l), icon: "mdi:air-conditioner" },
          ],
          device.type,
          (v) => this._onDeviceTypeChange(id, v as DeviceType),
        )}
        ${hasSensor ? nothing : html`<p class="note">${localize("devices.managed_note", l)}</p>`}
      </div>

      ${hasSensor && !hasValve ? this._renderControlGroup(device) : nothing}
      ${this._renderIdleGroup(device)}
      ${isTrv && (showValve || this.valveProtectionEnabled) ? this._renderValveGroup(device) : nothing}
      ${device.type === "ac" ? this._renderCoilDryGroup(device) : nothing}
      ${device.type === "ac" ? this._renderSpecsGroup(device) : nothing}
      <div class="group">${this._renderRemove(device)}</div>
    `;
  }

  private _renderControlGroup(device: DeviceConfig) {
    const l = this.hass.language;
    const id = device.entity_id;
    return html`<div class="group">
      <h4 class="group-title">
        ${localize("devices.setpoint_mode", l)}
        <rs-info-icon .text=${localize("devices.setpoint_mode_info", l)}></rs-info-icon>
      </h4>
      ${this._choice(
        localize("devices.setpoint_mode", l),
        [
          { value: "proportional", label: localize("devices.setpoint_mode_proportional", l) },
          { value: "direct", label: localize("devices.setpoint_mode_direct", l) },
        ],
        device.setpoint_mode ?? "proportional",
        (v) => this._onSetpointModeChange(id, v),
      )}
      ${
        device.setpoint_mode === "direct"
          ? html`<rs-number-field
              .hass=${this.hass}
              kind="temperature-delta"
              .label=${localize("devices.setpoint_offset", l)}
              .info=${localize("devices.setpoint_offset_info", l)}
              .value=${device.setpoint_offset ?? 0}
              .min=${-5}
              .max=${5}
              @value-changed=${(e: CustomEvent<{ value: number }>) =>
                this._onSetpointOffsetChange(id, e.detail.value)}
            ></rs-number-field>`
          : nothing
      }
    </div>`;
  }

  private _renderIdleGroup(device: DeviceConfig) {
    const l = this.hass.language;
    const id = device.entity_id;
    const isTrv = device.type === "trv";
    const st = this.hass.states[id];
    const hvacModes = (st?.attributes?.hvac_modes ?? []) as string[];
    const fanModes = (st?.attributes?.fan_modes ?? []) as string[];
    const idle: IdleAction = device.idle_action ?? "off";
    const option = (value: IdleAction) => ({
      value,
      label: localize(`devices.idle_action_${value}`, l),
    });
    const options = isTrv
      ? [option("off"), option("low")]
      : [
          option("off"),
          ...(hvacModes.includes("fan_only") ? [option("fan_only")] : []),
          option("setback"),
        ];
    return html`<div class="group">
      <h4 class="group-title">
        ${localize("devices.idle_action", l)}
        <rs-info-icon
          .text=${
            isTrv
              ? localize("devices.idle_info_trv", l)
              : localize("devices.idle_info_ac", l, {
                  delta: `${formatNumber(toDisplayDelta(IDLE_SETBACK_OFFSET_C, this.hass))}\u00a0${tempUnit(this.hass)}`,
                })
          }
        ></rs-info-icon>
      </h4>
      ${this._choice(
        localize("devices.idle_action", l),
        options,
        idle,
        (v) => this._onIdleActionChange(id, v),
        option(idle),
      )}
      ${
        !isTrv && idle === "fan_only"
          ? html`<rs-field .info=${localize("devices.idle_fan_mode_info", l)}>
              <ha-select
                .label=${localize("devices.idle_fan_mode", l)}
                .value=${device.idle_fan_mode === "" ? "__keep__" : (device.idle_fan_mode ?? "low")}
                .options=${[
                  { value: "__keep__", label: localize("devices.idle_fan_mode_keep", l) },
                  ...fanModes.map((fm) => ({ value: fm, label: this._fanModeLabel(id, fm) })),
                ]}
                @selected=${(e: Event) => {
                  const v = getSelectValue(e);
                  this._onIdleFanModeChange(id, v === "__keep__" ? "" : v);
                }}
                @closed=${(e: Event) => e.stopPropagation()}
                fixedMenuPosition
              >
                <ha-list-item value="__keep__"
                  >${localize("devices.idle_fan_mode_keep", l)}</ha-list-item
                >
                ${fanModes.map(
                  (fm) =>
                    html`<ha-list-item value=${fm}>${this._fanModeLabel(id, fm)}</ha-list-item>`,
                )}
              </ha-select>
            </rs-field>`
          : nothing
      }
      ${
        !isTrv && idle === "setback" && this.selectedTempSensor
          ? html`<rs-list-row
              switch
              wrap
              .heading=${localize("devices.setback_auto_off", l)}
              .checked=${device.setback_auto_off ?? false}
              @toggle-changed=${(e: CustomEvent<boolean>) =>
                this._onSetbackAutoOffChange(id, e.detail)}
            >
              <rs-info-icon
                slot="end"
                .text=${localize("devices.setback_auto_off_info", l)}
              ></rs-info-icon>
            </rs-list-row>`
          : nothing
      }
    </div>`;
  }

  /** Direct valve control needs the room sensor; offered when the TRV has number entities. */
  private _showValveFields(device: DeviceConfig): boolean {
    if (device.type !== "trv" || !this.selectedTempSensor) return false;
    const hasValve = !!device.valve_opening_entity && !!device.valve_closing_entity;
    return hasValve || this._deviceNumberEntities(device.entity_id).length > 0;
  }

  private _renderValveGroup(device: DeviceConfig) {
    const l = this.hass.language;
    const id = device.entity_id;
    const numbers = this._deviceNumberEntities(id);
    const hasValve = !!device.valve_opening_entity && !!device.valve_closing_entity;
    // A recognised pair needs no entity picking: one switch, the pickers stay for anything else
    const pair = this._detectValvePair(numbers);
    const idleOpening = device.valve_closing_mode === "idle_opening";
    const asToggle =
      !!pair &&
      !idleOpening &&
      (!device.valve_opening_entity ||
        (device.valve_opening_entity === pair[0] && device.valve_closing_entity === pair[1]));
    const show = this._showValveFields(device);
    const picker = (value: string, label: string, onChange: (v: string) => void) =>
      html`<ha-entity-picker
        .hass=${this.hass}
        .includeDomains=${["number"]}
        .includeEntities=${numbers.length ? numbers : undefined}
        .value=${value}
        .label=${label}
        @value-changed=${(e: CustomEvent) => onChange(e.detail.value as string)}
      ></ha-entity-picker>`;

    return html`<div class="group">
      <h4 class="group-title">${localize("devices.group_valve", l)}</h4>
      ${
        show && asToggle
          ? html`<rs-list-row
              switch
              wrap
              .heading=${localize("devices.valve_direct_control", l)}
              .checked=${hasValve}
              @toggle-changed=${(e: CustomEvent<boolean>) =>
                this._onValveToggle(id, e.detail ? pair : null)}
            >
              <rs-info-icon
                slot="end"
                .text=${localize("devices.valve_direct_info", l)}
              ></rs-info-icon>
            </rs-list-row>`
          : nothing
      }
      ${
        show && !asToggle
          ? html`<rs-field .info=${localize("devices.valve_opening_info", l)}>
                ${picker(
                  device.valve_opening_entity ?? "",
                  localize("devices.valve_opening_entity", l),
                  (v) => this._onValveOpeningChange(id, v, numbers),
                )}
              </rs-field>
              <rs-field
                .info=${localize(
                  idleOpening ? "devices.valve_idle_opening_info" : "devices.valve_closing_info",
                  l,
                )}
              >
                ${picker(
                  device.valve_closing_entity ?? "",
                  localize(
                    idleOpening
                      ? "devices.valve_idle_opening_entity"
                      : "devices.valve_closing_entity",
                    l,
                  ),
                  (v) => this._onValveClosingChange(id, v),
                )}
              </rs-field>
              <rs-field
                .label=${localize("devices.valve_closing_mode", l)}
                .info=${localize("devices.valve_closing_mode_info", l)}
              >
                ${this._choice(
                  localize("devices.valve_closing_mode", l),
                  [
                    {
                      value: "closing_degree",
                      label: localize("devices.valve_closing_mode_closing_degree", l),
                    },
                    {
                      value: "idle_opening",
                      label: localize("devices.valve_closing_mode_idle_opening", l),
                    },
                  ],
                  idleOpening ? "idle_opening" : "closing_degree",
                  (v) => this._onValveClosingModeChange(id, v),
                )}
              </rs-field>`
          : nothing
      }
      ${
        this.valveProtectionEnabled
          ? html`<rs-list-row
              switch
              wrap
              .heading=${localize("devices.valve_protection_exclude", l)}
              .checked=${this.valveProtectionExclude.has(id)}
              @toggle-changed=${(e: CustomEvent<boolean>) =>
                this._onValveProtectionExcludeToggle(id, e.detail)}
            >
              <rs-info-icon
                slot="end"
                .text=${localize("devices.valve_protection_exclude_info", l)}
              ></rs-info-icon>
            </rs-list-row>`
          : nothing
      }
    </div>`;
  }

  private _renderCoilDryGroup(device: DeviceConfig) {
    const l = this.hass.language;
    const id = device.entity_id;
    const coilDry = device.coil_dry ?? "inherit";
    const fanModes = (this.hass.states[id]?.attributes?.fan_modes ?? []) as string[];
    const modeLabel = (m: string) =>
      localize(m === "dry" ? "devices.coil_dry_mode_dry" : "devices.coil_dry_mode_fan_only", l);
    const modeInherit = localize("devices.coil_dry_mode_inherit", l, {
      value: modeLabel(this.coilDryModeGlobal),
    });
    const fanInherit = localize("devices.coil_dry_fan_mode_inherit", l, {
      value: this._globalFanModeLabel(l, id),
    });
    const ownMinutes = (device.coil_dry_minutes ?? 0) > 0;
    // Nothing runs for this device: its details would only be noise
    const runs = coilDry === "on" || (coilDry === "inherit" && this.coilDryEnabledGlobal);
    return html`<div class="group">
      <h4 class="group-title">
        ${localize("devices.group_coil_dry", l)}
        <rs-info-icon .text=${localize("devices.coil_dry_info", l)}></rs-info-icon>
      </h4>
      ${this._choice(
        localize("devices.group_coil_dry", l),
        [
          {
            value: "inherit",
            label: localize(
              this.coilDryEnabledGlobal
                ? "devices.coil_dry_inherit_on"
                : "devices.coil_dry_inherit_off",
              l,
            ),
          },
          { value: "on", label: localize("devices.coil_dry_on", l) },
          { value: "off", label: localize("devices.coil_dry_off", l) },
        ],
        coilDry,
        (v) => this._onCoilDryChange(id, v),
      )}
      ${
        coilDry === "inherit" && !this.coilDryEnabledGlobal
          ? html`<p class="note">${localize("devices.coil_dry_global_off_hint", l)}</p>`
          : nothing
      }
      ${
        runs
          ? html`<rs-field
                .label=${localize("devices.coil_dry_minutes", l)}
                .info=${localize("devices.coil_dry_minutes_info", l)}
              >
                ${this._choice(
                  localize("devices.coil_dry_minutes", l),
                  [
                    {
                      value: INHERIT,
                      label: localize("devices.coil_dry_mode_inherit", l, {
                        value: formatMinutes(this.coilDryMinutesGlobal, l),
                      }),
                    },
                    { value: "own", label: localize("devices.coil_dry_minutes_own", l) },
                  ],
                  ownMinutes ? "own" : INHERIT,
                  (v) =>
                    this._onCoilDryMinutesChange(id, v === "own" ? this.coilDryMinutesGlobal : 0),
                )}
              </rs-field>
              ${
                ownMinutes
                  ? html`<rs-number-field
                      .label=${localize("devices.coil_dry_minutes_own", l)}
                      suffix="min"
                      .min=${1}
                      .max=${60}
                      .value=${device.coil_dry_minutes ?? this.coilDryMinutesGlobal}
                      @value-changed=${(e: CustomEvent<{ value: number }>) =>
                        this._onCoilDryMinutesChange(id, e.detail.value)}
                    ></rs-number-field>`
                  : nothing
              }
              <rs-field
                .label=${localize("devices.coil_dry_mode", l)}
                .info=${localize("devices.coil_dry_mode_info", l)}
              >
                ${this._choice(
                  localize("devices.coil_dry_mode", l),
                  [
                    { value: INHERIT, label: modeInherit },
                    { value: "fan_only", label: modeLabel("fan_only") },
                    { value: "dry", label: modeLabel("dry") },
                  ],
                  device.coil_dry_mode || INHERIT,
                  (v) => this._onCoilDryModeChange(id, fromInherit(v)),
                )}
              </rs-field>
              ${
                device.coil_dry_mode === "dry"
                  ? html`<p class="note warn">
                      <ha-icon icon="mdi:alert-outline" aria-hidden="true"></ha-icon>
                      <span>${localize("coil_dry.mode_dry_warning", l)}</span>
                    </p>`
                  : nothing
              }
              <rs-field .info=${localize("devices.coil_dry_fan_mode_info", l)}>
                <ha-select
                  .label=${localize("devices.coil_dry_fan_mode", l)}
                  .value=${device.coil_dry_fan_mode || INHERIT}
                  .options=${[
                    { value: INHERIT, label: fanInherit },
                    { value: "__keep__", label: localize("devices.coil_dry_fan_mode_keep", l) },
                    ...fanModes.map((fm) => ({ value: fm, label: this._fanModeLabel(id, fm) })),
                  ]}
                  @selected=${(e: Event) =>
                    this._onCoilDryFanModeChange(id, fromInherit(getSelectValue(e)))}
                  @closed=${(e: Event) => e.stopPropagation()}
                  fixedMenuPosition
                >
                  <ha-list-item value=${INHERIT}>${fanInherit}</ha-list-item>
                  <ha-list-item value="__keep__"
                    >${localize("devices.coil_dry_fan_mode_keep", l)}</ha-list-item
                  >
                  ${fanModes.map(
                    (fm) =>
                      html`<ha-list-item value=${fm}>${this._fanModeLabel(id, fm)}</ha-list-item>`,
                  )}
                </ha-select>
              </rs-field>`
          : nothing
      }
    </div>`;
  }

  /**
   * Nameplate specs: three fuel slots (heat / aux heat / cool), each with an
   * active-for-pricing flag and its own rating fields directly below it
   * (AFUE/burner for a burning slot, capacities and SEER for a heat pump).
   * Legacy fuel_type/electric_type devices show their derived slots; the
   * first touch of a slot stores it and drops the legacy pair.
   */
  private _renderSpecsGroup(device: DeviceConfig) {
    const l = this.hass.language;
    const id = device.entity_id;
    const burning = (f: string) => f === "gas" || f === "oil" || f === "propane";

    // Grouped heads show the compressor group's shared specs (the exterior
    // unit's nameplate); the device's own stored values only fill gaps the
    // group does not carry yet. btu_head is never a group key, so the head
    // unit capacity always stays this device's own.
    const group = this._compressorGroupFor(id);
    const specs = this._effectiveSpecs(device, group);

    // Effective slots: stored three-slot values win, the legacy pair derives.
    const legacyFuel = specs.fuel_type ?? "";
    const legacyElectric = specs.electric_type ?? "";
    const heatFuel =
      specs.heat_fuel ||
      (legacyFuel === "dual_fuel"
        ? "gas"
        : burning(legacyFuel)
          ? legacyFuel
          : legacyElectric === "resistance"
            ? "resistance"
            : legacyFuel === "electric" || legacyElectric === "heat_pump"
              ? "heat_pump"
              : "");
    const heatFuelAux = specs.heat_fuel_aux || "";
    const coolFuel =
      specs.cool_fuel ||
      (legacyElectric === "resistance"
        ? ""
        : legacyFuel === "dual_fuel" || legacyFuel === "electric" || legacyElectric === "heat_pump"
          ? "heat_pump"
          : "");

    const heatOptions: { value: string; labelKey: TranslationKey }[] = [
      { value: "", labelKey: "devices.fuel_unknown" },
      { value: "heat_pump", labelKey: "devices.fuel_heat_pump" },
      { value: "resistance", labelKey: "devices.fuel_resistance" },
      { value: "gas", labelKey: "devices.fuel_gas" },
      { value: "oil", labelKey: "devices.fuel_oil" },
      { value: "propane", labelKey: "devices.fuel_propane" },
    ];
    // Cooling comes from a heat pump / AC only. Older gas/oil/propane
    // values can still sit in storage; no chip shows for them until the
    // user picks heat pump or blank.
    const coolOptions: { value: string; labelKey: TranslationKey }[] = [
      { value: "", labelKey: "devices.fuel_unknown" },
      { value: "heat_pump", labelKey: "devices.fuel_heat_pump_ac" },
    ];

    const fuelSlot = (
      key: "heat_fuel" | "heat_fuel_aux" | "cool_fuel",
      activeKey: "heat_active" | "heat_aux_active" | "cool_active",
      activeLabelKey: TranslationKey,
      labelKey: TranslationKey,
      value: string,
      options: { value: string; labelKey: TranslationKey }[],
      active: boolean,
    ) => html`
      <rs-field .label=${localize(labelKey, l)}>
        ${this._choice(
          localize(labelKey, l),
          options.map((o) => ({ value: o.value, label: localize(o.labelKey, l) })),
          value,
          (v) => this._onFuelSlotChange(id, key, v),
        )}
      </rs-field>
      ${
        value
          ? html`<rs-list-row
              switch
              wrap
              .heading=${localize(activeLabelKey, l)}
              .checked=${active}
              @toggle-changed=${(e: CustomEvent<boolean>) =>
                this._onSpecActiveChange(id, activeKey, e.detail)}
            ></rs-list-row>`
          : nothing
      }
    `;

    const num = (
      key:
        | "afue_pct"
        | "seer2"
        | "seer"
        | "btu_heating"
        | "btu_cooling"
        | "btu_head"
        | "low_temp_btu"
        | "cool_eta_pct",
      labelKey: TranslationKey,
      suffix: string,
      step: number,
      min: number,
      max: number,
    ) =>
      html`<rs-number-field
        allow-empty
        .hass=${this.hass}
        .label=${localize(labelKey, l)}
        suffix=${suffix}
        .step=${step}
        .min=${min}
        .max=${max}
        .value=${specs[key] ?? null}
        @value-changed=${(e: CustomEvent<{ value: number | null }>) =>
          this._onDeviceSpecChange(id, key, e.detail.value)}
      ></rs-number-field>`;

    const temp = (key: "low_temp_point_c" | "min_operating_temp_c", labelKey: TranslationKey) =>
      html`<rs-number-field
        allow-empty
        .hass=${this.hass}
        kind="temperature"
        .label=${localize(labelKey, l)}
        .min=${-40}
        .max=${40}
        .value=${specs[key] ?? null}
        @value-changed=${(e: CustomEvent<{ value: number | null }>) =>
          this._onDeviceSpecChange(id, key, e.detail.value)}
      ></rs-number-field>`;

    const enumChoice = (
      key: "inverter_type" | "burner_stages",
      labelKey: TranslationKey,
      options: { value: string; labelKey: TranslationKey }[],
      value: string,
    ) =>
      html`<rs-field .label=${localize(labelKey, l)}>
        ${this._choice(
          localize(labelKey, l),
          options.map((o) => ({ value: o.value, label: localize(o.labelKey, l) })),
          value,
          (v) => this._onEnumSpecChange(id, key, v),
        )}
      </rs-field>`;

    const heatPumpHeat = heatFuel === "heat_pump" || heatFuelAux === "heat_pump";
    const heatPumpCool = coolFuel === "heat_pump";
    const showHpSpecs = heatPumpHeat || heatPumpCool;

    // Rating fields render under the slot that selected them. Fields that
    // exist once (AFUE, SEER, inverter type) claim the first slot that
    // needs them, in heat, aux, cool order, so each still appears once.
    const heatIsHp = heatFuel === "heat_pump";
    const auxIsHp = heatFuelAux === "heat_pump";
    const afueAtHeat = burning(heatFuel);
    const afueAtAux = !afueAtHeat && burning(heatFuelAux);
    const seerAtHeat = heatIsHp;
    const seerAtAux = !heatIsHp && auxIsHp;
    const seerAtCool = !heatIsHp && !auxIsHp && heatPumpCool;
    const showMinOp = heatPumpHeat || !!heatFuelAux;
    const minOpAtHeat = heatIsHp && showMinOp;
    const minOpAtAux = !heatIsHp && showMinOp && !!heatFuelAux;

    const afueFields = () => html`
      ${num("afue_pct", "devices.afue_pct", "%", 0.5, 40, 100)}
      ${enumChoice(
        "burner_stages",
        "devices.burner_stages",
        [
          { value: "", labelKey: "devices.burner_unknown" },
          { value: "single_stage", labelKey: "devices.burner_single" },
          { value: "two_stage", labelKey: "devices.burner_two" },
          { value: "modulating", labelKey: "devices.burner_modulating" },
        ],
        specs.burner_stages ?? "",
      )}
    `;
    const seerFields = () => html`
      ${num("seer2", "devices.seer2", "", 0.1, 1, 40)}${num("seer", "devices.seer", "", 0.1, 1, 40)}
    `;
    const inverterField = () =>
      enumChoice(
        "inverter_type",
        "devices.inverter_type",
        [
          { value: "", labelKey: "devices.inverter_type_unknown" },
          { value: "inverter", labelKey: "devices.inverter_type_inverter" },
          {
            value: "fixed_speed",
            labelKey: "devices.inverter_type_fixed_speed",
          },
          { value: "dual_stage", labelKey: "devices.inverter_type_dual_stage" },
        ],
        specs.inverter_type ?? "",
      );
    const heatingCapacityFields = () => html`
      ${num("btu_heating", "devices.btu_heating", "BTU/h", 500, 1000, 200000)}
      ${num("low_temp_btu", "devices.low_temp_btu", "BTU/h", 500, 1000, 200000)}
      ${temp("low_temp_point_c", "devices.low_temp_point")}
    `;

    return html`<div class="group">
      <h4 class="group-title">${localize("devices.group_specs", l)}</h4>
      <p class="note">${localize("devices.specs_hint", l)}</p>
      ${
        showHpSpecs
          ? html`
              <h5 class="specs-subhead">${localize("devices.specs_head_unit", l)}</h5>
              ${num("btu_head", "devices.btu_head", "BTU/h", 500, 1000, 200000)}
              <hr class="specs-separator" />
              <h5 class="specs-subhead">${localize("devices.specs_exterior_unit", l)}</h5>
            `
          : nothing
      }
      ${
        group
          ? html`<p class="note">
              ${localize("devices.shared_compressor_note", l, {
                group: group.name || group.id,
              })}
            </p>`
          : nothing
      }
      ${fuelSlot(
        "heat_fuel",
        "heat_active",
        "devices.heat_active",
        "devices.heat_fuel",
        heatFuel,
        heatOptions,
        specs.heat_active !== false,
      )}
      ${afueAtHeat ? afueFields() : nothing} ${seerAtHeat ? seerFields() : nothing}
      ${heatIsHp ? heatingCapacityFields() : nothing}
      ${minOpAtHeat ? temp("min_operating_temp_c", "devices.min_operating_temp") : nothing}
      ${seerAtHeat ? inverterField() : nothing}
      ${fuelSlot(
        "heat_fuel_aux",
        "heat_aux_active",
        "devices.heat_aux_active",
        "devices.heat_fuel_aux",
        heatFuelAux,
        heatOptions,
        specs.heat_aux_active !== false,
      )}
      ${afueAtAux ? afueFields() : nothing} ${seerAtAux ? seerFields() : nothing}
      ${seerAtAux ? heatingCapacityFields() : nothing}
      ${minOpAtAux ? temp("min_operating_temp_c", "devices.min_operating_temp") : nothing}
      ${seerAtAux ? inverterField() : nothing}
      ${fuelSlot(
        "cool_fuel",
        "cool_active",
        "devices.cool_active",
        "devices.cool_fuel",
        coolFuel,
        coolOptions,
        specs.cool_active !== false,
      )}
      ${heatPumpCool ? num("btu_cooling", "devices.btu_cooling", "BTU/h", 500, 1000, 200000) : nothing}
      ${seerAtCool ? seerFields() : nothing} ${seerAtCool ? inverterField() : nothing}
      ${burning(coolFuel) ? num("cool_eta_pct", "devices.cool_eta_pct", "%", 1, 1, 200) : nothing}
    </div>`;
  }

  /** The compressor group this head unit belongs to, if any (shared outdoor unit). */
  private _compressorGroupFor(entityId: string): CompressorGroup | undefined {
    return this.compressorGroups.find((g) => g.members.includes(entityId));
  }

  /** Device view with the group's shared specs overlaid (device values fill gaps). */
  private _effectiveSpecs(device: DeviceConfig, group?: CompressorGroup): DeviceConfig {
    if (!group) return device;
    const shared: Record<string, unknown> = {};
    const groupRecord = group as unknown as Record<string, unknown>;
    for (const key of COMPRESSOR_SPEC_KEYS) {
      const value = groupRecord[key];
      if (value !== undefined && value !== null && value !== "") shared[key] = value;
    }
    return { ...device, ...shared } as DeviceConfig;
  }

  /** Route one shared-spec edit to the compressor group instead of the device. */
  private _updateGroupSpec(
    group: CompressorGroup,
    mutate: (updated: Record<string, unknown>) => void,
  ) {
    const updated = { ...group } as unknown as Record<string, unknown>;
    mutate(updated);
    this.dispatchEvent(
      new CustomEvent("compressor-group-changed", {
        detail: {
          compressorGroups: this.compressorGroups.map((g) =>
            g.id === group.id ? (updated as unknown as CompressorGroup) : g,
          ),
        },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _onFuelSlotChange(
    entityId: string,
    key: "heat_fuel" | "heat_fuel_aux" | "cool_fuel",
    value: string,
  ) {
    const activeKey =
      key === "heat_fuel"
        ? "heat_active"
        : key === "heat_fuel_aux"
          ? "heat_aux_active"
          : "cool_active";
    const group = this._compressorGroupFor(entityId);
    if (group) {
      this._updateGroupSpec(group, (updated) => {
        if (value === "") {
          delete updated[key];
          delete updated[activeKey];
          // Blank must stick too: drop the legacy pair or slot derivation
          // restores the cleared slot from it.
          delete updated.fuel_type;
          delete updated.electric_type;
        } else {
          updated[key] = value;
          // The stored slot is authoritative now; the legacy pair would
          // otherwise keep deriving the untouched slots behind it.
          delete updated.fuel_type;
          delete updated.electric_type;
        }
      });
      return;
    }
    this._fireDeviceChanged(
      this.devices.map((d) => {
        if (d.entity_id !== entityId) return d;
        const updated = { ...d } as Record<string, unknown>;
        if (value === "") {
          delete updated[key];
          delete updated[activeKey];
          // Blank must stick too: drop the legacy pair or slot derivation
          // restores the cleared slot from it.
          delete updated.fuel_type;
          delete updated.electric_type;
        } else {
          updated[key] = value;
          // The stored slot is authoritative now; the legacy pair would
          // otherwise keep deriving the untouched slots behind it.
          delete updated.fuel_type;
          delete updated.electric_type;
        }
        return updated as unknown as DeviceConfig;
      }),
    );
  }

  private _onSpecActiveChange(
    entityId: string,
    key: "heat_active" | "heat_aux_active" | "cool_active",
    checked: boolean,
  ) {
    const group = this._compressorGroupFor(entityId);
    if (group) {
      this._updateGroupSpec(group, (updated) => {
        updated[key] = checked;
      });
      return;
    }
    this._fireDeviceChanged(
      this.devices.map((d) => {
        if (d.entity_id !== entityId) return d;
        const updated = { ...d } as Record<string, unknown>;
        updated[key] = checked;
        return updated as unknown as DeviceConfig;
      }),
    );
  }

  private _onEnumSpecChange(entityId: string, key: string, value: string) {
    const group = this._compressorGroupFor(entityId);
    if (group) {
      this._updateGroupSpec(group, (updated) => {
        if (value === "") delete updated[key];
        else updated[key] = value;
      });
      return;
    }
    this._fireDeviceChanged(
      this.devices.map((d) => {
        if (d.entity_id !== entityId) return d;
        const updated = { ...d } as Record<string, unknown>;
        if (value === "") delete updated[key];
        else updated[key] = value;
        return updated as unknown as DeviceConfig;
      }),
    );
  }

  private _onDeviceSpecChange(entityId: string, key: string, value: number | null) {
    // btu_head is the one per-head-unit spec; every other numeric spec
    // belongs to the shared exterior unit when the device is grouped.
    const group = key === "btu_head" ? undefined : this._compressorGroupFor(entityId);
    if (group) {
      this._updateGroupSpec(group, (updated) => {
        if (value === null || value === undefined || Number.isNaN(value)) delete updated[key];
        else updated[key] = value;
      });
      return;
    }
    this._fireDeviceChanged(
      this.devices.map((d) => {
        if (d.entity_id !== entityId) return d;
        const updated = { ...d } as Record<string, unknown>;
        if (value === null || value === undefined || Number.isNaN(value)) delete updated[key];
        else updated[key] = value;
        return updated as unknown as DeviceConfig;
      }),
    );
  }

  /** A fan speed as Home Assistant names it for this device ("low" → "Niedrig"). */
  private _fanModeLabel(entityId: string, mode: string): string {
    return fanModeLabel(this.hass, mode, this.hass.states[entityId]);
  }

  /** Removing drops the device's own settings, so it asks once. */
  private _renderRemove(device: DeviceConfig) {
    const l = this.hass.language;
    const id = device.entity_id;
    return html`<rs-list-row
        class="remove"
        clickable
        variant="danger"
        icon="mdi:minus-circle-outline"
        .heading=${localize("detail.devices.remove", l)}
        @row-click=${() => {
          this._confirmRemove = id;
        }}
      ></rs-list-row>
      <rs-confirm-dialog
        .open=${this._confirmRemove === id}
        icon="mdi:minus-circle-outline"
        .heading=${localize("detail.devices.remove", l)}
        .message=${localize("detail.devices.remove_confirm", l, { name: this._name(id) })}
        .confirmLabel=${localize("detail.devices.remove_action", l)}
        @cancel=${() => {
          this._confirmRemove = "";
        }}
        @confirm=${() => this._removeDevice(id)}
      ></rs-confirm-dialog>`;
  }

  private _openDetail(entityId: string) {
    this._selectedForEdit = entityId;
    this._confirmRemove = "";
    this._detailOpen = true;
  }

  private _onBack = () => {
    this._returnFocus = this._selectedForEdit;
    this._confirmRemove = "";
    this._detailOpen = false;
  };

  // ---- Event handlers ----

  private _detectClimateType(entityId: string): "thermostat" | "ac" {
    const state = this.hass.states[entityId];
    const modes = (state?.attributes?.hvac_modes ?? []) as string[];
    // Only explicit heat/cool modes count. "auto" is ambiguous (device self-regulates)
    // and should not influence the initial classification. User can override manually.
    const canCool = modes.some((m) => ["cool", "heat_cool"].includes(m));
    if (canCool) return "ac";
    return "thermostat";
  }

  /** Adds a climate entity with its detected type and opens its settings. */
  private _addDevice(entityId: string) {
    if (this.devices.some((d) => d.entity_id === entityId)) return;
    const type: DeviceType = this._detectClimateType(entityId) === "thermostat" ? "trv" : "ac";
    this._focusAdded = entityId;
    this._fireDeviceChanged([...this.devices, { entity_id: entityId, type, role: "auto" }]);
    this._selectedForEdit = entityId;
    this._confirmRemove = "";
    this._detailOpen = true;
  }

  private _removeDevice(entityId: string) {
    this._confirmRemove = "";
    this._returnFocus = LIST_FOCUS;
    this._fireDeviceChanged(this.devices.filter((d) => d.entity_id !== entityId));
  }

  private _onDeviceTypeChange(entityId: string, deviceType: DeviceType) {
    const newDevices = this.devices.map((d) => {
      if (d.entity_id !== entityId) return d;
      const updated: DeviceConfig = { ...d, type: deviceType };
      // idle_action="low" is TRV-only; the backend schema rejects it for ACs.
      // Reset when switching to AC so the next save does not fail.
      if (deviceType === "ac" && updated.idle_action === "low") {
        updated.idle_action = "off";
      }
      // coil_dry="on" is AC-only (no evaporator coil on a TRV); the backend
      // schema rejects it. Reset when switching to TRV so the next save does not fail.
      if (deviceType === "trv" && updated.coil_dry === "on") {
        updated.coil_dry = "inherit";
      }
      // Direct valve control is TRV-only; the backend schema rejects it for ACs.
      if (deviceType === "ac") {
        delete updated.valve_opening_entity;
        delete updated.valve_closing_entity;
        delete updated.valve_closing_mode;
      }
      return updated;
    });
    this._fireDeviceChanged(newDevices);
  }

  private _onValveProtectionExcludeToggle(entityId: string, excluded: boolean) {
    this.dispatchEvent(
      new CustomEvent("valve-protection-exclude-toggle", {
        detail: { entityId, excluded },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _onIdleActionChange(entityId: string, idleAction: string): void {
    const newDevices = this.devices.map((d) => {
      if (d.entity_id !== entityId) return d;
      const updated = { ...d, idle_action: idleAction as "off" | "fan_only" | "setback" | "low" };
      if (idleAction === "fan_only" && !d.idle_fan_mode) {
        updated.idle_fan_mode = "low";
      }
      return updated;
    });
    this._fireDeviceChanged(newDevices);
  }

  private _onSetbackAutoOffChange(entityId: string, enabled: boolean): void {
    const newDevices = this.devices.map((d) => {
      if (d.entity_id !== entityId) return d;
      const updated = { ...d };
      if (enabled) updated.setback_auto_off = true;
      else delete updated.setback_auto_off;
      return updated;
    });
    this._fireDeviceChanged(newDevices);
  }

  private _onIdleFanModeChange(entityId: string, fanMode: string): void {
    const newDevices = this.devices.map((d) =>
      d.entity_id === entityId ? { ...d, idle_fan_mode: fanMode } : d,
    );
    this._fireDeviceChanged(newDevices);
  }

  private _onSetpointModeChange(entityId: string, mode: string): void {
    const newDevices = this.devices.map((d) =>
      d.entity_id === entityId ? { ...d, setpoint_mode: mode as "proportional" | "direct" } : d,
    );
    this._fireDeviceChanged(newDevices);
  }

  private _onSetpointOffsetChange(entityId: string, value: number): void {
    const celsius = Math.max(-5, Math.min(5, Math.round(value * 100) / 100));
    this._fireDeviceChanged(
      this.devices.map((d) => (d.entity_id === entityId ? { ...d, setpoint_offset: celsius } : d)),
    );
  }

  /** Global fan mode as shown in the inherit option ("" means keep current). */
  private _globalFanModeLabel(lang: string, entityId: string): string {
    return this.coilDryFanModeGlobal === ""
      ? localize("devices.coil_dry_fan_mode_keep", lang)
      : this._fanModeLabel(entityId, this.coilDryFanModeGlobal);
  }

  private _onCoilDryChange(entityId: string, value: string) {
    this._fireDeviceChanged(
      this.devices.map((d) =>
        d.entity_id === entityId ? { ...d, coil_dry: value as "inherit" | "on" | "off" } : d,
      ),
    );
  }

  private _onCoilDryMinutesChange(entityId: string, minutes: number) {
    this._fireDeviceChanged(
      this.devices.map((d) => (d.entity_id === entityId ? { ...d, coil_dry_minutes: minutes } : d)),
    );
  }

  private _onCoilDryModeChange(entityId: string, value: string) {
    this._fireDeviceChanged(
      this.devices.map((d) =>
        d.entity_id === entityId ? { ...d, coil_dry_mode: value as "" | "fan_only" | "dry" } : d,
      ),
    );
  }

  private _onCoilDryFanModeChange(entityId: string, value: string) {
    this._fireDeviceChanged(
      this.devices.map((d) => (d.entity_id === entityId ? { ...d, coil_dry_fan_mode: value } : d)),
    );
  }

  /** Valve number entities of the TRV's own device (opening/closing degree live there). */
  private _deviceNumberEntities(entityId: string): string[] {
    const deviceId = this.hass.entities?.[entityId]?.device_id;
    if (!deviceId) return [];
    const numbers = Object.values(this.hass.entities)
      .filter((e) => e.device_id === deviceId && e.entity_id.startsWith("number."))
      .map((e) => e.entity_id);
    // Not every number of a TRV is a valve degree (calibration, external temperature input);
    // renamed or translated entity ids fall back to all numbers of the device
    const valve = numbers.filter((eid) => /valve|opening|closing|ventil|vanne/.test(eid));
    return valve.length ? valve : numbers;
  }

  /** Opening and closing degree of the device, recognised by name (Zigbee2MQTT: *_valve_opening_degree). */
  private _detectValvePair(numbers: string[]): [string, string] | null {
    for (const opening of numbers) {
      if (!opening.includes("opening")) continue;
      const closing = opening.replace(/opening/g, "closing");
      if (numbers.includes(closing)) return [opening, closing];
    }
    return null;
  }

  private _onValveToggle(entityId: string, pair: [string, string] | null): void {
    this._fireDeviceChanged(
      this.devices.map((d) => {
        if (d.entity_id !== entityId) return d;
        const updated = { ...d };
        delete updated.valve_opening_entity;
        delete updated.valve_closing_entity;
        delete updated.valve_closing_mode;
        if (pair) [updated.valve_opening_entity, updated.valve_closing_entity] = pair;
        return updated;
      }),
    );
  }

  private _onValveOpeningChange(entityId: string, value: string, deviceNumbers: string[]): void {
    // The closing degree sits next to the opening degree (Zigbee2MQTT: *_valve_closing_degree)
    const sibling = value.replace(/opening/g, "closing");
    const closing = sibling !== value && deviceNumbers.includes(sibling) ? sibling : "";
    this._fireDeviceChanged(
      this.devices.map((d) => {
        if (d.entity_id !== entityId) return d;
        const updated = { ...d };
        if (!value) {
          delete updated.valve_opening_entity;
          delete updated.valve_closing_entity;
          delete updated.valve_closing_mode;
          return updated;
        }
        updated.valve_opening_entity = value;
        if (!updated.valve_closing_entity && closing) updated.valve_closing_entity = closing;
        return updated;
      }),
    );
  }

  private _onValveClosingChange(entityId: string, value: string): void {
    this._fireDeviceChanged(
      this.devices.map((d) => {
        if (d.entity_id !== entityId) return d;
        const updated = { ...d };
        if (value) updated.valve_closing_entity = value;
        else delete updated.valve_closing_entity;
        return updated;
      }),
    );
  }

  private _onValveClosingModeChange(entityId: string, value: string): void {
    const current = this.devices.find((d) => d.entity_id === entityId)?.valve_closing_mode;
    if (value !== "closing_degree" && value !== "idle_opening") return;
    if (value === (current ?? "closing_degree")) return;
    this._fireDeviceChanged(
      this.devices.map((d) => {
        if (d.entity_id !== entityId) return d;
        const updated = { ...d };
        // The default stays unstored, so devices of everyone else keep their saved form
        if (value === "idle_opening") updated.valve_closing_mode = "idle_opening";
        else delete updated.valve_closing_mode;
        return updated;
      }),
    );
  }

  private _onHeatingSystemTypeChange(value: string) {
    this._showBoostHint = true;
    const newDevices = this.devices.map((d) =>
      d.type === "trv" ? { ...d, heating_system_type: value } : d,
    );
    this._fireDeviceChanged(newDevices);
  }

  private _fireDeviceChanged(devices: DeviceConfig[]) {
    this.dispatchEvent(
      new CustomEvent("device-changed", {
        detail: { devices },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _entityFilter = (entity: { entity_id: string }): boolean => {
    const id = entity.entity_id;
    const idAfterDot = id.substring(id.indexOf(".") + 1);
    if (idAfterDot.startsWith("thermalaccountant_")) return false;
    if (this.devices.some((d) => d.entity_id === id)) return false;
    return id.startsWith("climate.");
  };

  private _onEntityPicked(e: CustomEvent) {
    const entityId = e.detail?.value as string;
    const picker = e.target as HTMLElement & { value: string };
    picker.value = "";
    if (!entityId || !entityId.startsWith("climate.")) return;
    this._addDevice(entityId);
  }
}
declare global {
  interface HTMLElementTagNameMap {
    "rs-device-section": RsDeviceSection;
  }
}
