/**
 * rs-settings-model – Thermal model complexity: the global ceiling, a per-room
 * ladder comparison and the model specs behind each level (structure, learned
 * channels, measured accuracy). The accuracy figures decide which level serves:
 * the simplest model within tolerance of the best fit, shown per room.
 */
import { html, css, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { RsSettingsBase } from "./rs-settings-base";
import type { HomeAssistant, ModelLadder, ModelLadderEntry, RoomConfig } from "../../types";
import { localize, type TranslationKey } from "../../utils/localize";
import { errorText } from "../../utils/errors";
import { showToast } from "../../utils/toast";
import "../shared/rs-segmented";
import "../shared/rs-icon-button";

const LEVEL_KEYS: Record<string, TranslationKey> = {
  l1: "settings.model_level_1",
  l2: "settings.model_level_2",
  agg: "settings.model_level_3",
  src: "settings.model_level_3_src",
  joint: "settings.model_level_6",
};

@customElement("rs-settings-model")
export class RsSettingsModel extends RsSettingsBase {
  @property({ attribute: false }) public hass!: HomeAssistant;
  @property({ attribute: false }) public rooms: Record<string, RoomConfig> = {};
  /** Global ceiling (settings.model_complexity): 1 core, 2 standard, 3 full. */
  @property({ type: Number }) public modelComplexity = 3;
  @state() private _ladders: Record<string, ModelLadder> = {};
  @state() private _loading = false;
  @state() private _error = "";

  protected firstUpdated(): void {
    void this._fetch();
  }

  private async _fetch(): Promise<void> {
    this._loading = true;
    this._error = "";
    try {
      const res = await this.hass.callWS<{ rooms: Record<string, ModelLadder> }>({
        type: "thermalaccountant/model/ladder",
      });
      this._ladders = res.rooms ?? {};
    } catch (err) {
      this._error = errorText(
        err,
        localize("error.unknown", this.hass.language),
        this.hass.language,
      );
    } finally {
      this._loading = false;
    }
  }

  private async _setRoomCeiling(areaId: string, value: string): Promise<void> {
    const l = this.hass.language;
    const ceiling = value === "" ? null : Number(value);
    try {
      await this.hass.callWS({
        type: "thermalaccountant/rooms/save",
        area_id: areaId,
        model_complexity_max: ceiling,
      });
      showToast(this, localize("settings.model_override_saved", l), l);
    } catch (err) {
      showToast(this, errorText(err, localize("error.unknown", l), l), l);
    }
    void this._fetch();
  }

  render() {
    const l = this.hass.language;
    const areaIds = Object.keys(this._ladders);
    const roomName = (areaId: string): string =>
      this.rooms[areaId]?.display_name || this.hass.areas?.[areaId]?.name || areaId;
    const hintKey = `settings.model_ceiling_hint_${this.modelComplexity}` as TranslationKey;

    return html`
      <div class="settings-section first">
        <span class="field-label">${localize("settings.model_ceiling", l)}</span>
        <rs-segmented
          .label=${localize("settings.model_ceiling", l)}
          .options=${[
            {
              value: "1",
              label: localize("settings.model_level_1", l),
              icon: "mdi:speedometer-slow",
            },
            {
              value: "2",
              label: localize("settings.model_level_2", l),
              icon: "mdi:speedometer-medium",
            },
            { value: "3", label: localize("settings.model_level_3", l), icon: "mdi:speedometer" },
            { value: "4", label: localize("settings.model_level_4", l), icon: "mdi:wall" },
            { value: "5", label: localize("settings.model_level_5", l), icon: "mdi:heat-wave" },
            { value: "6", label: localize("settings.model_level_6", l), icon: "mdi:home-group" },
          ]}
          .value=${String(this.modelComplexity)}
          @value-changed=${(e: CustomEvent<{ value: string }>) =>
            this._fire("modelComplexity", Number(e.detail.value))}
        ></rs-segmented>
        <p class="hint">${localize(hintKey, l)}</p>
        <p class="hint">${localize("settings.model_auto_hint", l)}</p>
      </div>

      ${this._error ? html`<div class="settings-section"><p class="hint error">${this._error}</p></div>` : nothing}
      ${
        areaIds.length === 0
          ? html`<div class="settings-section">
              <p class="hint">
                ${
                  this._loading
                    ? localize("settings.model_loading", l)
                    : localize("settings.model_none", l)
                }
              </p>
            </div>`
          : html`
              <div class="settings-section">
                ${Object.entries(this._ladders).map(([areaId, ladder]) => {
                  const room = this.rooms[areaId];
                  const shown = ladder.levels.filter((e) => e.status !== "not built");
                  const codeLabel = (code: string): TranslationKey => {
                    const entry = ladder.levels.find((e) => e.id === code);
                    // The aggregate model's label rises with the blocks it carries.
                    if (entry && entry.level === 5) return "settings.model_level_5";
                    if (entry && entry.level === 4) return "settings.model_level_4";
                    return (LEVEL_KEYS[code] ?? "settings.model_level_3") as TranslationKey;
                  };
                  return html`
                    <div class="ladder-room">
                      <div class="ladder-room-head">
                        <span class="ladder-name">${roomName(areaId)}</span>
                        <span class="ladder-served">
                          ${localize("settings.model_serving", l)}:
                          <strong>${localize(codeLabel(ladder.served), l)}</strong>
                          ${
                            ladder.joint_served
                              ? html`<strong> + ${localize("settings.model_level_6", l)}</strong>`
                              : nothing
                          }
                          ${
                            ladder.best_fit && ladder.best_fit !== ladder.served
                              ? html`<span class="ladder-best"
                                  >· ${localize("settings.model_best", l)}:
                                  ${localize(codeLabel(ladder.best_fit), l)}</span
                                >`
                              : nothing
                          }
                        </span>
                        <select
                          aria-label=${localize("settings.model_override", l)}
                          @change=${(e: Event) =>
                            this._setRoomCeiling(areaId, (e.target as HTMLSelectElement).value)}
                        >
                          <option value="" ?selected=${room?.model_complexity_max == null}>
                            ${localize("settings.model_override_auto", l)}
                          </option>
                          ${[1, 2, 3, 4, 5, 6].map(
                            (v) =>
                              html`<option
                                value=${String(v)}
                                ?selected=${room?.model_complexity_max === v}
                              >
                                ${localize(`settings.model_level_${v}` as TranslationKey, l)}
                              </option>`,
                          )}
                        </select>
                      </div>
                      ${
                        shown.length === 0
                          ? html`<p class="hint">${localize("settings.model_none", l)}</p>`
                          : html`
                              <table class="ladder-table">
                                <thead>
                                  <tr>
                                    <th>${localize("settings.model_level", l)}</th>
                                    <th>${localize("settings.model_channels", l)}</th>
                                    <th class="num">${localize("settings.model_mae", l)}</th>
                                    <th class="num">${localize("settings.model_r2", l)}</th>
                                    <th class="num">${localize("settings.model_samples", l)}</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  ${shown.map((e) => this._row(e, ladder.served, l, ladder.joint_served))}
                                </tbody>
                              </table>
                            `
                      }
                    </div>
                  `;
                })}
                <rs-icon-button
                  icon="mdi:refresh"
                  size="sm"
                  .label=${localize("settings.model_refresh", l)}
                  ?disabled=${this._loading}
                  @click=${() => void this._fetch()}
                ></rs-icon-button>
              </div>
            `
      }
    `;
  }

  private _row(e: ModelLadderEntry, served: string, l: string, jointServing = false) {
    const mae = e.innovation_ema_k == null ? "–" : `${e.innovation_ema_k.toFixed(3)} K`;
    const r2 = e.r2 == null ? "–" : `${Math.round(e.r2 * 100)} %`;
    const statusKey = `settings.model_status_${e.status.replace(/ /g, "_")}` as TranslationKey;
    const serving = e.id === served || (e.id === "joint" && jointServing);
    return html`
      <tr class=${serving ? "serving" : ""}>
        <td>
          ${localize(LEVEL_KEYS[e.id] ?? "settings.model_level_3", l)}
          <span class="ladder-status">${localize(statusKey, l)}</span>
        </td>
        <td class="ladder-channels">${e.rc} · ${e.channels.join(", ")}</td>
        <td class="num">${mae}</td>
        <td class="num">${r2}</td>
        <td class="num">${e.n_updates}</td>
      </tr>
    `;
  }

  static styles = [
    RsSettingsBase.settingsBaseStyles,
    css`
      .ladder-room {
        border-top: 1px solid var(--divider-color);
        padding: var(--rs-space-3) 0;
      }
      .ladder-room:first-of-type {
        border-top: none;
      }
      .ladder-room-head {
        display: flex;
        align-items: center;
        gap: var(--rs-space-3);
        flex-wrap: wrap;
      }
      .ladder-name {
        font-weight: 600;
      }
      .ladder-served {
        opacity: 0.9;
      }
      .ladder-best {
        opacity: 0.8;
      }
      .ladder-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 0.9em;
        margin-top: var(--rs-space-2);
      }
      .ladder-table th,
      .ladder-table td {
        text-align: left;
        padding: 2px var(--rs-space-2) 2px 0;
        vertical-align: top;
      }
      .ladder-table .num {
        text-align: right;
        font-variant-numeric: tabular-nums;
      }
      .ladder-table tr.serving td {
        font-weight: 600;
      }
      .ladder-status {
        display: inline-block;
        margin-left: var(--rs-space-2);
        opacity: 0.7;
        font-size: 0.85em;
      }
      .ladder-channels {
        font-size: 0.85em;
        opacity: 0.8;
      }
      .hint.error {
        color: var(--error-color);
      }
    `,
  ];
}

declare global {
  interface HTMLElementTagNameMap {
    "rs-settings-model": RsSettingsModel;
  }
}
