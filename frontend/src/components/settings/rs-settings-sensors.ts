/**
 * rs-settings-sensors – Sensors & data sources settings.
 */
import { html, css, nothing } from "lit";
import { RsSettingsBase } from "./rs-settings-base";
import { customElement, property } from "lit/decorators.js";
import type { HomeAssistant, HassEntity } from "../../types";
import { localize } from "../../utils/localize";
import { tempUnit } from "../../utils/temperature";
import { formatNumber, formatPercent } from "../../utils/format";

@customElement("rs-settings-sensors")
export class RsSettingsSensors extends RsSettingsBase {
  @property({ attribute: false }) public hass!: HomeAssistant;
  @property({ type: String }) public outdoorTempSensor = "";
  @property({ type: String }) public outdoorHumiditySensor = "";
  @property({ type: String }) public weatherEntity = "";
  @property({ type: Boolean }) public weatherSplitEnabled = false;
  @property({ type: String }) public forecastTempEntity = "";
  @property({ type: String }) public forecastCloudEntity = "";
  @property({ type: String }) public currentCloudSensor = "";
  @property({ type: String }) public currentWindSensor = "";
  @property({ type: String }) public forecastWindEntity = "";
  @property({ type: Boolean }) public outdoorUnavailableNotify = true;
  /** Multi-source temperature: minutes without a report before a sensor counts as stale. */
  @property({ type: Number }) public sensorStaleMinutes = 180;
  /** Minutes of rolling mean behind the temperature readout; 0 keeps the raw value. */
  @property({ type: Number }) public tempReadoutWindowMin = 5;
  /** Global default for the frozen-source suspension; each room can override. */
  @property({ type: Boolean }) public sensorFrozenCheckEnabled = false;
  @property({ type: Number }) public sensorFrozenMinutes = 30;
  /** Global default for the per-group automatic calibration switches. */
  @property({ type: Boolean }) public sensorAutoCalibrateEnabled = true;

  private _filterTemperature = (entity: HassEntity): boolean => {
    return entity.attributes?.device_class === "temperature";
  };

  private _filterHumidity = (entity: HassEntity): boolean => {
    return entity.attributes?.device_class === "humidity";
  };

  private _filterWeatherOrTempSensor = (entity: HassEntity): boolean => {
    return (
      entity.entity_id.startsWith("weather.") || entity.attributes?.device_class === "temperature"
    );
  };

  private _filterWeatherOrSensor = (entity: HassEntity): boolean => {
    return entity.entity_id.startsWith("weather.") || entity.entity_id.startsWith("sensor.");
  };

  private _getSensorValue(entityId: string): number | null {
    const state = this.hass.states[entityId];
    if (!state || state.state === "unavailable" || state.state === "unknown") return null;
    const val = parseFloat(state.state);
    return isNaN(val) ? null : Math.round(val * 10) / 10;
  }

