/**
 * Interior boundaries section on the room detail page (zone graph, M2).
 *
 * Declares openings (doorless connections) and doors (with an open/closed
 * sensor) toward other room sections of the house - the same sections the
 * Rooms tab lists. A section that does not exist yet is created here as a
 * real Home Assistant area plus a ThermalAccountant room, exactly like
 * setting it up from the Rooms tab. Each connection is declared from one
 * side only: the backend mirrors the edge onto the neighbor's page, where
 * it shows here as a read-only row ("declared in ... - edit there").
 *
 * The exchange parameters (conductance, exchange law, closed-door leakage)
 * are backend-owned: the panel owns only the physical declaration, and the
 * backend assigns defaults and learns the effective values.
 */
import { LitElement, html, css, nothing, type PropertyValues } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import type { HomeAssistant, InteriorBoundary, InteriorBoundaryKind } from "../types";
import { localize } from "../utils/localize";
import { tokens } from "../styles/tokens";
import { formStyles } from "../styles/form-styles";
import "./shared/rs-field";
import "./shared/rs-list-row";
import "./shared/rs-icon-button";
import "./shared/rs-segmented";

interface NeighborOption {
  id: string;
  name: string;
  configured: boolean;
}

/** One mirrored edge as reported in the rooms/list zone_graph payload. */
interface MirroredEdge {
  other: string;
  declaredBy: string;
  kind: InteriorBoundaryKind;
  state: string;
}

interface ZoneGraphEdge {
  other?: string;
  declared_by?: string;
  kind?: string;
  state?: string;
  mirrored?: boolean;
}

function newBoundaryId(): string {
  return `b${Math.random().toString(36).slice(2, 10)}`;
}

@customElement("rs-boundaries-section")
export class RsBoundariesSection extends LitElement {
  @property({ attribute: false }) public hass!: HomeAssistant;
  @property({ type: String }) public areaId = "";
  @property({ type: Boolean }) public editing = false;
  @property({ type: Array }) public boundaries: InteriorBoundary[] = [];

