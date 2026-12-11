/**
 * Interior boundaries section on the room detail page (zone graph, M2).
 *
 * Declares openings (doorless connections) and doors (with an open/closed
 * sensor) toward other rooms or virtual zones. Each connection is declared
 * from one side only: the backend mirrors the edge onto the neighbor's page,
 * where it shows here as a read-only row ("declared in ... - edit there").
 * Hallways are created inline: a zone is not a room and lives in its own
 * storage block, reached with the zones/save command.
 */
import { LitElement, html, css, nothing, type PropertyValues } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import type { HomeAssistant, InteriorBoundary, InteriorBoundaryKind, ZoneInfo } from "../types";
import { localize } from "../utils/localize";
import { tokens } from "../styles/tokens";
import { formStyles } from "../styles/form-styles";
import "./shared/rs-field";
import "./shared/rs-list-row";
import "./shared/rs-icon-button";
import "./shared/rs-number-field";
import "./shared/rs-segmented";

interface NeighborOption {
  id: string;
  name: string;
  isZone: boolean;
}

/** One mirrored edge as reported in the rooms/list zone_graph payload. */
interface MirroredEdge {
  other: string;
  declaredBy: string;
  kind: InteriorBoundaryKind;
  state: string;
  gWk: number | null;
}

interface ZoneGraphEdge {
  other?: string;
  declared_by?: string;
  kind?: string;
  state?: string;
  g_wk?: number | null;
  mirrored?: boolean;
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
  @property({ type: Number }) public cRefWhPerK = 0; // 0 = the default 200 Wh/K
  @property({ attribute: false }) public zoneTemps: Record<string, number | null> = {};

