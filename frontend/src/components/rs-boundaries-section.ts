/**
 * Interior boundaries section on the room detail page (zone graph, M2).
 *
 * Declares openings (doorless connections) and doors (with an open/closed
 * sensor) toward other rooms or virtual zones. Declarations are edited only
 * here; the panel shows the same edge on the neighbor's page as a mirror.
 * Hallways are created inline: a zone is not a room and lives in its own
 * storage block, reached with the zones/save command.
 */
import { LitElement, html, css, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import type { HomeAssistant, InteriorBoundary, ZoneInfo } from "../types";
import { localize } from "../utils/localize";
import { tokens } from "../styles/tokens";
import { formStyles } from "../styles/form-styles";
import "./shared/rs-list-row";
import "./shared/rs-icon-button";
import "./shared/rs-number-field";

interface NeighborOption {
  id: string;
  name: string;
  isZone: boolean;
}

const G_WK_MAX = 2000;

function newBoundaryId(): string {
  return `b${Math.random().toString(36).slice(2, 10)}`;
}

@customElement("rs-boundaries-section")
export class RsBoundariesSection extends LitElement {
  @property({ attribute: false }) public hass!: HomeAssistant;
  @property({ type: String }) public areaId = "";
  @property({ type: Boolean }) public editing = false;
  @property({ type: Array }) public boundaries: InteriorBoundary[] = [];
  @property({ type: Number }) public cRefWhPerK = 0;  // 0 = the default 200 Wh/K
  @property({ attribute: false }) public zoneTemps: Record<string, number | null> = {};

  @state() private _neighbors: NeighborOption[] = [];
  @state() private _adding = false;
  @state() private _draft: InteriorBoundary = { id: "", kind: "opening" };
  @state() private _newZoneName = "";
  @state() private _creatingZone = false;
  @state() private _error = "";

  private _fireEdit(e: Event) {
    e.stopPropagation();
    this.dispatchEvent(new CustomEvent("edit-click", { bubbles: true, composed: true }));
  }

  static styles = [
    tokens,
    formStyles,
    css`
      .hint {
        color: var(--rs-text-secondary);
        font-size: var(--rs-font-size-sm);
        margin: var(--rs-space-2) 0;
      }
      select,
      input[type="text"] {
        width: 100%;
        font: inherit;
        color: inherit;
        background: var(--rs-surface-1);
        border: 1px solid var(--rs-border-color);
        border-radius: var(--rs-radius-sm);
        padding: var(--rs-space-2);
      }
      .row {
        display: flex;
        gap: var(--rs-space-3);
        align-items: center;
        flex-wrap: wrap;
      }
      .grow {
        flex: 1;
        min-width: 12rem;
      }
      .error {
        color: var(--rs-error-color, var(--warning-color, red));
        font-size: var(--rs-font-size-sm);
      }
      .kind-note {
        color: var(--rs-text-secondary);
      }
    `,
  ];

  connectedCallback(): void {
    super.connectedCallback();
    if (this.editing) void this._fetchNeighbors();
  }

  protected willUpdate(changed: Map<string, unknown>): void {
    if (changed.has("editing") && this.editing) void this._fetchNeighbors();
  }

  private async _fetchNeighbors(): Promise<void> {
    if (!this.hass) return;
    try {
      const resp = await this.hass.callWS<{ rooms: { area_id: string; display_name?: string }[]; zones?: Record<string, ZoneInfo> }>({
        type: "thermalaccountant/rooms/list",
      });
      const options: NeighborOption[] = [];
      for (const room of resp.rooms ?? []) {
        if (room.area_id !== this.areaId) options.push({ id: room.area_id, name: room.display_name || room.area_id, isZone: false });
      }
      for (const [zoneId, zone] of Object.entries(resp.zones ?? {})) {
        options.push({ id: zoneId, name: zone?.name || zoneId, isZone: true });
      }
      this._neighbors = options;
    } catch {
      this._neighbors = [];
    }
  }

  // ------------------------------------------------------------------ save

  private _emit(next: InteriorBoundary[]): void {
    this.dispatchEvent(new CustomEvent("boundaries-changed", { detail: { boundaries: next }, bubbles: true, composed: true }));
  }

  private _update(updated: InteriorBoundary): void {
    this._emit(this.boundaries.map((b) => (b.id === updated.id ? updated : b)));
  }

  private _remove(id: string): void {
    this._emit(this.boundaries.filter((b) => b.id !== id));
  }

  private _startAdd(): void {
    this._draft = { id: newBoundaryId(), kind: "opening", g_nominal_wk: 0, closed_factor: 0.12, flow: "auto", default_state: "closed" };
    this._error = "";
    this._adding = true;
  }

  private _neighborValue(): string {
    return this._draft.neighbor_area_id ?? this._draft.neighbor_zone_id ?? "";
  }

  private _setNeighbor(value: string): void {
    const opt = this._neighbors.find((n) => n.id === value);
    this._draft = opt?.isZone
      ? { ...this._draft, neighbor_zone_id: value, neighbor_area_id: undefined }
      : { ...this._draft, neighbor_area_id: value, neighbor_zone_id: undefined };
    this.requestUpdate();
  }

  private async _saveDraft(): Promise<void> {
    if (!this._neighborValue()) {
      this._error = localize("detail.boundaries.err_no_neighbor", this.hass.language);
      return;
    }
    // The parent owns the rooms/save diff; a rejected save surfaces there.
    this._emit([...this.boundaries, this._draft]);
    this._adding = false;
    this._error = "";
  }

  private async _createZone(): Promise<void> {
    const name = this._newZoneName.trim();
    if (!name) return;
    const zoneId = `hall-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}`;
    try {
      await this.hass.callWS({ type: "thermalaccountant/zones/save", zone_id: zoneId, name });
      this._creatingZone = false;
      this._newZoneName = "";
      await this._fetchNeighbors();
      this._setNeighbor(zoneId);
    } catch (err) {
      this._error = (err as Error)?.message ?? String(err);
    }
  }

  // ---------------------------------------------------------------- render

  private _boundaryLabel(b: InteriorBoundary, l: string): string {
    const target = this._neighborName(b);
    const kindKey = b.kind === "door" ? "detail.boundaries.kind_door" : "detail.boundaries.kind_opening";
    return `${localize(kindKey, l)} · ${target}`;
  }

  private _neighborName(b: InteriorBoundary): string {
    const id = b.neighbor_area_id ?? b.neighbor_zone_id ?? "";
    return this._neighbors.find((n) => n.id === id)?.name ?? id;
  }

  private _zoneNote(b: InteriorBoundary, l: string): string {
    const target = b.neighbor_zone_id;
    if (!target) return "";
    const t = this.zoneTemps[target];
    return t == null ? "" : ` · ${localize("detail.boundaries.zone_temp", l, { temp: t.toFixed(1) })}`;
  }

  private _stateNote(b: InteriorBoundary, l: string): string {
    if (b.kind !== "door") return "";
    const sensor = b.sensor_entity ? this.hass.states[b.sensor_entity]?.state : "";
    if (!b.sensor_entity) return ` · ${localize("detail.boundaries.state_default", l, { state: localize(`detail.boundaries.state_${b.default_state ?? "closed"}`, l) })}`;
    if (sensor === "on") return ` · ${localize("detail.boundaries.state_open", l)}`;
    if (sensor === "off") return ` · ${localize("detail.boundaries.state_closed", l)}`;
    return ` · ${localize("detail.boundaries.state_unknown", l)}`;
  }

  render() {
    const l = this.hass.language;
    if (!this.editing) {
      if (!this.boundaries.length) {
        return html`<rs-list-row variant="secondary" clickable @row-click=${this._fireEdit}>${localize("detail.boundaries.none", l)}</rs-list-row>`;
      }
      return html`${this.boundaries.map(
        (b) => html`<rs-list-row variant="primary" clickable chevron @row-click=${this._fireEdit}>
          <span class="txt">
            <div class="heading">${this._boundaryLabel(b, l)}</div>
            <div class="secondary">${this._stateNote(b, l)}${this._zoneNote(b, l)}</div>
          </span>
          <span class="value">${b.g_nominal_wk ?? ""} W/K</span>
        </rs-list-row>`,
      )}`;
    }

    return html`
      ${this.boundaries.map((b) => this._renderEditorRow(b, l))}
      ${this._adding ? this._renderDraft(l) : nothing}
      ${!this._adding
        ? html`<div class="row">
            <rs-number-field
              label=${localize("detail.boundaries.cref", l)}
              .min=${20}
              .max=${20000}
              .step=${10}
              .value=${this.cRefWhPerK || 200}
              @value-changed=${(e: CustomEvent<{ value: number }>) =>
                this.dispatchEvent(new CustomEvent("c-ref-changed", { detail: { value: e.detail.value }, bubbles: true, composed: true }))}
            ></rs-number-field>
            <rs-icon-button size="sm" icon="mdi:plus" label=${localize("detail.boundaries.add", l)} @click=${this._startAdd}></rs-icon-button>
          </div>`
        : nothing}
    `;
  }

  private _renderEditorRow(b: InteriorBoundary, l: string) {
    return html`<div class="row">
      <div class="grow">
        <label>
          ${localize("detail.boundaries.neighbor", l)}
          <select .value=${this._neighborKey(b)} @change=${(e: Event) => this._update({ ...b, ...this._splitNeighbor((e.target as HTMLSelectElement).value) })}>
            <option value="">-</option>
            ${this._neighborOptions(b)}
          </select>
        </label>
        <div class="row">
          <label>
            ${localize("detail.boundaries.kind", l)}
            <select .value=${b.kind} @change=${(e: Event) => this._update({ ...b, kind: (e.target as HTMLSelectElement).value as InteriorBoundary["kind"] })}>
              <option value="opening">${localize("detail.boundaries.kind_opening", l)}</option>
              <option value="door">${localize("detail.boundaries.kind_door", l)}</option>
            </select>
          </label>
          <rs-number-field
            label=${localize("detail.boundaries.g_nominal", l)}
            .min=${0}
            .max=${G_WK_MAX}
            .step=${5}
            .value=${b.g_nominal_wk ?? 0}
            @value-changed=${(e: CustomEvent<{ value: number }>) => this._update({ ...b, g_nominal_wk: e.detail.value })}
          ></rs-number-field>
        </div>
        ${b.kind === "door"
          ? html`<div class="row">
              <ha-entity-picker
                .hass=${this.hass}
                .includeDomains=${["binary_sensor"]}
                .value=${b.sensor_entity ?? ""}
                .label=${localize("detail.boundaries.sensor", l)}
                @value-changed=${(e: CustomEvent) => this._update({ ...b, sensor_entity: (e.detail?.value as string) ?? "" })}
              ></ha-entity-picker>
              <rs-number-field
                label=${localize("detail.boundaries.closed_factor", l)}
                .min=${0.01}
                .max=${1}
                .step=${0.01}
                .value=${b.closed_factor ?? 0.12}
                @value-changed=${(e: CustomEvent<{ value: number }>) => this._update({ ...b, closed_factor: e.detail.value })}
              ></rs-number-field>
            </div>`
          : nothing}
      </div>
      <rs-icon-button size="sm" icon="mdi:trash-can-outline" label=${localize("detail.boundaries.delete", l)} @click=${() => this._remove(b.id)}></rs-icon-button>
    </div>`;
  }

  private _neighborKey(b: InteriorBoundary): string {
    return b.neighbor_zone_id ? `z:${b.neighbor_zone_id}` : `r:${b.neighbor_area_id ?? ""}`;
  }

  private _splitNeighbor(key: string): Partial<InteriorBoundary> {
    if (key.startsWith("z:")) return { neighbor_zone_id: key.slice(2), neighbor_area_id: undefined };
    return { neighbor_area_id: key.slice(2), neighbor_zone_id: undefined };
  }

  private _neighborOptions(current?: InteriorBoundary) {
    const seen = new Set<string>();
    const key = current ? this._neighborKey(current) : "";
    const taken = new Set(this.boundaries.filter((b) => b.id !== current?.id).map((b) => this._neighborKey(b)));
    return this._neighbors
      .filter((n) => {
        const k = `${n.isZone ? "z" : "r"}:${n.id}`;
        if (seen.has(k) || (taken.has(k) && k !== key)) return false;
        seen.add(k);
        return true;
      })
      .map(
        (n) => html`<option value=${`${n.isZone ? "z" : "r"}:${n.id}`} ?selected=${`${n.isZone ? "z" : "r"}:${n.id}` === key}>
          ${n.isZone ? `🛗 ${n.name}` : n.name}
        </option>`,
      );
  }

  private _renderDraft(l: string) {
    return html`<div class="row">
      <div class="grow">
        <div class="hint">${localize("detail.boundaries.add_hint", l)}</div>
        <label>
          ${localize("detail.boundaries.neighbor", l)}
          <select .value=${this._neighborValue() ? this._neighborKey(this._draft) : ""} @change=${(e: Event) => {
            const v = (e.target as HTMLSelectElement).value;
            if (v === "new") this._creatingZone = true;
            else if (v) this._setNeighbor(v.startsWith("z:") ? v.slice(2) : v.slice(2));
            this.requestUpdate();
          }}>
            <option value="">-</option>
            ${this._neighborOptions()}
            <option value="new">${localize("detail.boundaries.new_zone", l)}</option>
          </select>
        </label>
        ${this._creatingZone
          ? html`<div class="row">
              <input
                type="text"
                part="input"
                placeholder=${localize("detail.boundaries.zone_name", l)}
                .value=${this._newZoneName}
                @input=${(e: Event) => (this._newZoneName = (e.target as HTMLInputElement).value)}
              />
              <rs-icon-button size="sm" icon="mdi:check" label=${localize("detail.boundaries.create_zone", l)} @click=${() => void this._createZone()}></rs-icon-button>
            </div>`
          : nothing}
        <div class="row">
          <label>
            ${localize("detail.boundaries.kind", l)}
            <select .value=${this._draft.kind} @change=${(e: Event) => {
              this._draft = { ...this._draft, kind: (e.target as HTMLSelectElement).value as InteriorBoundary["kind"] };
              this.requestUpdate();
            }}>
              <option value="opening">${localize("detail.boundaries.kind_opening", l)}</option>
              <option value="door">${localize("detail.boundaries.kind_door", l)}</option>
            </select>
          </label>
          <rs-number-field
            label=${localize("detail.boundaries.g_nominal", l)}
            .min=${0}
            .max=${G_WK_MAX}
            .step=${5}
            .value=${this._draft.g_nominal_wk ?? 0}
            @value-changed=${(e: CustomEvent<{ value: number }>) => (this._draft = { ...this._draft, g_nominal_wk: e.detail.value })}
          ></rs-number-field>
        </div>
        ${this._draft.kind === "door"
          ? html`<ha-entity-picker
              .hass=${this.hass}
              .includeDomains=${["binary_sensor"]}
              .value=${this._draft.sensor_entity ?? ""}
              .label=${localize("detail.boundaries.sensor", l)}
              @value-changed=${(e: CustomEvent) => (this._draft = { ...this._draft, sensor_entity: (e.detail?.value as string) ?? "" })}
            ></ha-entity-picker>`
          : nothing}
        ${this._error ? html`<div class="error">${this._error}</div>` : nothing}
        <div class="row">
          <rs-icon-button size="sm" icon="mdi:check" label=${localize("detail.boundaries.save", l)} @click=${() => void this._saveDraft()}></rs-icon-button>
          <rs-icon-button size="sm" icon="mdi:close" label=${localize("detail.boundaries.cancel", l)} @click=${() => (this._adding = false)}></rs-icon-button>
        </div>
      </div>
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "rs-boundaries-section": RsBoundariesSection;
  }
}