  render() {
    const l = this.hass.language;
    const outdoorTemp = this.outdoorTempSensor
      ? this._getSensorValue(this.outdoorTempSensor)
      : null;
    const outdoorHumidity = this.outdoorHumiditySensor
      ? this._getSensorValue(this.outdoorHumiditySensor)
      : null;

    return html`
      <div class="settings-section first">
        <div class="sensor-grid">
          <div class="sensor-field">
            <ha-entity-picker
              .hass=${this.hass}
              .value=${this.outdoorTempSensor}
              .includeDomains=${["sensor"]}
              .entityFilter=${this._filterTemperature}
              .label=${localize("settings.outdoor_sensor_label", l)}
              allow-custom-entity
              @value-changed=${(e: CustomEvent) => {
                const v = (e.detail?.value as string) ?? "";
                if (v !== this.outdoorTempSensor) this._fire("outdoorTempSensor", v);
              }}
            ></ha-entity-picker>
            ${
              outdoorTemp !== null
                ? html`<div class="current-value">
                    ${localize("settings.outdoor_current", l, {
                      temp: `${formatNumber(outdoorTemp, this.hass, 1)}\u00a0${tempUnit(this.hass)}`,
                    })}
                  </div>`
                : this.outdoorTempSensor
                  ? html`<div class="current-value muted">
                      ${localize("settings.outdoor_waiting", l)}
                    </div>`
                  : nothing
            }
          </div>
          <div class="sensor-field">
            <ha-entity-picker
              .hass=${this.hass}
              .value=${this.outdoorHumiditySensor}
              .includeDomains=${["sensor"]}
              .entityFilter=${this._filterHumidity}
              .label=${localize("settings.outdoor_humidity_label", l)}
              allow-custom-entity
              @value-changed=${(e: CustomEvent) => {
                const v = (e.detail?.value as string) ?? "";
                if (v !== this.outdoorHumiditySensor) this._fire("outdoorHumiditySensor", v);
              }}
            ></ha-entity-picker>
            ${
              outdoorHumidity !== null
                ? html`<div class="current-value">
                    ${localize("settings.outdoor_humidity_current", l, {
                      value: formatPercent(outdoorHumidity, this.hass),
                    })}
                  </div>`
                : this.outdoorHumiditySensor
                  ? html`<div class="current-value muted">
                      ${localize("settings.outdoor_waiting", l)}
                    </div>`
                  : nothing
            }
          </div>
        </div>
      </div>

      <div class="settings-section">
        <ha-entity-picker
          .hass=${this.hass}
          .value=${this.weatherEntity}
          .includeDomains=${["weather"]}
          .label=${localize("settings.weather_entity", l)}
          allow-custom-entity
          @value-changed=${(e: CustomEvent) => {
            const v = (e.detail?.value as string) ?? "";
            if (v !== this.weatherEntity) this._fire("weatherEntity", v);
          }}
        ></ha-entity-picker>
        <span class="field-hint">${localize("settings.weather_entity_hint", l)}</span>
      </div>

      <div class="settings-section">
        <rs-list-row
          switch
          wrap
          .heading=${localize("settings.weather_split_toggle", l)}
          .secondary=${localize("settings.weather_split_toggle_hint", l)}
          .checked=${this.weatherSplitEnabled}
          @toggle-changed=${(e: CustomEvent<boolean>) =>
            this._fire("weatherSplitEnabled", e.detail)}
        ></rs-list-row>
        <div class="sensor-grid split-grid">
          <div class="sensor-field">
            <ha-entity-picker
              .hass=${this.hass}
              .value=${this.forecastTempEntity}
              .includeDomains=${["weather", "sensor"]}
              .entityFilter=${this._filterWeatherOrTempSensor}
              .label=${localize("settings.forecast_temp_label", l)}
              .disabled=${!this.weatherSplitEnabled}
              allow-custom-entity
              @value-changed=${(e: CustomEvent) => {
                const v = (e.detail?.value as string) ?? "";
                if (v !== this.forecastTempEntity) this._fire("forecastTempEntity", v);
              }}
            ></ha-entity-picker>
          </div>
          <div class="sensor-field">
            <ha-entity-picker
              .hass=${this.hass}
              .value=${this.currentCloudSensor}
              .includeDomains=${["sensor"]}
              .label=${localize("settings.current_cloud_label", l)}
              .disabled=${!this.weatherSplitEnabled}
              allow-custom-entity
              @value-changed=${(e: CustomEvent) => {
                const v = (e.detail?.value as string) ?? "";
                if (v !== this.currentCloudSensor) this._fire("currentCloudSensor", v);
              }}
            ></ha-entity-picker>
          </div>
          <div class="sensor-field">
            <ha-entity-picker
              .hass=${this.hass}
              .value=${this.forecastCloudEntity}
              .includeDomains=${["weather", "sensor"]}
              .entityFilter=${this._filterWeatherOrSensor}
              .label=${localize("settings.forecast_cloud_label", l)}
              .disabled=${!this.weatherSplitEnabled}
              allow-custom-entity
              @value-changed=${(e: CustomEvent) => {
                const v = (e.detail?.value as string) ?? "";
                if (v !== this.forecastCloudEntity) this._fire("forecastCloudEntity", v);
              }}
            ></ha-entity-picker>
          </div>
          <div class="sensor-field">
            <ha-entity-picker
              .hass=${this.hass}
              .value=${this.currentWindSensor}
              .includeDomains=${["sensor"]}
              .label=${localize("settings.current_wind_label", l)}
              .disabled=${!this.weatherSplitEnabled}
              allow-custom-entity
              @value-changed=${(e: CustomEvent) => {
                const v = (e.detail?.value as string) ?? "";
                if (v !== this.currentWindSensor) this._fire("currentWindSensor", v);
              }}
            ></ha-entity-picker>
          </div>
          <div class="sensor-field">
            <ha-entity-picker
              .hass=${this.hass}
              .value=${this.forecastWindEntity}
              .includeDomains=${["weather", "sensor"]}
              .entityFilter=${this._filterWeatherOrSensor}
              .label=${localize("settings.forecast_wind_label", l)}
              .disabled=${!this.weatherSplitEnabled}
              allow-custom-entity
              @value-changed=${(e: CustomEvent) => {
                const v = (e.detail?.value as string) ?? "";
                if (v !== this.forecastWindEntity) this._fire("forecastWindEntity", v);
              }}
            ></ha-entity-picker>
          </div>
        </div>
        <span class="field-hint">${localize("settings.weather_split_source_hint", l)}</span>
        <span class="field-hint">${localize("settings.weather_split_wind_note", l)}</span>
      </div>

      <div class="settings-section">
        <rs-list-row
          switch
          wrap
          .heading=${localize("settings.outdoor_unavailable_notify", l)}
          .secondary=${localize("settings.outdoor_unavailable_notify_hint", l)}
          .checked=${this.outdoorUnavailableNotify}
          @toggle-changed=${(e: CustomEvent<boolean>) =>
            this._fire("outdoorUnavailableNotify", e.detail)}
        ></rs-list-row>
      </div>

      <div class="settings-section first">
        <rs-number-field
          .label=${localize("settings.sensor_stale_label", l)}
          .info=${localize("settings.sensor_stale_info", l)}
          suffix="min"
          .min=${10}
          .max=${1440}
          .step=${10}
          .value=${this.sensorStaleMinutes}
          @value-changed=${(e: CustomEvent<{ value: number }>) =>
            this._fire("sensorStaleMinutes", e.detail.value)}
        ></rs-number-field>
        <span class="field-hint">${localize("settings.sensor_stale_hint", l)}</span>
        <rs-number-field
          .label=${localize("settings.temp_readout_avg_label", l)}
          .info=${localize("settings.temp_readout_avg_info", l)}
          suffix="min"
          .min=${0}
          .max=${120}
          .step=${1}
          .value=${this.tempReadoutWindowMin}
          @value-changed=${(e: CustomEvent<{ value: number }>) =>
            this._fire("tempReadoutWindowMin", e.detail.value)}
        ></rs-number-field>
        <span class="field-hint">${localize("settings.temp_readout_avg_hint", l)}</span>
      </div>

      <div class="settings-section">
        <rs-list-row
          switch
          wrap
          .heading=${localize("settings.sensor_frozen", l)}
          .secondary=${localize("settings.sensor_frozen_hint", l)}
          .checked=${this.sensorFrozenCheckEnabled}
          @toggle-changed=${(e: CustomEvent<boolean>) =>
            this._fire("sensorFrozenCheckEnabled", e.detail)}
        ></rs-list-row>
        ${
          this.sensorFrozenCheckEnabled
            ? html`<rs-number-field
                .label=${localize("settings.sensor_frozen_minutes", l)}
                .info=${localize("settings.sensor_frozen_minutes_info", l)}
                suffix="min"
                .min=${15}
                .max=${120}
                .step=${5}
                .value=${this.sensorFrozenMinutes}
                @value-changed=${(e: CustomEvent<{ value: number }>) =>
                  this._fire("sensorFrozenMinutes", e.detail.value)}
              ></rs-number-field>`
            : nothing
        }
      </div>

      <div class="settings-section">
        <rs-list-row
          switch
          wrap
          .heading=${localize("settings.sensor_auto_calibrate", l)}
          .secondary=${localize("settings.sensor_auto_calibrate_hint", l)}
          .checked=${this.sensorAutoCalibrateEnabled}
          @toggle-changed=${(e: CustomEvent<boolean>) =>
            this._fire("sensorAutoCalibrateEnabled", e.detail)}
        ></rs-list-row>
      </div>
    `;
  }

  static styles = [
    RsSettingsBase.settingsBaseStyles,
    css`
      .sensor-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: var(--rs-space-4);
      }
      .split-grid {
        margin-top: var(--rs-space-4);
      }
      .sensor-field {
        min-width: 0;
      }
      .current-value {
        margin-top: var(--rs-space-2);
        font-size: var(--rs-font-md);
        color: var(--primary-text-color);
      }
      .current-value.muted {
        color: var(--secondary-text-color);
      }

      @container (max-width: 520px) {
        .sensor-grid {
          grid-template-columns: 1fr;
        }
      }
    `,
  ];
}

declare global {
  interface HTMLElementTagNameMap {
    "rs-settings-sensors": RsSettingsSensors;
  }
}
