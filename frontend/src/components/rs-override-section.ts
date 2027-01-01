import { LitElement, html, css, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import type { HomeAssistant, RoomConfig, ClimateMode, OverrideType } from "../types";
import { localize } from "../utils/localize";
import { errorText } from "../utils/errors";
import { tokens } from "../styles/tokens";
import { tempRowStyles } from "../styles/temp-row-styles";
import { tempRow } from "./shared/temp-row";
import {
  NO_OVERRIDE,
  OVERRIDE_DURATIONS_H,
  OVERRIDE_PERMANENT_H,
  QUICK_OVERRIDE_FALLBACK_H,
  holdChoice,
  holdMinutes,
  isInvalidBand,
  liveOverride,
  overrideBand,
  overrideSetMessage,
  type EffectiveOverride,
  type HoldChoice,
} from "../utils/override";
import { formatClock, scheduleNextChange } from "../utils/room-state";
import { formatHours } from "../utils/format";
import { serverNow } from "../utils/server-clock";
import type { RsSegmentOption } from "./shared/rs-segmented";
import "./shared/rs-segmented";

type Choice = "schedule" | OverrideType;
const AUTO = "auto";
const PERMANENT = "perm";
/** How long an optimistic state waits for the poll to confirm it. */
const OPTIMISTIC_TIMEOUT_MS = 15000;

/**
 * Temporary override of a room: schedule (no override), comfort, eco or a custom band, then
 * how long. Picking a type arms it; the "For how long?" row is always visible and holds the
 * room's default stickiness (`device_override_hold_minutes`), which also governs how long a
 * change made on the device or its remote sticks. Changing a duration saves it as the default;
 * the confirm button sends the armed override with it. Tapping the armed type again puts it
 * away. Shows the user's choice at once (optimistic) and fires `override-state` with the
 * effective override whenever that changes, so the hero can show it before the poll confirms.
 */
@customElement("rs-override-section")
export class RsOverrideSection extends LitElement {
  @property({ attribute: false }) public hass!: HomeAssistant;
  @property({ attribute: false }) public config!: RoomConfig;
  @property() public climateMode: ClimateMode = "auto";
  @property({ type: Number }) public comfortHeat = 21.0;
  @property({ type: Number }) public comfortCool = 24.0;
  @property({ type: Number }) public ecoHeat = 17.0;
  @property({ type: Number }) public ecoCool = 27.0;
  @property() public language = "en";
  /** Climate control is off for this room: ThermalAccountant sends nothing, an override would not act. */
  @property({ type: Boolean }) public disabled = false;
  /** Stored default hold (minutes; null = until the next schedule change, 0 = permanent). */
  @property({ type: Number }) public deviceOverrideHold: number | null = null;

  @state() private _overridePending: OverrideType | null = null;
  @state() private _overrideCustomHeat = 21;
  @state() private _overrideCustomCool = 24;
  @state() private _overrideError = "";
  /** Local hold choice awaiting the save confirmation; null = follow the stored value. */
  @state() private _holdSel: HoldChoice | null = null;
  @state() private _optimisticOverride: Omit<EffectiveOverride, "active"> | null = null;
  @state() private _optimisticClear = false;
  private _optimisticSince = 0;
  private _lastFired = "";

  static styles = [
    tokens,
    tempRowStyles,
    css`
      :host {
        display: block;
      }

      .qlabel {
        font-size: var(--rs-font-sm);
        color: var(--secondary-text-color);
        margin: var(--rs-space-4) 0 6px;
      }

      .qlabel:first-child {
        margin-top: 0;
      }

      .custom {
        margin-top: var(--rs-space-1);
      }

      .note {
        margin-top: var(--rs-space-2);
        font-size: var(--rs-font-sm);
        color: var(--secondary-text-color);
      }

      .error {
        color: var(--rs-err-text);
        font-size: var(--rs-font-sm);
        margin-top: var(--rs-space-2);
      }

      .actions {
        margin-top: var(--rs-space-3);
      }

      .apply {
        display: inline-flex;
        align-items: center;
        gap: var(--rs-space-2);
        min-height: var(--rs-touch);
        background: var(--primary-color);
        color: var(--text-primary-color, #fff);
        border: none;
        border-radius: var(--rs-radius-sm);
        padding: var(--rs-space-2) var(--rs-space-5);
        font-size: var(--rs-font-md);
        cursor: pointer;
      }

      .apply:disabled {
        opacity: 0.5;
        cursor: default;
      }
    `,
  ];

  updated(changedProps: Map<string, unknown>) {
    // The save landed: the stored value is the selection now.
    if (
      changedProps.has("deviceOverrideHold") &&
      this._holdSel !== null &&
      holdChoice(this.deviceOverrideHold) === this._holdSel
    ) {
      this._holdSel = null;
    }
    // Clear optimistic state once server data catches up (or never will).
    if (changedProps.has("config") && this.config?.live) {
      const live = this.config.live;
      const expired = Date.now() - this._optimisticSince > OPTIMISTIC_TIMEOUT_MS;
      if (
        this._optimisticOverride &&
        ((live.override_active && live.override_type === this._optimisticOverride.type) || expired)
      ) {
        this._optimisticOverride = null;
      }
      if (this._optimisticClear && (!live.override_active || expired)) {
        this._optimisticClear = false;
      }
    }
    const effective = this.getEffectiveOverride();
    const key = JSON.stringify(effective);
    if (key !== this._lastFired) {
      this._lastFired = key;
      this.dispatchEvent(
        new CustomEvent<EffectiveOverride>("override-state", {
          detail: effective,
          bubbles: true,
          composed: true,
        }),
      );
    }
  }

  /** Effective override state: optimistic clear > optimistic set > server data. */
  getEffectiveOverride(): EffectiveOverride {
    if (this._optimisticClear) return NO_OVERRIDE;
    if (this._optimisticOverride) return { active: true, ...this._optimisticOverride };
    return liveOverride(this.config?.live);
  }

  render() {
    const l = this.language;
    const ov = this.getEffectiveOverride();
    const value: Choice = this._overridePending ?? (ov.active && ov.type ? ov.type : "schedule");
    const hasSchedule = (this.config?.schedules ?? []).some((s) => !!s.entity_id);
    const disabled = this.disabled && !this._overridePending;
    // With control off a running override must still be endable: "schedule" stays usable
    const locked = (v: string) => disabled && (v !== "schedule" || !ov.active);
    const options: RsSegmentOption[] = [
      {
        value: "schedule",
        label: localize(hasSchedule ? "card.quick.schedule" : "card.quick.normal", l),
        icon: hasSchedule ? "mdi:calendar-clock" : "mdi:home-thermometer-outline",
      },
      { value: "boost", label: localize("override.comfort", l), icon: "mdi:sofa" },
      { value: "eco", label: localize("override.eco", l), icon: "mdi:leaf" },
      { value: "custom", label: localize("override.custom", l), icon: "mdi:thermometer" },
    ].map((o) => ({ ...o, disabled: locked(o.value) }));

    return html`
      <div class="qlabel">${localize("detail.override.label", l)}</div>
      <rs-segmented
        reselect
        .label=${localize("detail.override.label", l)}
        .options=${options}
        .value=${value}
        @value-changed=${this._onChoice}
      ></rs-segmented>
      ${disabled ? html`<div class="note">${localize("detail.override.control_off", l)}</div>` : nothing}
      ${this._overridePending === "custom" ? this._renderCustomInputs() : nothing}
      ${this._renderHold()}
      ${
        this._overridePending
          ? html`<div class="actions">
              <button
                class="apply"
                ?disabled=${this.disabled}
                @click=${this._onConfirm}
              >
                ${localize("detail.override.apply", l)}
              </button>
            </div>`
          : nothing
      }
      <div class="error" role="alert">${this._overrideError}</div>
    `;
  }

  /**
   * The always-visible "For how long?" row: the room's default stickiness. It sends armed
   * overrides and decides how long a change made on the device or its remote holds.
   * Picking a duration saves it.
   */
  private _renderHold() {
    const l = this.language;
    const next = this._nextChange();
    const sel = this._holdChoice();
    const options: RsSegmentOption[] = [];
    if (next != null) {
      options.push({
        value: AUTO,
        label: localize("detail.override.until_change", l, { time: formatClock(next) }),
      });
    }
    for (const h of OVERRIDE_DURATIONS_H) {
      options.push({ value: String(h), label: formatHours(h, l) });
    }
    options.push({ value: PERMANENT, label: localize("hero.permanent", l) });
    return html`
      <div class="qlabel">${localize("detail.override.duration", l)}</div>
      <rs-segmented
        size="sm"
        wrap
        .label=${localize("detail.override.duration", l)}
        .options=${options}
        .value=${String(sel)}
        @value-changed=${this._onHoldPick}
      ></rs-segmented>
    `;
  }

  /** The selection shown: an unsaved pick, else the stored default. */
  private _holdChoice(): HoldChoice {
    return this._holdSel ?? holdChoice(this.deviceOverrideHold);
  }

  private _renderCustomInputs() {
    const row = (
      labelKey: "override.heat_to" | "override.cool_above" | "override.target",
      heat: boolean,
    ) =>
      tempRow({
        hass: this.hass,
        side: heat ? "heat" : "cool",
        label: localize(labelKey, this.language),
        celsius: heat ? this._overrideCustomHeat : this._overrideCustomCool,
        onChange: (c) => {
          if (heat) this._overrideCustomHeat = c;
          else this._overrideCustomCool = c;
        },
      });
    if (this.climateMode === "heat_only")
      return html`<div class="custom">${row("override.target", true)}</div>`;
    if (this.climateMode === "cool_only")
      return html`<div class="custom">${row("override.target", false)}</div>`;
    return html`<div class="custom">
      ${row("override.heat_to", true)} ${row("override.cool_above", false)}
    </div>`;
  }

  /** Next change of the active schedule, if the room has one and it lies ahead. */
  private _nextChange(): number | null {
    const next = scheduleNextChange(this.config, this.hass?.states);
    return next != null && next > serverNow() / 1000 ? next : null;
  }

  private _onChoice(e: CustomEvent<{ value: Choice }>): void {
    e.stopPropagation();
    const choice = e.detail.value;
    this._overrideError = "";
    // A second tap on the armed type puts it away again
    if (choice !== "schedule" && choice === this._overridePending) {
      this._overridePending = null;
      return;
    }
    if (choice === "schedule") {
      this._overridePending = null;
      if (this.getEffectiveOverride().active) this._onClearOverride();
      return;
    }
    this._overridePending = choice;
    if (choice === "custom") {
      const ov = this.getEffectiveOverride();
      this._overrideCustomHeat =
        ov.type === "custom" && ov.heat != null ? ov.heat : this.comfortHeat;
      this._overrideCustomCool =
        ov.type === "custom" && ov.cool != null ? ov.cool : this.comfortCool;
    }
  }

  /** Picking a duration saves it as the room's default hold and selects it for confirmation. */
  private _onHoldPick(e: CustomEvent<{ value: string }>): void {
    e.stopPropagation();
    const v = e.detail.value;
    const choice: HoldChoice = v === AUTO || v === PERMANENT ? (v as HoldChoice) : Number(v);
    if (choice === this._holdChoice()) return;
    this._holdSel = choice;
    this._overrideError = "";
    this.dispatchEvent(
      new CustomEvent("hold-changed", {
        detail: { value: holdMinutes(choice) },
        bubbles: true,
        composed: true,
      }),
    );
  }

  /** The armed override goes out with the selected hold. */
  private _onConfirm(): void {
    if (!this._overridePending) return;
    const sel = this._holdChoice();
    if (sel === AUTO) this._onOverrideActivate(QUICK_OVERRIDE_FALLBACK_H, true);
    else if (sel === PERMANENT) this._onOverrideActivate(OVERRIDE_PERMANENT_H);
    else this._onOverrideActivate(sel);
  }

  private async _onOverrideActivate(hours: number, untilScheduleChange = false): Promise<void> {
    if (!this._overridePending || !this.config) return;

    const pendingType = this._overridePending;
    const custom = { heat: this._overrideCustomHeat, cool: this._overrideCustomCool };
    const { heat, cool } = overrideBand(
      pendingType,
      this.climateMode,
      {
        comfortHeat: this.comfortHeat,
        comfortCool: this.comfortCool,
        ecoHeat: this.ecoHeat,
        ecoCool: this.ecoCool,
      },
      custom,
    );
    if (isInvalidBand(heat, cool)) {
      this._overrideError = localize("override.invalid_band", this.language);
      return;
    }
    const nowS = serverNow() / 1000;
    const next = untilScheduleChange ? this._nextChange() : null;
    const until = next ?? (hours > 0 ? nowS + hours * 3600 : null);
    const previous = this._optimisticOverride;
    this._optimisticOverride = { type: pendingType, heat, cool, until };
    this._optimisticSince = Date.now();
    this._optimisticClear = false;
    this._overridePending = null;
    this._overrideError = "";
    const msg = overrideSetMessage(
      this.config.area_id,
      pendingType,
      hours,
      this.climateMode,
      custom,
      untilScheduleChange,
    );
    try {
      await this.hass.callWS(msg);
      this._fireRoomUpdated();
    } catch (err) {
      this._optimisticOverride = previous;
      this._overrideError = errorText(
        err,
        localize("override.error_set", this.language),
        this.language,
      );
      // eslint-disable-next-line no-console
      console.error("Override set failed:", err);
    }
  }

  private async _onClearOverride(): Promise<void> {
    if (!this.config) return;

    this._optimisticClear = true;
    this._optimisticSince = Date.now();
    this._optimisticOverride = null;
    this._overrideError = "";

    try {
      await this.hass.callWS({
        type: "thermalaccountant/override/clear",
        area_id: this.config.area_id,
      });
      this._fireRoomUpdated();
    } catch (err) {
      this._optimisticClear = false;
      this._overrideError = errorText(
        err,
        localize("override.error_clear", this.language),
        this.language,
      );
      // eslint-disable-next-line no-console
      console.error("Override clear failed:", err);
    }
  }

  private _fireRoomUpdated(): void {
    this.dispatchEvent(new CustomEvent("room-updated", { bubbles: true, composed: true }));
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "rs-override-section": RsOverrideSection;
  }
}