  @state() private _neighbors: NeighborOption[] = [];
  @state() private _configuredIds: Set<string> = new Set();
  @state() private _mirrored: MirroredEdge[] = [];
  @state() private _adding = false;
  @state() private _draft: InteriorBoundary = { id: "", kind: "opening" };
  @state() private _newSectionName = "";
  @state() private _creatingSection = false;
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
        rooms:
          | Record<string, { display_name?: string }>
          | { area_id: string; display_name?: string; config?: { display_name?: string } }[];
        zone_graph?: { rooms?: Record<string, ZoneGraphEdge[]> };
      }>({
        type: "thermalaccountant/rooms/list",
      });
      // rooms/list sends rooms keyed by area_id; handle a plain list too.
      const roomEntries: [string, { area_id?: string; display_name?: string }][] = Array.isArray(
        resp.rooms,
      )
        ? resp.rooms.map((r) => [r.area_id ?? "", r])
        : Object.entries(resp.rooms ?? {});
      const configured = new Set<string>();
      const displayNames = new Map<string, string>();
      for (const [key, room] of roomEntries) {
        const id = key || room.area_id || "";
        if (!id) continue;
        configured.add(id);
        if (room.display_name) displayNames.set(id, room.display_name);
      }
      // Sections are the Home Assistant areas - the same list the Rooms tab
      // shows. Configured rooms lead, then alphabetical.
      const options: NeighborOption[] = [];
      const areas = this.hass.areas ?? {};
      for (const area of Object.values(areas)) {
        if (area.area_id !== this.areaId) {
          options.push({
            id: area.area_id,
            name: displayNames.get(area.area_id) || area.name || area.area_id,
            configured: configured.has(area.area_id),
          });
        }
      }
      if (!Object.keys(areas).length) {
        for (const id of configured) {
          if (id !== this.areaId)
            options.push({ id, name: displayNames.get(id) || id, configured: true });
        }
      }
      options.sort((a, b) =>
        a.configured !== b.configured ? (a.configured ? -1 : 1) : a.name.localeCompare(b.name),
      );
      this._neighbors = options;
      this._configuredIds = configured;
      const edges = resp.zone_graph?.rooms?.[this.areaId] ?? [];
      this._mirrored = edges
        .filter((e) => e.mirrored && e.other)
        .map((e) => ({
          other: e.other as string,
          declaredBy: e.declared_by || (e.other as string),
          kind: (e.kind === "door" ? "door" : "opening") as InteriorBoundaryKind,
          state: e.state ?? "",
        }));
    } catch {
      this._neighbors = [];
      this._mirrored = [];
    }
  }

  /** A section needs a ThermalAccountant room before a boundary may name it. */
  private async _ensureConfigured(areaId: string): Promise<boolean> {
    if (!areaId || this._configuredIds.has(areaId)) return true;
    try {
      await this.hass.callWS({ type: "thermalaccountant/rooms/save", area_id: areaId });
    } catch (err) {
      this._error = (err as Error)?.message ?? String(err);
      this.requestUpdate();
      return false;
    }
    this._configuredIds = new Set([...this._configuredIds, areaId]);
    this._neighbors = [...this._neighbors].sort((a, b) =>
      a.id === areaId ? -1 : b.id === areaId ? 1 : 0,
    );
    this._neighbors = this._neighbors.map((n) =>
      n.id === areaId ? { ...n, configured: true } : n,
    );
    return true;
  }

  private async _pickNeighbor(
    value: string,
    onPatch: (patch: Partial<InteriorBoundary>) => void,
    isDraft: boolean,
  ): Promise<void> {
    if (isDraft && value === "new") {
      this._creatingSection = true;
      this.requestUpdate();
      return;
    }
    this._error = "";
    const id = value;
    if (id && !(await this._ensureConfigured(id))) {
      this.requestUpdate();
      return;
    }
    onPatch(id ? { neighbor_area_id: id } : { neighbor_area_id: undefined });
  }

  /** Create a brand-new section: HA area plus ThermalAccountant room. */
  private async _createSection(): Promise<void> {
    const name = this._newSectionName.trim();
    if (!name) return;
    try {
      const existing = Object.values(this.hass.areas ?? {}).find(
        (a) => a.name.toLocaleLowerCase() === name.toLocaleLowerCase(),
      );
      let areaId = existing?.area_id ?? "";
      if (!areaId) {
        const created = await this.hass.callWS<{ area_id: string; name?: string }>({
          type: "config/area_registry/create",
          name,
        });
        areaId = created.area_id;
        if (areaId && !this._neighbors.some((n) => n.id === areaId)) {
          this._neighbors = [
            ...this._neighbors,
            { id: areaId, name: created.name || name, configured: false },
          ];
        }
      }
      if (!areaId || !(await this._ensureConfigured(areaId))) return;
      this._creatingSection = false;
      this._newSectionName = "";
      this._patchDraft({ neighbor_area_id: areaId });
      void this._fetchNeighbors();
    } catch (err) {
      this._error = (err as Error)?.message ?? String(err);
      this.requestUpdate();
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
    this._draft = { id: newBoundaryId(), kind: "opening", default_state: "closed" };
    this._error = "";
    this._adding = true;
  }

  private async _saveDraft(): Promise<void> {
    if (!this._draft.neighbor_area_id) {
      this._error = localize("detail.boundaries.err_no_neighbor", this.hass.language);
      return;
    }
    // The parent owns the rooms/save diff; a rejected save surfaces there.
    this._emit([...this.boundaries, this._draft]);
    this._adding = false;
    this._error = "";
  }

  // ---------------------------------------------------------------- labels

  private _neighborById(id: string): NeighborOption | undefined {
    return this._neighbors.find((n) => n.id === id);
  }

  private _heading(kind: InteriorBoundaryKind, otherId: string, l: string): string {
    const kindLabel = localize(
      kind === "door" ? "detail.boundaries.kind_door" : "detail.boundaries.kind_opening",
      l,
    );
    const name = this._neighborById(otherId)?.name ?? otherId;
    return `${kindLabel} ${localize("detail.boundaries.to", l)} ${name}`;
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
      ${this._error && !this._adding ? html`<div class="error">${this._error}</div>` : nothing}
      ${this.boundaries.map((b) => this._renderEditorBlock(b, l))}
      ${
        this._mirrored.length
          ? html`
              <p class="hint">${localize("detail.boundaries.mirrored_hint", l)}</p>
              ${this._mirrored.map(
                (m) =>
                  html`<div class="mirrored-block">
                    <div class="mirrored-head">${this._heading(m.kind, m.other, l)}</div>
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
            .heading=${this._heading(b.kind, b.neighbor_area_id ?? "", l)}
            .secondary=${this._doorStateNote(b, l)}
            @row-click=${this._fireEdit}
          ></rs-list-row>`,
      )}
      ${this._mirrored.map(
        (m) =>
          html`<rs-list-row
            wrap
            icon=${this._kindIcon(m.kind)}
            .heading=${this._heading(m.kind, m.other, l)}
            .secondary=${this._mirroredSecondary(m, l)}
          ></rs-list-row>`,
      )}
      ${this.boundaries.length ? nothing : this._renderAddRow(l)}
    `;
  }

  private _blockTitle(b: InteriorBoundary, l: string): string {
    if (!b.neighbor_area_id) return localize("detail.boundaries.new_connection", l);
    return this._heading(b.kind, b.neighbor_area_id, l);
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

  private _takenIds(currentId?: string): Set<string> {
    const taken = new Set(
      this.boundaries
        .filter((b) => b.id !== currentId && b.neighbor_area_id)
        .map((b) => b.neighbor_area_id as string),
    );
    // Mirrored neighbors are already declared from the other side; offering
    // them here would only earn the backend duplicate rejection.
    for (const m of this._mirrored) taken.add(m.other);
    return taken;
  }

  private _renderBoundaryFields(
    b: InteriorBoundary,
    l: string,
    onPatch: (patch: Partial<InteriorBoundary>) => void,
    isDraft: boolean,
  ) {
    const currentId = b.neighbor_area_id ?? "";
    const taken = this._takenIds(isDraft ? undefined : b.id);
    taken.delete(currentId);
    const notSetUp = localize("card.not_set_up", l);
    return html`<div class="boundary-fields">
      <rs-field .label=${localize("detail.boundaries.neighbor", l)}>
        <select
          .value=${currentId}
          @change=${(e: Event) =>
            void this._pickNeighbor((e.target as HTMLSelectElement).value, onPatch, isDraft)}
        >
          <option value="">-</option>
          ${this._neighbors
            .filter((n) => !taken.has(n.id))
            .map(
              (n) =>
                html`<option value=${n.id} ?selected=${n.id === currentId}>
                  ${n.name}${n.configured ? "" : ` (${notSetUp})`}
                </option>`,
            )}
          ${
            isDraft
              ? html`<option value="new">${localize("detail.boundaries.new_section", l)}</option>`
              : nothing
          }
        </select>
      </rs-field>
      ${
        isDraft && this._creatingSection
          ? html`<div class="draft-actions">
              <input
                type="text"
                part="input"
                placeholder=${localize("detail.boundaries.section_name", l)}
                .value=${this._newSectionName}
                @input=${(e: Event) => (this._newSectionName = (e.target as HTMLInputElement).value)}
              />
              <ha-button @click=${() => void this._createSection()}>
                ${localize("detail.boundaries.create_section", l)}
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
              ${
                b.sensor_entity
                  ? nothing
                  : html`<rs-segmented
                      wrap
                      .label=${localize("detail.boundaries.default_state", l)}
                      .options=${[
                        { value: "open", label: localize("detail.boundaries.state_open", l) },
                        { value: "closed", label: localize("detail.boundaries.state_closed", l) },
                      ]}
                      .value=${b.default_state ?? "closed"}
                      @value-changed=${(e: CustomEvent<{ value: string }>) =>
                        onPatch({
                          default_state: e.detail.value as InteriorBoundary["default_state"],
                        })}
                    ></rs-segmented>`
              }
            `
          : nothing
      }
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "rs-boundaries-section": RsBoundariesSection;
  }
}