  @state() private _neighbors: NeighborOption[] = [];
  @state() private _mirrored: MirroredEdge[] = [];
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
        box-sizing: border-box;
      }
      .boundary-block {
        border: 1px solid var(--rs-border);
        border-radius: var(--rs-radius);
        background: var(--rs-surface-1);
        padding: var(--rs-space-4);
        margin-bottom: var(--rs-space-4);
        min-width: 0;
      }
      .boundary-head {
        display: flex;
        align-items: center;
        gap: var(--rs-space-2);
        margin-bottom: var(--rs-space-3);
        min-width: 0;
      }
      .boundary-title {
        flex: 1;
        min-width: 0;
        margin: 0;
        font-size: var(--rs-font-lg);
        font-weight: 500;
        color: var(--primary-text-color);
        overflow-wrap: anywhere;
      }
      .boundary-fields {
        display: flex;
        flex-direction: column;
        gap: var(--rs-space-3);
        min-width: 0;
      }
      .boundary-fields ha-entity-picker {
        width: 100%;
      }
      .mirrored-block {
        color: var(--rs-text-secondary);
        font-size: var(--rs-font-size-sm);
        line-height: 1.5;
        padding: var(--rs-space-2) 0;
      }
      .mirrored-block .mirrored-head {
        color: var(--primary-text-color);
        font-size: var(--rs-font-md);
      }
      .error {
        color: var(--rs-error-color, var(--warning-color, red));
        font-size: var(--rs-font-size-sm);
      }
      .add-row {
        display: flex;
        margin: var(--rs-space-2) 0 var(--rs-space-4);
      }
      .draft-actions {
        display: flex;
        gap: var(--rs-space-2);
        align-items: center;
      }
      .cref-block {
        margin-top: var(--rs-space-5);
        min-width: 0;
      }
    `,
  ];

  connectedCallback(): void {
    super.connectedCallback();
    void this._fetchNeighbors();
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    if ((changed.has("areaId") && this.areaId) || (changed.has("editing") && this.editing)) {
      void this._fetchNeighbors();
    }
  }

  private async _fetchNeighbors(): Promise<void> {
    if (!this.hass) return;
    try {
      const resp = await this.hass.callWS<{
        rooms: { area_id: string; display_name?: string }[];
        zones?: Record<string, ZoneInfo>;
        zone_graph?: { rooms?: Record<string, ZoneGraphEdge[]> };
      }>({
        type: "thermalaccountant/rooms/list",
      });
      const options: NeighborOption[] = [];
      for (const room of resp.rooms ?? []) {
        if (room.area_id !== this.areaId)
          options.push({
            id: room.area_id,
            name: room.display_name || room.area_id,
            isZone: false,
          });
      }
      for (const [zoneId, zone] of Object.entries(resp.zones ?? {})) {
        options.push({ id: zoneId, name: zone?.name || zoneId, isZone: true });
      }
      this._neighbors = options;
      const edges = resp.zone_graph?.rooms?.[this.areaId] ?? [];
      this._mirrored = edges
        .filter((e) => e.mirrored && e.other)
        .map((e) => ({
          other: e.other as string,
          declaredBy: e.declared_by || (e.other as string),
          kind: (e.kind === "door" ? "door" : "opening") as InteriorBoundaryKind,
          state: e.state ?? "",
          gWk: typeof e.g_wk === "number" ? e.g_wk : null,
        }));
    } catch {
      this._neighbors = [];
      this._mirrored = [];
    }
  }

  // ------------------------------------------------------------------ save

  private _emit(next: InteriorBoundary[]): void {
    this.dispatchEvent(
      new CustomEvent("boundaries-changed", {
        detail: { boundaries: next },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _patch(b: InteriorBoundary, patch: Partial<InteriorBoundary>): void {
    this._emit(this.boundaries.map((x) => (x.id === b.id ? { ...x, ...patch } : x)));
  }

  private _patchDraft(patch: Partial<InteriorBoundary>): void {
    this._draft = { ...this._draft, ...patch };
    this.requestUpdate();
  }

  private _remove(id: string): void {
    this._emit(this.boundaries.filter((b) => b.id !== id));
  }

  private _startAdd(): void {
    this._draft = {
      id: newBoundaryId(),
      kind: "opening",
      g_nominal_wk: 0,
      closed_factor: 0.12,
      flow: "auto",
      default_state: "closed",
    };
    this._error = "";
    this._adding = true;
  }

  private _draftNeighborId(): string {
    return this._draft.neighbor_area_id ?? this._draft.neighbor_zone_id ?? "";
  }

  private async _saveDraft(): Promise<void> {
    if (!this._draftNeighborId()) {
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
    const zoneId = `hall-${name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")}`;
    try {
      await this.hass.callWS({ type: "thermalaccountant/zones/save", zone_id: zoneId, name });
      this._creatingZone = false;
      this._newZoneName = "";
      await this._fetchNeighbors();
      this._patchDraft({ neighbor_zone_id: zoneId, neighbor_area_id: undefined });
    } catch (err) {
      this._error = (err as Error)?.message ?? String(err);
    }
  }

  // ---------------------------------------------------------------- labels

  private _neighborById(id: string): NeighborOption | undefined {
    return this._neighbors.find((n) => n.id === id);
  }

  private _boundaryTargetId(b: InteriorBoundary): string {
    return b.neighbor_area_id ?? b.neighbor_zone_id ?? "";
  }

  private _heading(
    kind: InteriorBoundaryKind,
    otherId: string,
    isZone: boolean,
    l: string,
  ): string {
    const kindLabel = localize(
      kind === "door" ? "detail.boundaries.kind_door" : "detail.boundaries.kind_opening",
      l,
    );
    const name = this._neighborById(otherId)?.name ?? otherId;
    const target = isZone ? `${name} (${localize("detail.boundaries.zone_suffix", l)})` : name;
    return `${kindLabel} ${localize("detail.boundaries.to", l)} ${target}`;
  }

  private _gValue(g: number | null | undefined, l: string): string {
    return g != null && g > 0 ? `${g} W/K` : localize("detail.boundaries.g_default", l);
  }

  private _doorStateNote(b: InteriorBoundary, l: string): string {
    if (b.kind !== "door") return "";
    if (!b.sensor_entity) {
      return localize("detail.boundaries.state_default", l, {
        state: localize(`detail.boundaries.state_${b.default_state ?? "closed"}`, l),
      });
    }
    const sensor = this.hass.states[b.sensor_entity]?.state;
    if (sensor === "on") return localize("detail.boundaries.state_open", l);
    if (sensor === "off") return localize("detail.boundaries.state_closed", l);
    return localize("detail.boundaries.state_unknown", l);
  }

  private _ownSecondary(b: InteriorBoundary, l: string): string {
    const parts: string[] = [];
    const state = this._doorStateNote(b, l);
    if (state) parts.push(state);
    if (b.neighbor_zone_id) {
      const t = this.zoneTemps[b.neighbor_zone_id];
      if (t != null)
        parts.push(localize("detail.boundaries.zone_temp_value", l, { temp: t.toFixed(1) }));
    }
    return parts.join(" · ");
  }

  private _mirroredSecondary(m: MirroredEdge, l: string): string {
    const parts: string[] = [];
    if (m.kind === "door") {
      if (m.state === "open") parts.push(localize("detail.boundaries.state_open", l));
      else if (m.state === "closed") parts.push(localize("detail.boundaries.state_closed", l));
      else if (m.state) parts.push(localize("detail.boundaries.state_unknown", l));
    }
    const declaredName = this._neighborById(m.declaredBy)?.name ?? m.declaredBy;
    parts.push(localize("detail.boundaries.declared_in", l, { name: declaredName }));
    return parts.join(" · ");
  }

  private _kindIcon(kind: InteriorBoundaryKind): string {
    return kind === "door" ? "mdi:door-open" : "mdi:transit-connection-horizontal";
  }

  // ---------------------------------------------------------------- render

  render() {
    const l = this.hass.language;
    if (!this.editing) return this._renderView(l);
    return html`
      ${this.boundaries.map((b) => this._renderEditorBlock(b, l))}
      ${
        this._mirrored.length
          ? html`
              <p class="hint">${localize("detail.boundaries.mirrored_hint", l)}</p>
              ${this._mirrored.map(
                (m) =>
                  html`<div class="mirrored-block">
                    <div class="mirrored-head">
                      ${this._heading(m.kind, m.other, this._neighborById(m.other)?.isZone ?? false, l)}
                    </div>
                    <div>${this._mirroredSecondary(m, l)}</div>
                  </div>`,
              )}
            `
          : nothing
      }
      ${
        this._adding
          ? this._renderDraft(l)
          : html`<div class="add-row">
              <ha-button appearance="outlined" @click=${this._startAdd}>
                ${localize("detail.boundaries.add", l)}
              </ha-button>
            </div>`
      }
      <div class="cref-block">
        <rs-number-field
          label=${localize("detail.boundaries.cref", l)}
          .min=${20}
          .max=${20000}
          .step=${10}
          .value=${this.cRefWhPerK || 200}
          @value-changed=${(e: CustomEvent<{ value: number }>) =>
            this.dispatchEvent(
              new CustomEvent("c-ref-changed", {
                detail: { value: e.detail.value },
                bubbles: true,
                composed: true,
              }),
            )}
        ></rs-number-field>
      </div>
    `;
  }

  private _renderAddRow(l: string) {
    return html`<rs-list-row
      clickable
      chevron
      plain-icon
      variant="primary"
      icon="mdi:plus"
      .heading=${localize("detail.boundaries.add", l)}
      .secondary=${localize(
        this._mirrored.length ? "detail.boundaries.add_hint" : "detail.boundaries.none",
        l,
      )}
      @row-click=${this._fireEdit}
    ></rs-list-row>`;
  }

  private _renderView(l: string) {
    if (!this.boundaries.length && !this._mirrored.length) {
      return this._renderAddRow(l);
    }
    return html`
      ${this.boundaries.map(
        (b) =>
          html`<rs-list-row
            clickable
            chevron
            wrap
            icon=${this._kindIcon(b.kind)}
            .heading=${this._heading(b.kind, this._boundaryTargetId(b), !!b.neighbor_zone_id, l)}
            .secondary=${this._ownSecondary(b, l)}
            .value=${this._gValue(b.g_nominal_wk, l)}
            @row-click=${this._fireEdit}
          ></rs-list-row>`,
      )}
      ${this._mirrored.map(
        (m) =>
          html`<rs-list-row
            wrap
            icon=${this._kindIcon(m.kind)}
            .heading=${this._heading(m.kind, m.other, this._neighborById(m.other)?.isZone ?? false, l)}
            .secondary=${this._mirroredSecondary(m, l)}
            .value=${this._gValue(m.gWk, l)}
          ></rs-list-row>`,
      )}
      ${this.boundaries.length ? nothing : this._renderAddRow(l)}
    `;
  }

  private _blockTitle(b: InteriorBoundary, l: string): string {
    const targetId = this._boundaryTargetId(b);
    if (!targetId) return localize("detail.boundaries.new_connection", l);
    return this._heading(b.kind, targetId, !!b.neighbor_zone_id, l);
  }

  private _renderEditorBlock(b: InteriorBoundary, l: string) {
    return html`<div class="boundary-block">
      <div class="boundary-head">
        <h4 class="boundary-title">${this._blockTitle(b, l)}</h4>
        <rs-icon-button
          size="sm"
          icon="mdi:trash-can-outline"
          label=${localize("detail.boundaries.delete", l)}
          @click=${() => this._remove(b.id)}
        ></rs-icon-button>
      </div>
      ${this._renderBoundaryFields(b, l, (patch) => this._patch(b, patch), false)}
    </div>`;
  }

  private _renderDraft(l: string) {
    return html`<div class="boundary-block">
      <div class="boundary-head">
        <h4 class="boundary-title">${this._blockTitle(this._draft, l)}</h4>
      </div>
      <div class="hint">${localize("detail.boundaries.add_hint", l)}</div>
      ${this._renderBoundaryFields(this._draft, l, (patch) => this._patchDraft(patch), true)}
      ${this._error ? html`<div class="error">${this._error}</div>` : nothing}
      <div class="draft-actions">
        <ha-button @click=${() => void this._saveDraft()}>
          ${localize("detail.boundaries.save", l)}
        </ha-button>
        <ha-button appearance="plain" @click=${() => (this._adding = false)}>
          ${localize("detail.boundaries.cancel", l)}
        </ha-button>
      </div>
    </div>`;
  }

  private _neighborKey(b: InteriorBoundary): string {
    return b.neighbor_zone_id ? `z:${b.neighbor_zone_id}` : `r:${b.neighbor_area_id ?? ""}`;
  }

  private _splitNeighbor(key: string): Partial<InteriorBoundary> {
    if (key === "") return { neighbor_area_id: undefined, neighbor_zone_id: undefined };
    if (key.startsWith("z:"))
      return { neighbor_zone_id: key.slice(2), neighbor_area_id: undefined };
    return { neighbor_area_id: key.slice(2), neighbor_zone_id: undefined };
  }

  private _takenKeys(currentId?: string): Set<string> {
    const taken = new Set(
      this.boundaries.filter((b) => b.id !== currentId).map((b) => this._neighborKey(b)),
    );
    // Mirrored neighbors are already declared from the other side; offering
    // them here would only earn the backend duplicate rejection.
    for (const m of this._mirrored) taken.add(`r:${m.other}`);
    return taken;
  }

  private _neighborOptions(currentKey: string, taken: Set<string>) {
    const option = (n: NeighborOption) => {
      const key = `${n.isZone ? "z" : "r"}:${n.id}`;
      return html`<option value=${key} ?selected=${key === currentKey}>${n.name}</option>`;
    };
    const rooms = this._neighbors.filter((n) => !n.isZone && !taken.has(`r:${n.id}`));
    const zones = this._neighbors.filter((n) => n.isZone && !taken.has(`z:${n.id}`));
    return html`
      ${
        rooms.length
          ? html`<optgroup label=${localize("detail.boundaries.rooms_group", this.hass.language)}>
              ${rooms.map(option)}
            </optgroup>`
          : nothing
      }
      ${
        zones.length
          ? html`<optgroup label=${localize("detail.boundaries.zones_group", this.hass.language)}>
              ${zones.map(option)}
            </optgroup>`
          : nothing
      }
    `;
  }

  private _renderBoundaryFields(
    b: InteriorBoundary,
    l: string,
    onPatch: (patch: Partial<InteriorBoundary>) => void,
    isDraft: boolean,
  ) {
    const currentKey = this._neighborKey(b);
    const taken = this._takenKeys(isDraft ? undefined : b.id);
    // The current side of this very boundary must stay selectable even
    // though it is "taken" by definition.
    taken.delete(currentKey);
    return html`<div class="boundary-fields">
      <rs-field .label=${localize("detail.boundaries.neighbor", l)}>
        <select
          .value=${currentKey}
          @change=${(e: Event) => {
            const v = (e.target as HTMLSelectElement).value;
            if (isDraft && v === "new") {
              this._creatingZone = true;
              this.requestUpdate();
            } else {
              onPatch(this._splitNeighbor(v));
            }
          }}
        >
          <option value="">-</option>
          ${this._neighborOptions(currentKey, taken)}
          ${
            isDraft
              ? html`<option value="new">${localize("detail.boundaries.new_zone", l)}</option>`
              : nothing
          }
        </select>
      </rs-field>
      ${
        isDraft && this._creatingZone
          ? html`<div class="draft-actions">
              <input
                type="text"
                part="input"
                placeholder=${localize("detail.boundaries.zone_name", l)}
                .value=${this._newZoneName}
                @input=${(e: Event) => (this._newZoneName = (e.target as HTMLInputElement).value)}
              />
              <ha-button @click=${() => void this._createZone()}>
                ${localize("detail.boundaries.create_zone", l)}
              </ha-button>
            </div>`
          : nothing
      }
      <rs-segmented
        wrap
        .label=${localize("detail.boundaries.kind", l)}
        .options=${[
          { value: "opening", label: localize("detail.boundaries.kind_opening", l) },
          { value: "door", label: localize("detail.boundaries.kind_door", l) },
        ]}
        .value=${b.kind}
        @value-changed=${(e: CustomEvent<{ value: string }>) =>
          onPatch({ kind: e.detail.value as InteriorBoundary["kind"] })}
      ></rs-segmented>
      <rs-number-field
        label=${localize("detail.boundaries.g_nominal", l)}
        .min=${0}
        .max=${G_WK_MAX}
        .step=${5}
        .value=${b.g_nominal_wk ?? 0}
        @value-changed=${(e: CustomEvent<{ value: number }>) => onPatch({ g_nominal_wk: e.detail.value })}
      ></rs-number-field>
      ${
        b.kind === "door"
          ? html`
              <ha-entity-picker
                .hass=${this.hass}
                .includeDomains=${["binary_sensor"]}
                .value=${b.sensor_entity ?? ""}
                .label=${localize("detail.boundaries.sensor", l)}
                @value-changed=${(e: CustomEvent) =>
                  onPatch({ sensor_entity: (e.detail?.value as string) ?? "" })}
              ></ha-entity-picker>
              <rs-number-field
                label=${localize("detail.boundaries.closed_factor", l)}
                .min=${0.01}
                .max=${1}
                .step=${0.01}
                .value=${b.closed_factor ?? 0.12}
                @value-changed=${(e: CustomEvent<{ value: number }>) =>
                  onPatch({ closed_factor: e.detail.value })}
              ></rs-number-field>
              <rs-segmented
                wrap
                .label=${localize("detail.boundaries.default_state", l)}
                .options=${[
                  { value: "open", label: localize("detail.boundaries.state_open", l) },
                  { value: "closed", label: localize("detail.boundaries.state_closed", l) },
                ]}
                .value=${b.default_state ?? "closed"}
                @value-changed=${(e: CustomEvent<{ value: string }>) =>
                  onPatch({ default_state: e.detail.value as InteriorBoundary["default_state"] })}
              ></rs-segmented>
            `
          : nothing
      }
      <rs-segmented
        wrap
        .label=${localize("detail.boundaries.flow", l)}
        .options=${[
          { value: "auto", label: localize("detail.boundaries.flow_auto", l) },
          { value: "power_law", label: localize("detail.boundaries.flow_power_law", l) },
          { value: "linear", label: localize("detail.boundaries.flow_linear", l) },
        ]}
        .value=${b.flow ?? "auto"}
        @value-changed=${(e: CustomEvent<{ value: string }>) =>
          onPatch({ flow: e.detail.value as InteriorBoundary["flow"] })}
      ></rs-segmented>
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "rs-boundaries-section": RsBoundariesSection;
  }
}
