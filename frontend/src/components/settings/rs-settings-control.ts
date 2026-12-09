/**
 * rs-settings-control – Control settings: mode, thresholds, prediction.
 *
 * There is no comfort-vs-efficiency slider: preference lives in the
 * electricity-price participation switches (Settings -> Price) and the price
 * limits there (bounds, max swing, max coast/pre-charge time). The room's
 * per-device pre-heat switch stays the only timing kill.
 */
import { html, css } from "lit";
import { RsSettingsBase } from "./rs-settings-base";
import "../shared/rs-number-field";
import { customElement, property } from "lit/decorators.js";
import type { HomeAssistant } from "../../types";
import { localize } from "../../utils/localize";
import "../shared/rs-segmented";

@customElement("rs-settings-control")
export class RsSettingsControl extends RsSettingsBase {
  @property({ attribute: false }) public hass!: HomeAssistant;
  @property({ type: String }) public controlMode: "mpc" | "bangbang" = "mpc";
  @property({ type: Number }) public outdoorCoolingMin = 16;
  @property({ type: Number }) public outdoorHeatingMax = 22;
  @property({ type: Boolean }) public predictionEnabled = true;
  @property({ type: Boolean }) public activityLogEnabled = false;
  @property({ type: String }) public scheduleOffAction: "eco" | "off" = "eco";

  render() {
    const l = this.hass.language;

    return html`
      <div class="settings-section first">
        <span class="field-label">${localize("settings.control_mode", l)}</span>
        <rs-segmented
          .label=${localize("settings.control_mode", l)}
          .options=${[
            { value: "mpc", label: localize("settings.control_mode_mpc", l), icon: "mdi:brain" },
            {
              value: "bangbang",
              label: localize("settings.control_mode_simple", l),
              icon: "mdi:toggle-switch-outline",
            },
          ]}
          .value=${this.controlMode}
          @value-changed=${(e: CustomEvent<{ value: string }>) =>
            this._setControlMode(e.detail.value as "mpc" | "bangbang")}
        ></rs-segmented>
        <p class="hint">${localize("settings.control_mode_hint", l)}</p>
      </div>

      <div class="settings-section">
        <div class="threshold-grid">
          <rs-number-field
            .hass=${this.hass}
            kind="temperature"
            .label=${localize("settings.outdoor_cooling_min", l)}
            .hint=${localize("settings.outdoor_cooling_min_hint", l)}
            .min=${-10}
            .max=${40}
            .value=${this.outdoorCoolingMin}
            @value-changed=${(e: CustomEvent<{ value: number }>) =>
              this._fire("outdoorCoolingMin", e.detail.value)}
          ></rs-number-field>
          <rs-number-field
            .hass=${this.hass}
            kind="temperature"
            .label=${localize("settings.outdoor_heating_max", l)}
            .hint=${localize("settings.outdoor_heating_max_hint", l)}
            .min=${0}
            .max=${40}
            .value=${this.outdoorHeatingMax}
            @value-changed=${(e: CustomEvent<{ value: number }>) =>
              this._fire("outdoorHeatingMax", e.detail.value)}
          ></rs-number-field>
        </div>
      </div>

      <div class="settings-section">
        <rs-list-row
          switch
          wrap
          .heading=${localize("settings.prediction_enabled", l)}
          .secondary=${localize("settings.prediction_enabled_hint", l)}
          .checked=${this.predictionEnabled}
          @toggle-changed=${(e: CustomEvent<boolean>) => this._fire("predictionEnabled", e.detail)}
        ></rs-list-row>
      </div>

      <div class="settings-section">
        <rs-list-row
          switch
          wrap
          .heading=${localize("settings.activity_log_enabled", l)}
          .secondary=${localize("settings.activity_log_enabled_hint", l)}
          .checked=${this.activityLogEnabled}
          @toggle-changed=${(e: CustomEvent<boolean>) => this._fire("activityLogEnabled", e.detail)}
        ></rs-list-row>
      </div>

      <div class="settings-section">
        <span class="field-label">${localize("schedule.off_action_label", l)}</span>
        <rs-segmented
          wrap
          .label=${localize("schedule.off_action_label", l)}
          .options=${[
            { value: "eco", label: localize("schedule.off_action_eco", l), icon: "mdi:leaf" },
            { value: "off", label: localize("schedule.off_action_off", l), icon: "mdi:power" },
          ]}
          .value=${this.scheduleOffAction}
          @value-changed=${(e: CustomEvent<{ value: string }>) => {
            const val = e.detail.value as "eco" | "off";
            if (val && val !== this.scheduleOffAction) this._fire("scheduleOffAction", val);
          }}
        ></rs-segmented>
      </div>
    `;
  }

  private _setControlMode(mode: "mpc" | "bangbang") {
    if (this.controlMode === mode) return;
    this._fire("controlMode", mode);
  }

  static styles = [
    RsSettingsBase.settingsBaseStyles,
    css`
      .hint {
        color: var(--secondary-text-color);
        font-size: 13px;
        line-height: 1.5;
        margin: var(--rs-space-3) 0 0;
      }
      .settings-section > .hint:first-child {
        margin: 0 0 var(--rs-space-3);
      }
      .helper-text {
        margin: 10px 0 0;
      }
      .helper-link {
        display: inline-block;
        margin-top: 6px;
        font-size: 12px;
        color: var(--primary-color);
        text-decoration: none;
      }
      .helper-link:hover {
        text-decoration: underline;
      }
    `,
  ];
}

declare global {
  interface HTMLElementTagNameMap {
    "rs-settings-control": RsSettingsControl;
  }
}
