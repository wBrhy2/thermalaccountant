/**
 * House map editor: floors of drawn grid areas, connections on cell borders,
 * in-cell placements and vertical links between floors (control/house_map.py).
 *
 * The editor is a working copy over `thermalaccountant/map/get`; Save posts the
 * whole map against the loaded revision. The backend owns validation, derived
 * geometry and tile-mode conversion - the mode switch previews through
 * `map/mode_preview` and confirms through `map/mode_switch` (or a save of a
 * dirty working copy). Areas created here are real Home Assistant areas plus
 * ThermalAccountant rooms, exactly like the boundaries section creates them.
 * With the overlay on, cells take the rooms' live temperatures and interior
 * edges widen and heat up with their nominal conductance from the flow area.
 */
import { LitElement, html, svg, css, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import type {
  BoundaryFlowEntry,
  HomeAssistant,
  HouseMap,
  HouseMapEdge,
  HouseMapFloor,
  HouseMapLink,
  HouseMapPlacement,
  HouseMapResponse,
  MapDerived,
  MapEdgeKind,
  MapLinkKind,
  MapOrphans,
  RoomConfig,
} from "../../types";
import { localize } from "../../utils/localize";
import {
  PLAN_AREA_COLORS,
  PLAN_PALETTES,
  readableInk,
  type PlanPalette,
  type PlanTheme,
} from "../../utils/plan-palette";
import { tokens, alertStyles } from "../../styles/tokens";
import { fireSaveStatus } from "../../utils/events";
import { errorText } from "../../utils/errors";
import { showToast } from "../../utils/toast";
import { formatNumber } from "../../utils/format";
import {
  DOOR_CLOSED_FACTOR,
  TILE_M,
  addEdge,
  areaAt,
  availableHaAreas,
  canonicalEdge,
  cleanupFloor,
  cloneMap,
  conductanceWk,
  edgeAreas,
  edgeGeoKey,
  effectiveFlowArea,
  effectiveLinkFlowArea,
  eraseCell,
  floorBounds,
  formatWatts,
  heatFlowW,
  isValidEdge,
  localAreaStats,
  nearestBorder,
  newHouseId,
  paintCell,
  type EdgeCoords,
} from "../../utils/house-map";
import "../shared/rs-segmented";
import "../shared/rs-number-field";
import "../shared/rs-icon-button";
import "../shared/rs-field";
import "../shared/rs-edit-dialog";
import "../shared/rs-confirm-dialog";

type ToolId = "select" | "paint" | "erase" | "edge" | "edgeErase" | "place" | "link";
type Sel =
  | { type: "area"; areaId: string }
  | { type: "edge"; edgeId: string }
  | { type: "placement"; placementId: string }
  | { type: "link"; linkId: string };

interface ViewBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

@customElement("rs-house-map")
export class RsHouseMap extends LitElement {
  @property({ attribute: false }) public hass!: HomeAssistant;
  @property({ attribute: false }) public rooms: Record<string, RoomConfig> = {};
  @property({ type: Number }) public outdoorTemp: number | null = null;
  /** Learned effective boundary flows from zone-graph diagnostics, if fed. */
  @property({ attribute: false }) public boundaryFlow: Record<string, BoundaryFlowEntry> = {};

  @state() private _map: HouseMap | null = null;
  @state() private _derived: MapDerived | null = null;
  @state() private _orphans: MapOrphans | null = null;
  @state() private _loading = true;
  @state() private _error = "";
  @state() private _conflict = false;
  @state() private _dirty = false;
  @state() private _floorId = "";
  @state() private _tool: ToolId = "select";
  @state() private _overlay = true;
  @state() private _targetAreaId = "";
  @state() private _sel: Sel | null = null;
  @state() private _edgeKind: MapEdgeKind = "opening";
  @state() private _linkKind: MapLinkKind = "opening";
  @state() private _linkFrom: { floor_id: string; area_id: string; x: number; y: number } | null =
    null;
  @state() private _placementKind: "entity" | "object" = "entity";
  @state() private _pendingEntity = "";
  @state() private _pendingLabel = "";
  @state() private _pendingIcon = "";
  @state() private _pendingColor = "#ffd24c";
  @state() private _planTheme: PlanTheme | null = null;
  @state() private _newAreaName = "";
  @state() private _newAreaHeightM = 2.5;
  @state() private _existingAreaId = "";
  @state() private _view: ViewBox = { x: -1, y: -1, w: 14, h: 10 };
  @state() private _hover: { x: number; y: number } | null = null;
  @state() private _preview: HouseMapResponse | null = null;
  @state() private _previewTile: HouseMap["tile"] | null = null;
  @state() private _confirm: { heading: string; message: string; label: string } | null = null;
  @state() private _busy = false;

  private _confirmAction: (() => void) | null = null;
  private _drag: "pan" | "paint" | "erase" | "edge" | "edgeErase" | "select" | null = null;
  private _lastGrid: { x: number; y: number } | null = null;
  private _downClient: { x: number; y: number } | null = null;
  private _fitPending = false;
  private _loadStarted = false;

  static styles = [
    tokens,
    alertStyles,
    css`
      :host {
        display: block;
        min-width: 0;
      }
      .layout {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 340px;
        gap: var(--rs-space-4);
        align-items: start;
      }
      @media (max-width: 980px) {
        .layout {
          grid-template-columns: minmax(0, 1fr);
        }
      }
      .card {
        border: 1px solid var(--rs-border);
        border-radius: var(--rs-radius);
        background: var(--rs-surface);
        padding: var(--rs-space-4);
        min-width: 0;
      }
      .card + .card {
        margin-top: var(--rs-space-4);
      }
      .card-title {
        font-size: var(--rs-font-lg);
        font-weight: 500;
        margin: 0 0 var(--rs-space-3);
      }
      .note {
        color: var(--secondary-text-color);
        font-size: 13px;
        line-height: 1.5;
        margin: var(--rs-space-2) 0 0;
      }
      .toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--rs-space-2);
        margin-bottom: var(--rs-space-3);
      }
      .toolbar .grow {
        flex: 1;
      }
      .dirty {
        color: var(--rs-warn-text);
        font-size: 13px;
        display: inline-flex;
        align-items: center;
        gap: var(--rs-space-1);
      }
      .plan {
        width: 100%;
        height: min(62vh, 560px);
        display: block;
        border-radius: var(--rs-radius-sm);
        border: 1px solid var(--plan-grid-major);
        /* Self-contained drawing surface: it ignores HA theme variables and
           tells the browser it is already dark so forced dark mode leaves it alone. */
        color-scheme: dark;
        forced-color-adjust: none;
        background: var(--plan-canvas);
        touch-action: none;
        user-select: none;
      }
      .plan-bg {
        fill: var(--plan-canvas);
      }
      .plan-empty {
        width: 100%;
        height: min(62vh, 560px);
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: var(--rs-space-3);
        border-radius: var(--rs-radius-sm);
        border: 1px solid var(--plan-grid-major);
        color-scheme: dark;
        forced-color-adjust: none;
        background-color: var(--plan-canvas);
        background-image:
          linear-gradient(var(--plan-grid-minor) 1px, transparent 1px),
          linear-gradient(90deg, var(--plan-grid-minor) 1px, transparent 1px);
        background-size: 24px 24px;
      }
      .plan-empty p {
        margin: 0;
        padding: 6px 12px;
        border-radius: 6px;
        background: var(--plan-canvas);
        color: var(--plan-ink-light);
        font-size: 14px;
      }
      .hint-bar {
        display: flex;
        justify-content: space-between;
        gap: var(--rs-space-3);
        margin-top: var(--rs-space-2);
        color: var(--secondary-text-color);
        font-size: 13px;
        min-height: 20px;
      }
      /* SVG lines use screen pixels with non-scaling-stroke: CSS px inside a
         viewBox is not a grid cell, and scaling a hairline makes it vanish. */
      .grid-line {
        stroke: var(--plan-grid-minor);
        stroke-width: 1px;
        vector-effect: non-scaling-stroke;
      }
      .grid-line.major {
        stroke: var(--plan-grid-major);
        stroke-width: 1.5px;
      }
      .area-outline {
        fill: none;
        pointer-events: none;
        vector-effect: non-scaling-stroke;
      }
      .area-outline.selected {
        stroke: var(--plan-accent);
      }
      .area-label {
        font-weight: 600;
        paint-order: stroke;
        stroke-linejoin: round;
        pointer-events: none;
      }
      .place-label {
        font-weight: 700;
        paint-order: stroke;
        stroke-linejoin: round;
        pointer-events: none;
      }
      .flow-line {
        stroke-dasharray: 0.28 0.22;
        animation-name: heatflow;
        animation-timing-function: linear;
        animation-iteration-count: infinite;
        pointer-events: none;
      }
      .flow-tick {
        stroke-dasharray: 0.14 0.1;
        animation-name: heatflowtick;
        animation-timing-function: linear;
        animation-iteration-count: infinite;
        pointer-events: none;
      }
      .flow-rev {
        animation-direction: reverse;
      }
      .flow-label {
        font-weight: 600;
        paint-order: stroke;
        stroke-linejoin: round;
        pointer-events: none;
      }
      @keyframes heatflow {
        to {
          stroke-dashoffset: -0.5;
        }
      }
      @keyframes heatflowtick {
        to {
          stroke-dashoffset: -0.24;
        }
      }
      .txt,
      select.txt {
        width: 100%;
        font: inherit;
        color: inherit;
        background: var(--rs-surface);
        border: 1px solid var(--rs-border);
        border-radius: var(--rs-radius-sm);
        padding: var(--rs-space-2);
        box-sizing: border-box;
      }
      input[type="color"].txt {
        padding: 2px;
        height: 38px;
      }
      .field-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: var(--rs-space-3);
      }
      .row-btn {
        display: flex;
        align-items: center;
        gap: var(--rs-space-2);
        width: 100%;
        text-align: left;
        border: 1px solid var(--rs-border);
        border-radius: var(--rs-radius-sm);
        background: none;
        color: inherit;
        font: inherit;
        padding: var(--rs-space-2) var(--rs-space-3);
        cursor: pointer;
        min-height: var(--rs-touch);
        box-sizing: border-box;
      }
      .row-btn[aria-pressed="true"] {
        border-color: var(--primary-color);
        background: var(--rs-fill-primary);
      }
      .row-btn .dot {
        width: 12px;
        height: 12px;
        border-radius: 50%;
        flex: none;
        border: 1px solid var(--rs-border-strong);
      }
      .row-btn .nm {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .row-btn .meta {
        color: var(--secondary-text-color);
        font-size: 12px;
        flex: none;
      }
      .stack {
        display: flex;
        flex-direction: column;
        gap: var(--rs-space-2);
      }
      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: var(--rs-space-2);
        align-items: center;
        margin-top: var(--rs-space-3);
      }
      .warn-text {
        color: var(--rs-err-text);
        font-size: 13px;
        line-height: 1.5;
      }
      .orphan-tag {
        color: var(--rs-err-text);
        font-size: 11px;
        font-weight: 600;
        flex: none;
      }
      .stats {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: var(--rs-space-2) var(--rs-space-4);
        font-size: 13px;
      }
      .stats .k {
        color: var(--secondary-text-color);
      }
      .stats .v {
        font-variant-numeric: tabular-nums;
        text-align: right;
      }
      .legend {
        display: flex;
        align-items: center;
        gap: var(--rs-space-2);
        font-size: 12px;
        color: var(--secondary-text-color);
        margin-top: var(--rs-space-2);
      }
      .legend .bar {
        flex: 1;
        height: 8px;
        border-radius: 4px;
      }
      @media (prefers-reduced-motion: reduce) {
        .plan * {
          transition: none;
        }
        .flow-line,
        .flow-tick {
          animation: none;
        }
      }
    `,
  ];

  connectedCallback(): void {
    super.connectedCallback();
    if (this.hass && !this._loadStarted) {
      this._loadStarted = true;
      void this._load();
    }
  }

  protected willUpdate(changed: Map<string, unknown>): void {
    if (changed.has("hass") && this.hass && !this._loadStarted) {
      this._loadStarted = true;
      void this._load();
    }
  }

  protected updated(): void {
    if (this._fitPending) {
      this._fitPending = false;
      this._fitView();
    }
  }

  // ------------------------------------------------------------- loading

  private async _load(): Promise<void> {
    if (!this.hass) return;
    this._loading = true;
    try {
      const resp = await this.hass.callWS<HouseMapResponse>({ type: "thermalaccountant/map/get" });
      this._applyResponse(resp);
      this._fitPending = true;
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

  private _applyResponse(resp: HouseMapResponse): void {
    this._map = resp.map;
    this._derived = resp.derived;
    this._orphans = resp.orphans;
    this._dirty = false;
    this._conflict = false;
    this._error = "";
    if (!this._map.floors.some((f) => f.id === this._floorId)) {
      this._floorId = this._map.floors[0]?.id ?? "";
    }
    // Prune selections the saved map no longer holds.
    const sel = this._selResolved();
    if (this._sel && !sel) this._sel = null;
    if (this._targetAreaId && !this._floor()?.areas.some((a) => a.area_id === this._targetAreaId)) {
      this._targetAreaId = this._floor()?.areas[0]?.area_id ?? "";
    }
  }

  private _floor(): HouseMapFloor | undefined {
    return this._map?.floors.find((f) => f.id === this._floorId);
  }

  private get _tileM(): number {
    return this._map ? TILE_M[this._map.tile] : 0.5;
  }

  private get _imperial(): boolean {
    return this._map?.tile === "1ft";
  }

  private get _unitSuffix(): string {
    return this._imperial ? "ft" : "m";
  }

  private _lenDisplay(m: number | null | undefined): number | null {
    if (m === null || m === undefined) return null;
    return this._imperial ? m / 0.3048 : m;
  }

  private _lenFromDisplay(v: number): number {
    return this._imperial ? v * 0.3048 : v;
  }

  private get _lenStep(): number {
    return this._imperial ? 0.5 : 0.1;
  }

  private _fmtM2(v: number): string {
    return `${formatNumber(v, 1, 1)} m²`;
  }

  private _fmtM(v: number): string {
    return `${formatNumber(this._imperial ? v / 0.3048 : v, 1, 1)} ${this._unitSuffix}`;
  }

  // ------------------------------------------------------------- mutation plumbing

  private _setMap(next: HouseMap): void {
    this._map = next;
    this._dirty = true;
    this._conflict = false;
  }

  private _mutate(fn: (map: HouseMap) => void): HouseMap {
    const map = cloneMap(this._map!);
    fn(map);
    return map;
  }

  private _selResolved(): Sel | null {
    if (!this._sel || !this._map) return null;
    const s = this._sel;
    if (s.type === "area")
      return this._map.floors.some((f) => f.areas.some((a) => a.area_id === s.areaId)) ? s : null;
    if (s.type === "edge")
      return this._map.floors.some((f) => f.edges.some((e) => e.id === s.edgeId)) ? s : null;
    if (s.type === "placement")
      return this._map.floors.some((f) => f.placements.some((p) => p.id === s.placementId))
        ? s
        : null;
    return this._map.links.some((l) => l.id === s.linkId) ? s : null;
  }

  private _selectedArea() {
    const s = this._selResolved();
    if (s?.type !== "area") return undefined;
    for (const f of this._map!.floors) {
      const a = f.areas.find((x) => x.area_id === s.areaId);
      if (a) return { floor: f, area: a };
    }
    return undefined;
  }

  private _selectedEdge(): { floor: HouseMapFloor; edge: HouseMapEdge } | undefined {
    const s = this._selResolved();
    if (s?.type !== "edge") return undefined;
    for (const f of this._map!.floors) {
      const e = f.edges.find((x) => x.id === s.edgeId);
      if (e) return { floor: f, edge: e };
    }
    return undefined;
  }

  private _selectedPlacement(): { floor: HouseMapFloor; placement: HouseMapPlacement } | undefined {
    const s = this._selResolved();
    if (s?.type !== "placement") return undefined;
    for (const f of this._map!.floors) {
      const p = f.placements.find((x) => x.id === s.placementId);
      if (p) return { floor: f, placement: p };
    }
    return undefined;
  }

  private _selectedLink(): HouseMapLink | undefined {
    const s = this._selResolved();
    return s?.type === "link" ? this._map!.links.find((l) => l.id === s.linkId) : undefined;
  }

  private _areaName(areaId: string): string {
    for (const f of this._map?.floors ?? []) {
      const a = f.areas.find((x) => x.area_id === areaId);
      if (a) return a.name;
    }
    return this.hass?.areas?.[areaId]?.name ?? areaId;
  }

  private _tempOf(areaId: string): number | null {
    const t = this.rooms?.[areaId]?.live?.current_temp;
    return typeof t === "number" ? t : null;
  }

  private _doorOpen(kind: string, sensor: string | undefined, defaultState?: string): boolean {
    if (kind !== "door") return true;
    if (sensor) {
      const s = this.hass?.states?.[sensor]?.state;
      if (s === "on" || s === "open") return true;
      if (s === "off" || s === "closed") return false;
    }
    return defaultState === "open";
  }

  /** 1 while a door stands open, the closed leakage factor while it does not. */
  private _doorFactor(kind: string, sensor: string | undefined, defaultState?: string): number {
    if (kind !== "door") return 1;
    return this._doorOpen(kind, sensor, defaultState) ? 1 : DOOR_CLOSED_FACTOR;
  }

  /** Zone-graph state label for a boundary of this kind/sensor. */
  private _boundaryState(kind: string, sensor: string | undefined, defaultState?: string): string {
    return kind === "door" && !this._doorOpen(kind, sensor, defaultState) ? "closed" : "open";
  }

  /**
   * Scale from nominal to learned-effective conductance for one room pair,
   * from the zone-graph diagnostics the panel feeds in. The backend reports
   * one effective W/K per boundary; the editor distributes it over the drawn
   * segments in proportion to their nominal sizes. Null while the working
   * copy is dirty (the saved diagnostics no longer describe it).
   */
  private _pairScaleWk(aId: string, bId: string, kind: string, state: string): number | null {
    if (this._dirty || !this._map || !this.boundaryFlow) return null;
    const flows = this.boundaryFlow;
    const entry =
      flows[`${aId}|${bId}|${kind}|${state}`] ??
      flows[`${bId}|${aId}|${kind}|${state}`] ??
      flows[`${aId}|${bId}`] ??
      flows[`${bId}|${aId}`];
    if (!entry || !(entry.g_wk > 0)) return null;
    const samePair = (x: string, y: string) => (x === aId && y === bId) || (x === bId && y === aId);
    let total = 0;
    for (const floor of this._map.floors) {
      for (const edge of floor.edges) {
        if (edge.kind !== kind) continue;
        if (this._boundaryState(edge.kind, edge.sensor_entity) !== state) continue;
        const [x, y] = edgeAreas(floor, edge);
        if (!x || !y || !samePair(x.area_id, y.area_id)) continue;
        const eff = effectiveFlowArea(edge, this._tileM, Math.min(x.height_m, y.height_m));
        total +=
          conductanceWk(kind, eff.flow_area_m2) * this._doorFactor(edge.kind, edge.sensor_entity);
      }
    }
    for (const link of this._map.links) {
      if (link.kind !== kind) continue;
      if (this._boundaryState(link.kind, link.sensor_entity, link.default_state) !== state)
        continue;
      if (!samePair(link.from.area_id, link.to.area_id)) continue;
      const fh = this._map.floors
        .find((f) => f.id === link.from.floor_id)
        ?.areas.find((a) => a.area_id === link.from.area_id);
      const th = this._map.floors
        .find((f) => f.id === link.to.floor_id)
        ?.areas.find((a) => a.area_id === link.to.area_id);
      if (!fh || !th) continue;
      const eff = effectiveLinkFlowArea(link, this._tileM, fh.height_m, th.height_m);
      total +=
        conductanceWk(kind, eff.flow_area_m2) *
        this._doorFactor(link.kind, link.sensor_entity, link.default_state);
    }
    return total > 0 ? entry.g_wk / total : null;
  }

  /** Signed heat flow from the first side area to the second (watts), or null. */
  private _edgeHeat(edge: HouseMapEdge, floor: HouseMapFloor) {
    const [a, b] = edgeAreas(floor, edge);
    if (!a || !b || edge.kind === "window") return null;
    const ta = this._tempOf(a.area_id);
    const tb = this._tempOf(b.area_id);
    if (ta === null || tb === null) return null;
    const eff = effectiveFlowArea(edge, this._tileM, Math.min(a.height_m, b.height_m));
    let g =
      conductanceWk(edge.kind, eff.flow_area_m2) * this._doorFactor(edge.kind, edge.sensor_entity);
    const scale = this._pairScaleWk(
      a.area_id,
      b.area_id,
      edge.kind,
      this._boundaryState(edge.kind, edge.sensor_entity),
    );
    if (scale !== null) g *= scale;
    return { watts: heatFlowW(g, ta, tb), from: a, to: b };
  }

  /** Signed heat flow from the link's `from` area to its `to` area (watts). */
  private _linkHeat(
    link: HouseMapLink,
  ): { watts: number; fromName: string; toName: string } | null {
    const fh = this._map?.floors
      .find((f) => f.id === link.from.floor_id)
      ?.areas.find((a) => a.area_id === link.from.area_id);
    const th = this._map?.floors
      .find((f) => f.id === link.to.floor_id)
      ?.areas.find((a) => a.area_id === link.to.area_id);
    if (!fh || !th) return null;
    const tf = this._tempOf(fh.area_id);
    const tt = this._tempOf(th.area_id);
    if (tf === null || tt === null) return null;
    const eff = effectiveLinkFlowArea(link, this._tileM, fh.height_m, th.height_m);
    let g =
      conductanceWk(link.kind, eff.flow_area_m2) *
      this._doorFactor(link.kind, link.sensor_entity, link.default_state);
    const scale = this._pairScaleWk(
      fh.area_id,
      th.area_id,
      link.kind,
      this._boundaryState(link.kind, link.sensor_entity, link.default_state),
    );
    if (scale !== null) g *= scale;
    return {
      watts: heatFlowW(g, tf, tt),
      fromName: fh.name,
      toName: th.name,
    };
  }

  // ------------------------------------------------------------- save and mode switch

  private async _saveMap(mapToSave: HouseMap): Promise<boolean> {
    const l = this.hass.language;
    const empty = mapToSave.floors.flatMap((f) => f.areas).find((a) => a.cells.length === 0);
    if (empty) {
      this._error = localize("map.error.empty_area", l);
      return false;
    }
    this._busy = true;
    fireSaveStatus(this, "saving");
    try {
      const resp = await this.hass.callWS<HouseMapResponse>({
        type: "thermalaccountant/map/save",
        expected_revision: this._map!.revision,
        map: mapToSave,
      });
      this._applyResponse(resp);
      fireSaveStatus(this, "saved");
      showToast(this, localize("map.saved", l), l);
      return true;
    } catch (err) {
      fireSaveStatus(this, "error");
      const code = (err as { code?: string })?.code;
      if (code === "revision_conflict") this._conflict = true;
      this._error = errorText(err, localize("error.unknown", l), l);
      return false;
    } finally {
      this._busy = false;
    }
  }

  private async _onModeChanged(tile: string): Promise<void> {
    if (!this._map || tile === this._map.tile) return;
    try {
      this._preview = await this.hass.callWS<HouseMapResponse>({
        type: "thermalaccountant/map/mode_preview",
        tile,
        map: this._map,
      });
      this._previewTile = tile as HouseMap["tile"];
    } catch (err) {
      this._error = errorText(
        err,
        localize("error.unknown", this.hass.language),
        this.hass.language,
      );
    }
  }

  private async _confirmModeSwitch(): Promise<void> {
    const preview = this._preview;
    const tile = this._previewTile;
    this._preview = null;
    this._previewTile = null;
    if (!preview || !tile || !this._map) return;
    const l = this.hass.language;
    if (this._dirty) {
      // mode_switch converts the stored map only; a dirty working copy goes
      // through save with the previewed conversion instead.
      if (await this._saveMap(preview.map)) {
        showToast(this, localize("map.mode.switched", l), l);
        this._fitPending = true;
      }
      return;
    }
    this._busy = true;
    fireSaveStatus(this, "saving");
    try {
      const resp = await this.hass.callWS<HouseMapResponse>({
        type: "thermalaccountant/map/mode_switch",
        tile,
        expected_revision: this._map.revision,
      });
      this._applyResponse(resp);
      fireSaveStatus(this, "saved");
      showToast(this, localize("map.mode.switched", l), l);
      this._fitPending = true;
    } catch (err) {
      fireSaveStatus(this, "error");
      const code = (err as { code?: string })?.code;
      if (code === "revision_conflict") this._conflict = true;
      this._error = errorText(err, localize("error.unknown", l), l);
    } finally {
      this._busy = false;
    }
  }

  // ------------------------------------------------------------- floors and areas

  private _addFloor(): void {
    if (!this._map) return;
    const taken = new Set(this._map.floors.map((f) => f.id));
    const id = newHouseId("floor", taken);
    const level = this._map.floors.length
      ? Math.max(...this._map.floors.map((f) => f.level)) + 1
      : 0;
    const name = localize("map.floor.new_name", this.hass.language, {
      n: this._map.floors.length + 1,
    });
    this._setMap(
      this._mutate((m) => {
        m.floors.push({ id, name, level, areas: [], edges: [], placements: [] });
      }),
    );
    this._floorId = id;
    this._sel = null;
    this._targetAreaId = "";
    this._fitPending = true;
  }

  private _deleteFloor(floorId: string): void {
    const l = this.hass.language;
    this._confirm = {
      heading: localize("map.floor.delete", l),
      message: localize("map.floor.delete_message", l),
      label: localize("map.floor.delete", l),
    };
    this._confirmAction = () => {
      this._setMap(
        this._mutate((m) => {
          m.floors = m.floors.filter((f) => f.id !== floorId);
          m.links = m.links.filter((x) => x.from.floor_id !== floorId && x.to.floor_id !== floorId);
        }),
      );
      this._sel = null;
      this._linkFrom = null;
      this._floorId = this._map?.floors[0]?.id ?? "";
      this._targetAreaId = this._floor()?.areas[0]?.area_id ?? "";
      this._fitPending = true;
    };
  }

  private _theme(): PlanTheme {
    if (this._planTheme) return this._planTheme;
    try {
      const stored = localStorage.getItem("thermalaccountant.planTheme");
      if (stored === "dark" || stored === "light") return stored;
    } catch {
      /* storage can be unavailable in private or embedded views */
    }
    return this.hass?.themes?.darkMode === false ? "light" : "dark";
  }

  private _palette(): PlanPalette {
    return PLAN_PALETTES[this._theme()];
  }

  private _planStyle(): string {
    const p = this._palette();
    return [
      `--plan-canvas:${p.canvas}`,
      `--plan-grid-minor:${p.gridMinor}`,
      `--plan-grid-major:${p.gridMajor}`,
      `--plan-ink-light:${p.inkLight}`,
      `--plan-accent:${p.accent}`,
    ].join(";");
  }

  private _togglePlanTheme(): void {
    const next: PlanTheme = this._theme() === "dark" ? "light" : "dark";
    this._planTheme = next;
    try {
      localStorage.setItem("thermalaccountant.planTheme", next);
    } catch {
      /* choice still applies for this view */
    }
  }

  private _paletteColor(): string {
    const count = this._map?.floors.reduce((n, f) => n + f.areas.length, 0) ?? 0;
    const colors = PLAN_AREA_COLORS[this._theme()];
    return colors[count % colors.length];
  }

  private _addAreaEntry(areaId: string, name: string): void {
    const floor = this._floor();
    if (!floor || !this._map) return;
    if (this._map.floors.some((f) => f.areas.some((a) => a.area_id === areaId))) return;
    this._setMap(
      this._mutate((m) => {
        const f = m.floors.find((x) => x.id === floor.id)!;
        f.areas.push({
          area_id: areaId,
          name,
          color: this._paletteColor(),
          height_m: this._newAreaHeightM,
          cells: [],
        });
      }),
    );
    this._targetAreaId = areaId;
    this._sel = { type: "area", areaId };
    this._tool = "paint";
  }

  /** Create (or adopt) the HA area plus TA room, then add the map entry. */
  private async _createAreaFromName(): Promise<void> {
    const name = this._newAreaName.trim();
    if (!name || !this.hass) return;
    const l = this.hass.language;
    const haFloorId = this._floor()?.ha_floor_id;
    try {
      const existing = Object.values(this.hass.areas ?? {}).find(
        (a) =>
          a.name.toLocaleLowerCase() === name.toLocaleLowerCase() &&
          (!haFloorId || a.floor_id === haFloorId),
      );
      let areaId = existing?.area_id ?? "";
      let display = existing?.name ?? name;
      if (!areaId) {
        const created = await this.hass.callWS<{ area_id: string; name?: string }>({
          type: "config/area_registry/create",
          name,
          ...(haFloorId ? { floor_id: haFloorId } : {}),
        });
        areaId = created.area_id;
        display = created.name || name;
      }
      if (!areaId) return;
      if (!this.rooms?.[areaId]) {
        await this.hass.callWS({ type: "thermalaccountant/rooms/save", area_id: areaId });
        this.dispatchEvent(new CustomEvent("room-created", { bubbles: true, composed: true }));
      }
      this._error = "";
      this._addAreaEntry(areaId, display);
      this._newAreaName = "";
    } catch (err) {
      this._error = errorText(err, localize("error.unknown", l), l);
    }
  }

  private _deleteSelectedArea(): void {
    const found = this._selectedArea();
    if (!found) return;
    const l = this.hass.language;
    this._confirm = {
      heading: localize("map.area.delete", l),
      message: localize("map.area.delete_message", l),
      label: localize("map.area.delete", l),
    };
    this._confirmAction = () => {
      const { floor, area } = found;
      this._setMap(
        this._mutate((m) => {
          const f = m.floors.find((x) => x.id === floor.id)!;
          f.areas = f.areas.filter((a) => a.area_id !== area.area_id);
          f.placements = f.placements.filter((p) => p.area_id !== area.area_id);
          cleanupFloor(m, floor.id);
        }),
      );
      if (this._targetAreaId === area.area_id)
        this._targetAreaId = this._floor()?.areas[0]?.area_id ?? "";
      this._sel = null;
    };
  }

  // ------------------------------------------------------------- pointer work

  private _toGrid(e: PointerEvent): { x: number; y: number } | null {
    const svg = this.renderRoot.querySelector<SVGSVGElement>("svg.plan");
    if (!svg) return null;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    return { x: p.x, y: p.y };
  }

  private _fitView(): void {
    const floor = this._floor();
    const svg = this.renderRoot.querySelector<SVGSVGElement>("svg.plan");
    const ratio = svg && svg.clientWidth > 0 ? svg.clientHeight / svg.clientWidth : 0.7;
    const b = floorBounds(floor);
    const pad = 1.5;
    let w = Math.max(b.w + pad * 2, 6);
    let h = w * ratio;
    if (h < b.h + pad * 2) {
      h = b.h + pad * 2;
      w = h / ratio;
    }
    this._view = {
      x: b.x + b.w / 2 - w / 2,
      y: b.y + b.h / 2 - h / 2,
      w,
      h,
    };
  }

  private _zoom(factor: number, anchor?: { x: number; y: number }): void {
    const v = this._view;
    const w = Math.min(600, Math.max(1.5, v.w * factor));
    const ratio = v.h / v.w;
    const h = w * ratio;
    const a = anchor ?? { x: v.x + v.w / 2, y: v.y + v.h / 2 };
    const fx = (a.x - v.x) / v.w;
    const fy = (a.y - v.y) / v.h;
    this._view = { x: a.x - fx * w, y: a.y - fy * h, w, h };
  }

  private _onWheel(e: WheelEvent): void {
    e.preventDefault();
    const g = this._toGrid(e as unknown as PointerEvent);
    this._zoom(e.deltaY > 0 ? 1.15 : 1 / 1.15, g ?? undefined);
  }

  private _cellsBetween(
    from: { x: number; y: number },
    to: { x: number; y: number },
  ): { x: number; y: number }[] {
    const steps = Math.max(
      1,
      Math.ceil(Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y)) * 2),
    );
    const out: { x: number; y: number }[] = [];
    for (let i = 1; i <= steps; i++) {
      out.push({
        x: Math.floor(from.x + ((to.x - from.x) * i) / steps),
        y: Math.floor(from.y + ((to.y - from.y) * i) / steps),
      });
    }
    return out;
  }

  private _applyPaint(cell: { x: number; y: number }): void {
    if (!this._targetAreaId) return;
    const next = paintCell(this._map!, this._floorId, this._targetAreaId, cell.x, cell.y);
    if (next !== this._map) this._setMap(next);
  }

  private _applyErase(cell: { x: number; y: number }): void {
    const next = eraseCell(this._map!, this._floorId, cell.x, cell.y);
    if (next !== this._map) {
      this._setMap(next);
      if (!this._floor()?.areas.some((a) => a.area_id === this._targetAreaId)) {
        this._targetAreaId = this._floor()?.areas[0]?.area_id ?? "";
      }
    }
  }

  private _applyEdgeBorder(coords: EdgeCoords, erase: boolean): void {
    const floor = this._floor();
    if (!floor) return;
    if (erase) {
      const key = edgeGeoKey(coords);
      const hit = floor.edges.find((e) => edgeGeoKey(e) === key);
      if (!hit) return;
      this._setMap(
        this._mutate((m) => {
          const f = m.floors.find((x) => x.id === floor.id)!;
          f.edges = f.edges.filter((e) => e.id !== hit.id);
        }),
      );
      if (this._sel?.type === "edge" && this._sel.edgeId === hit.id) this._sel = null;
      return;
    }
    const { map, edgeId } = addEdge(this._map!, floor.id, coords, this._edgeKind);
    if (edgeId) {
      this._setMap(map);
      this._sel = { type: "edge", edgeId };
    }
  }

  private _placeAt(cell: { x: number; y: number }): void {
    const floor = this._floor();
    const l = this.hass.language;
    const area = floor ? areaAt(floor, cell.x, cell.y) : undefined;
    if (!floor || !area) {
      this._error = localize("map.link.cell_error", l);
      return;
    }
    this._error = "";
    if (this._placementKind === "entity") {
      if (!this._pendingEntity) {
        this._error = localize("map.placement.pick_entity_hint", l);
        return;
      }
      const taken = new Set(this._map!.floors.flatMap((f) => f.placements.map((p) => p.id)));
      const id = newHouseId("p", taken);
      const entityId = this._pendingEntity;
      this._setMap(
        this._mutate((m) => {
          m.floors
            .find((x) => x.id === floor.id)!
            .placements.push({
              id,
              area_id: area.area_id,
              x: cell.x,
              y: cell.y,
              kind: "entity",
              entity_id: entityId,
            });
        }),
      );
      this._sel = { type: "placement", placementId: id };
      return;
    }
    const label = this._pendingLabel.trim();
    if (!label) {
      this._error = localize("map.placement.label_required", l);
      return;
    }
    const taken = new Set(this._map!.floors.flatMap((f) => f.placements.map((p) => p.id)));
    const id = newHouseId("p", taken);
    const icon = this._pendingIcon.trim();
    const color = this._pendingColor;
    this._setMap(
      this._mutate((m) => {
        m.floors
          .find((x) => x.id === floor.id)!
          .placements.push({
            id,
            area_id: area.area_id,
            x: cell.x,
            y: cell.y,
            kind: "object",
            label,
            ...(icon ? { icon } : {}),
            color,
          });
      }),
    );
    this._sel = { type: "placement", placementId: id };
  }

  private _linkAt(cell: { x: number; y: number }): void {
    const floor = this._floor();
    const l = this.hass.language;
    const area = floor ? areaAt(floor, cell.x, cell.y) : undefined;
    if (!floor || !area) {
      this._error = localize("map.link.cell_error", l);
      return;
    }
    this._error = "";
    const end = { floor_id: floor.id, area_id: area.area_id, x: cell.x, y: cell.y };
    if (!this._linkFrom) {
      this._linkFrom = end;
      return;
    }
    if (this._linkFrom.floor_id === floor.id) {
      showToast(this, localize("map.link.same_floor_error", l), l);
      return;
    }
    const taken = new Set(this._map!.links.map((x) => x.id));
    const id = newHouseId("l", taken);
    const from = this._linkFrom;
    const kind = this._linkKind;
    this._setMap(
      this._mutate((m) => {
        m.links.push({ id, kind, from, to: end });
      }),
    );
    this._linkFrom = null;
    this._sel = { type: "link", linkId: id };
  }

  private _selectAt(g: { x: number; y: number }): void {
    const floor = this._floor();
    if (!floor) return;
    const cx = Math.floor(g.x);
    const cy = Math.floor(g.y);
    const placement = floor.placements.find((p) => p.x === cx && p.y === cy);
    if (placement) {
      this._sel = { type: "placement", placementId: placement.id };
      return;
    }
    const link = this._map!.links.find(
      (x) =>
        (x.from.floor_id === floor.id && x.from.x === cx && x.from.y === cy) ||
        (x.to.floor_id === floor.id && x.to.x === cx && x.to.y === cy),
    );
    if (link) {
      this._sel = { type: "link", linkId: link.id };
      return;
    }
    const border = nearestBorder(g.x, g.y);
    const key = edgeGeoKey(border);
    const edge = floor.edges.find((e) => edgeGeoKey(e) === key);
    if (edge) {
      this._sel = { type: "edge", edgeId: edge.id };
      return;
    }
    const area = areaAt(floor, cx, cy);
    if (area) {
      this._sel = { type: "area", areaId: area.area_id };
      this._targetAreaId = area.area_id;
      return;
    }
    this._sel = null;
  }

  private _onPointerDown(e: PointerEvent): void {
    if (!this._map || !this._floor()) return;
    const g = this._toGrid(e);
    if (!g) return;
    const svg = e.currentTarget as SVGSVGElement;
    try {
      svg.setPointerCapture(e.pointerId);
    } catch {
      /* capture is a nicety for drags that leave the svg */
    }
    this._lastGrid = g;
    this._downClient = { x: e.clientX, y: e.clientY };
    const cell = { x: Math.floor(g.x), y: Math.floor(g.y) };
    if (e.button === 1 || this._tool === "select") {
      this._drag = this._tool === "select" ? "select" : "pan";
      return;
    }
    switch (this._tool) {
      case "paint":
        this._drag = "paint";
        this._applyPaint(cell);
        break;
      case "erase":
        this._drag = "erase";
        this._applyErase(cell);
        break;
      case "edge":
        this._drag = "edge";
        this._applyEdgeBorder(canonicalEdge(nearestBorder(g.x, g.y)), false);
        break;
      case "edgeErase":
        this._drag = "edgeErase";
        this._applyEdgeBorder(canonicalEdge(nearestBorder(g.x, g.y)), true);
        break;
      case "place":
        this._placeAt(cell);
        break;
      case "link":
        this._linkAt(cell);
        break;
    }
  }

  private _onPointerMove(e: PointerEvent): void {
    const g = this._toGrid(e);
    if (!g) return;
    const cellX = Math.floor(g.x);
    const cellY = Math.floor(g.y);
    if (!this._hover || this._hover.x !== cellX || this._hover.y !== cellY) {
      this._hover = { x: cellX, y: cellY };
    }
    if (!this._drag || !this._lastGrid) return;
    if (this._drag === "pan" || this._drag === "select") {
      if (this._drag === "pan" || this._downClientMoved(e)) {
        const v = this._view;
        this._view = {
          ...v,
          x: v.x - (g.x - this._lastGrid.x),
          y: v.y - (g.y - this._lastGrid.y),
        };
      }
    } else if (this._drag === "paint" || this._drag === "erase") {
      for (const cell of this._cellsBetween(this._lastGrid, g)) {
        if (this._drag === "paint") this._applyPaint(cell);
        else this._applyErase(cell);
      }
    } else {
      const erase = this._drag === "edgeErase";
      for (const cell of this._cellsBetween(this._lastGrid, g)) {
        this._applyEdgeBorder(canonicalEdge(nearestBorder(cell.x + 0.5, cell.y + 0.5)), erase);
      }
      this._applyEdgeBorder(canonicalEdge(nearestBorder(g.x, g.y)), erase);
    }
    this._lastGrid = g;
  }

  private _downClientMoved(e: PointerEvent): boolean {
    if (!this._downClient) return false;
    return Math.hypot(e.clientX - this._downClient.x, e.clientY - this._downClient.y) > 4;
  }

  private _onPointerUp(e: PointerEvent): void {
    const wasSelect = this._drag === "select";
    const moved = this._downClientMoved(e);
    this._drag = null;
    this._downClient = null;
    this._lastGrid = null;
    if (wasSelect && !moved) {
      const g = this._toGrid(e);
      if (g) this._selectAt(g);
    }
  }

  // ------------------------------------------------------------- patches

  private _patchArea(areaId: string, patch: Partial<HouseMap["floors"][0]["areas"][0]>): void {
    this._setMap(
      this._mutate((m) => {
        for (const f of m.floors) {
          const a = f.areas.find((x) => x.area_id === areaId);
          if (a) Object.assign(a, patch);
        }
      }),
    );
  }

  private _patchEdge(edgeId: string, patch: Partial<HouseMapEdge>): void {
    this._setMap(
      this._mutate((m) => {
        for (const f of m.floors) {
          const e = f.edges.find((x) => x.id === edgeId);
          if (e) {
            Object.assign(e, patch);
            for (const k of Object.keys(patch) as (keyof HouseMapEdge)[]) {
              if (patch[k] === undefined) delete e[k];
            }
            if (e.kind !== "window") delete e.sill_m;
          }
        }
      }),
    );
  }

  private _patchLink(linkId: string, patch: Partial<HouseMapLink>): void {
    this._setMap(
      this._mutate((m) => {
        const l = m.links.find((x) => x.id === linkId);
        if (!l) return;
        Object.assign(l, patch);
        for (const k of Object.keys(patch) as (keyof HouseMapLink)[]) {
          if (patch[k] === undefined) delete l[k];
        }
      }),
    );
  }

  private _deleteEdge(edgeId: string): void {
    this._setMap(
      this._mutate((m) => {
        for (const f of m.floors) f.edges = f.edges.filter((e) => e.id !== edgeId);
      }),
    );
    this._sel = null;
  }

  private _deletePlacement(placementId: string): void {
    this._setMap(
      this._mutate((m) => {
        for (const f of m.floors) {
          f.placements = f.placements.filter((p) => p.id !== placementId);
        }
      }),
    );
    this._sel = null;
  }

  private _deleteLink(linkId: string): void {
    const l = this.hass.language;
    this._confirm = {
      heading: localize("map.link.delete", l),
      message: localize("map.link.delete_message", l),
      label: localize("map.link.delete", l),
    };
    this._confirmAction = () => {
      this._setMap(
        this._mutate((m) => {
          m.links = m.links.filter((x) => x.id !== linkId);
        }),
      );
      this._sel = null;
    };
  }

  private _askConfirm(): void {
    const action = this._confirmAction;
    this._confirm = null;
    this._confirmAction = null;
    action?.();
  }

  // ------------------------------------------------------------- render bits

  private _toolOptions(l: string) {
    return [
      { value: "select", label: localize("map.tool.select", l), icon: "mdi:cursor-default" },
      { value: "paint", label: localize("map.tool.paint", l), icon: "mdi:brush" },
      { value: "erase", label: localize("map.tool.erase", l), icon: "mdi:eraser" },
      {
        value: "edge",
        label: localize("map.tool.edge", l),
        icon: "mdi:transit-connection-horizontal",
      },
      { value: "edgeErase", label: localize("map.tool.edge_erase", l), icon: "mdi:link-off" },
      { value: "place", label: localize("map.tool.place", l), icon: "mdi:plus-circle-outline" },
      { value: "link", label: localize("map.tool.link", l), icon: "mdi:stairs" },
    ];
  }

  private _tempColor(t: number, min: number, max: number): string {
    const palette = this._palette();
    if (max <= min) return `rgb(${palette.temperatureMiddle.join(",")})`;
    const f = Math.min(1, Math.max(0, (t - min) / (max - min)));
    // Cold steel blue into neutral into warm brick, in two legs.
    const c1 = palette.temperatureCold;
    const c2 = palette.temperatureMiddle;
    const c3 = palette.temperatureWarm;
    const rgb = [0, 1, 2].map((i) =>
      f < 0.5
        ? Math.round(c1[i] + (c2[i] - c1[i]) * f * 2)
        : Math.round(c2[i] + (c3[i] - c2[i]) * (f - 0.5) * 2),
    );
    return `rgb(${rgb.join(",")})`;
  }

  private _edgeStroke(edge: HouseMapEdge, floor: HouseMapFloor): string {
    const palette = this._palette();
    if (edge.kind === "window") return palette.edgeWindow;
    if (edge.kind === "door") return palette.edgeDoor;
    const [a, b] = edgeAreas(floor, edge);
    return a && b ? palette.edgeOpening : palette.edgeExternal;
  }

  /** Outline path of an area's outer boundary, in grid units. */
  private _areaOutlinePath(cells: [number, number][]): string {
    const occupied = new Set(cells.map(([x, y]) => `${x},${y}`));
    const segments: string[] = [];
    for (const [x, y] of cells) {
      if (!occupied.has(`${x},${y - 1}`)) segments.push(`M${x} ${y}H${x + 1}`);
      if (!occupied.has(`${x},${y + 1}`)) segments.push(`M${x} ${y + 1}H${x + 1}`);
      if (!occupied.has(`${x - 1},${y}`)) segments.push(`M${x} ${y}V${y + 1}`);
      if (!occupied.has(`${x + 1},${y}`)) segments.push(`M${x + 1} ${y}V${y + 1}`);
    }
    return segments.join(" ");
  }

  private _renderPlan(l: string) {
    const floor = this._floor();
    const v = this._view;
    const palette = this._palette();
    const planStyle = this._planStyle();
    if (!floor) {
      return html`<div class="plan-empty" style=${planStyle}>
        <p>${localize("map.area.none_on_floor", l)}</p>
        <ha-button @click=${this._addFloor}>${localize("map.floor.add", l)}</ha-button>
      </div>`;
    }
    const temps = new Map<string, number>();
    for (const a of floor.areas) {
      const t = this._tempOf(a.area_id);
      if (t !== null) temps.set(a.area_id, t);
    }
    const tMin = temps.size ? Math.min(...temps.values()) : 0;
    const tMax = temps.size ? Math.max(...temps.values()) : 1;
    const orphanAreas = new Set((this._orphans?.areas ?? []).map((o) => o.area_id));
    const orphanPlacements = new Set((this._orphans?.placements ?? []).map((o) => o.id));
    const orphanSensors = new Set((this._orphans?.sensors ?? []).map((o) => o.id));
    const sel = this._selResolved();

    const gx0 = Math.floor(v.x);
    const gx1 = Math.ceil(v.x + v.w);
    const gy0 = Math.floor(v.y);
    const gy1 = Math.ceil(v.y + v.h);
    const areaLabelSize = Math.max(0.16, v.w / 55);
    const flowLabelSize = Math.max(0.14, areaLabelSize * 0.78);
    const gridLines: unknown[] = [];
    if (gx1 - gx0 <= 220 && gy1 - gy0 <= 220) {
      const tooDense = gx1 - gx0 > 90 || gy1 - gy0 > 90;
      for (let x = gx0; x <= gx1; x++) {
        if (tooDense && x % 5 !== 0) continue;
        gridLines.push(
          svg`<line
            x1=${x}
            y1=${gy0}
            x2=${x}
            y2=${gy1}
            class="grid-line ${x % 5 === 0 ? "major" : ""}"
          ></line>`,
        );
      }
      for (let y = gy0; y <= gy1; y++) {
        if (tooDense && y % 5 !== 0) continue;
        gridLines.push(
          svg`<line
            x1=${gx0}
            y1=${y}
            x2=${gx1}
            y2=${y}
            class="grid-line ${y % 5 === 0 ? "major" : ""}"
          ></line>`,
        );
      }
    }

    const hoverBorder =
      (this._tool === "edge" || this._tool === "edgeErase") && this._hover
        ? canonicalEdge(nearestBorder(this._hover.x + 0.5, this._hover.y + 0.5))
        : null;

    return html`
      <svg
        class="plan"
        style=${planStyle}
        viewBox="${v.x} ${v.y} ${v.w} ${v.h}"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label=${localize("map.tool.select", l)}
        @pointerdown=${this._onPointerDown}
        @pointermove=${this._onPointerMove}
        @pointerup=${this._onPointerUp}
        @pointercancel=${this._onPointerUp}
        @pointerleave=${() => (this._hover = null)}
        @wheel=${this._onWheel}
      >
        <rect
          class="plan-bg"
          x=${v.x - 50}
          y=${v.y - 50}
          width=${v.w + 100}
          height=${v.h + 100}
        ></rect>
        ${gridLines}
        ${floor.areas.flatMap((area) => {
          const t = temps.get(area.area_id);
          const fill =
            this._overlay && t !== undefined ? this._tempColor(t, tMin, tMax) : area.color;
          return area.cells.map(([x, y]) => {
            const key = `${area.area_id}:${x},${y}`;
            return svg`<rect
              data-cell=${key}
              x=${x}
              y=${y}
              width="1"
              height="1"
              fill=${fill}
              stroke="none"
              shape-rendering="crispEdges"
            ></rect>`;
          });
        })}
        ${floor.areas.map((area) => {
          if (!area.cells.length) return nothing;
          const t = temps.get(area.area_id);
          const fill =
            this._overlay && t !== undefined ? this._tempColor(t, tMin, tMax) : area.color;
          const { ink } = readableInk(fill);
          const orphan = orphanAreas.has(area.area_id);
          const selected = sel?.type === "area" && sel.areaId === area.area_id;
          const d = this._areaOutlinePath(area.cells);
          return svg`${
            selected
              ? svg`<path
                    class="area-outline"
                    d=${d}
                    stroke=${palette.inkDark}
                    stroke-width="5"
                  ></path>`
              : nothing
          }<path
              class="area-outline ${selected ? "selected" : ""}"
              d=${d}
              stroke=${orphan ? palette.error : selected ? palette.accent : ink}
              stroke-width=${selected ? "2.5" : "1.5"}
              stroke-dasharray=${orphan ? "6 4" : nothing}
            ></path>`;
        })}
        ${floor.areas.map((area) => {
          if (!area.cells.length) return nothing;
          const t = temps.get(area.area_id);
          const fill =
            this._overlay && t !== undefined ? this._tempColor(t, tMin, tMax) : area.color;
          const { ink, halo } = readableInk(fill);
          const cx = area.cells.reduce((s, c) => s + c[0], 0) / area.cells.length + 0.5;
          const cy = area.cells.reduce((s, c) => s + c[1], 0) / area.cells.length + 0.5;
          return svg`<text
            class="area-label"
            x=${cx}
            y=${cy}
            text-anchor="middle"
            dominant-baseline="central"
            fill=${ink}
            stroke=${halo}
            stroke-width=${areaLabelSize * 0.16}
            font-size=${areaLabelSize}
            >${area.name}</text
          >`;
        })}
        ${
          this._hover && this._tool !== "edge" && this._tool !== "edgeErase"
            ? svg`<rect
                x=${this._hover.x}
                y=${this._hover.y}
                width="1"
                height="1"
                fill="none"
                stroke=${palette.accent}
                stroke-width="1.5"
                vector-effect="non-scaling-stroke"
              ></rect>`
            : nothing
        }
        ${
          hoverBorder && isValidEdge(floor, hoverBorder)
            ? svg`<line
                x1=${hoverBorder.x1}
                y1=${hoverBorder.y1}
                x2=${hoverBorder.x2}
                y2=${hoverBorder.y2}
                stroke=${palette.accent}
                stroke-width="2"
                vector-effect="non-scaling-stroke"
                stroke-dasharray="6 4"
                stroke-linecap="round"
              ></line>`
            : nothing
        }
        ${floor.edges.map((edge) => {
          const selected = sel?.type === "edge" && sel.edgeId === edge.id;
          const orphan = orphanSensors.has(edge.id);
          const [a, b] = edgeAreas(floor, edge);
          const h = Math.min(a?.height_m ?? 2.5, b?.height_m ?? a?.height_m ?? 2.5);
          const eff = effectiveFlowArea(edge, this._tileM, h);
          const g = a && b ? conductanceWk(edge.kind, eff.flow_area_m2) : 0;
          const w = selected ? 0.18 : 0.09 + Math.min(0.1, g / 800);
          // Heat-flow overlay: animated dashes along the segment, warm to cold,
          // with the nominal wattage at the midpoint. Outer walls get a short
          // tick pointing across the wall (strength relative to the gap).
          let flowEl: unknown = nothing;
          if (this._overlay && !orphan) {
            const heat = this._edgeHeat(edge, floor);
            if (heat && Math.abs(heat.watts) >= 0.5) {
              const horiz = edge.y1 === edge.y2;
              const [first] = edgeAreas(floor, edge);
              const fromIsFirst = first?.area_id === heat.from.area_id;
              const forward = heat.watts > 0 ? fromIsFirst : !fromIsFirst;
              const mag = Math.min(1, Math.log10(Math.abs(heat.watts) + 1) / 3);
              const mx = (edge.x1 + edge.x2) / 2;
              const my = (edge.y1 + edge.y2) / 2;
              flowEl = svg`<line
                  class="flow-line ${forward ? "" : "flow-rev"}"
                  x1=${edge.x1}
                  y1=${edge.y1}
                  x2=${edge.x2}
                  y2=${edge.y2}
                  stroke=${palette.heat}
                  stroke-opacity=${0.45 + 0.55 * mag}
                  stroke-width=${0.07 + 0.09 * mag}
                  stroke-linecap="round"
                  style="animation-duration:${(1.5 - 0.9 * mag).toFixed(2)}s"
                ></line
                ><text
                  class="flow-label"
                  x=${horiz ? mx : mx + 0.45}
                  y=${horiz ? my - 0.36 : my}
                  text-anchor="middle"
                  dominant-baseline="central"
                  fill=${palette.inkLight}
                  stroke=${palette.inkDark}
                  stroke-width=${flowLabelSize * 0.18}
                  font-size=${flowLabelSize}
                  >${formatWatts(heat.watts)}</text
                >`;
            } else if (!heat && (a === null) !== (b === null) && this.outdoorTemp !== null) {
              const owner = (a ?? b)!;
              const t = this._tempOf(owner.area_id);
              if (t !== null && Math.abs(t - this.outdoorTemp) >= 0.5) {
                const horiz = edge.y1 === edge.y2;
                const [first] = edgeAreas(floor, edge);
                const ownerIsFirst = first?.area_id === owner.area_id;
                const nx = horiz ? 0 : ownerIsFirst ? -1 : 1;
                const ny = horiz ? (ownerIsFirst ? -1 : 1) : 0;
                const mx = (edge.x1 + edge.x2) / 2;
                const my = (edge.y1 + edge.y2) / 2;
                const heatOut = t > this.outdoorTemp;
                const inten = Math.min(1, Math.abs(t - this.outdoorTemp) / 12);
                flowEl = svg`<line
                  class="flow-tick ${heatOut ? "" : "flow-rev"}"
                  x1=${mx}
                  y1=${my}
                  x2=${mx + nx * 0.5}
                  y2=${my + ny * 0.5}
                  stroke=${heatOut ? palette.heat : palette.cool}
                  stroke-opacity=${0.45 + 0.55 * inten}
                  stroke-width="0.08"
                  stroke-linecap="round"
                  style="animation-duration:${(1.4 - 0.8 * inten).toFixed(2)}s"
                ></line>`;
              }
            }
          }
          return svg`${
            selected
              ? svg`<line
                    x1=${edge.x1}
                    y1=${edge.y1}
                    x2=${edge.x2}
                    y2=${edge.y2}
                    stroke=${palette.accent}
                    stroke-width=${w + 0.14}
                    stroke-linecap="round"
                  ></line>`
              : nothing
          }<line
              x1=${edge.x1}
              y1=${edge.y1}
              x2=${edge.x2}
              y2=${edge.y2}
              stroke=${palette.inkDark}
              stroke-width=${w + 0.07}
              stroke-linecap="round"
            ></line
            ><line
              x1=${edge.x1}
              y1=${edge.y1}
              x2=${edge.x2}
              y2=${edge.y2}
              stroke=${orphan ? palette.error : this._edgeStroke(edge, floor)}
              stroke-width=${w}
              stroke-linecap="round"
            ></line
            >${flowEl}`;
        })}
        ${this._map!.links.filter(
          (x) => x.from.floor_id === floor.id || x.to.floor_id === floor.id,
        ).map((link) => {
          const end = link.from.floor_id === floor.id ? link.from : link.to;
          const cx = end.x + 0.5;
          const cy = end.y + 0.5;
          const r = 0.32;
          const selected = sel?.type === "link" && sel.linkId === link.id;
          const orphan = orphanSensors.has(link.id);
          // Heat flow across floors: a triangle pointing away from this floor
          // when its heat leaves upward (or arrives from below), plus watts.
          const heat = this._overlay && !orphan ? this._linkHeat(link) : null;
          const outOfThisFloor =
            heat === null ? 0 : link.from.floor_id === floor.id ? heat.watts : -heat.watts;
          const showFlow = heat !== null && Math.abs(heat.watts) >= 1;
          return svg`<polygon
              points="${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}"
              fill=${orphan ? palette.error : palette.link}
              stroke=${selected ? palette.accent : palette.inkDark}
              stroke-width=${selected ? 0.1 : 0.07}
            ></polygon
            >${
              showFlow
                ? svg`<polygon
                      points=${
                        outOfThisFloor > 0
                          ? `${cx - 0.17},${cy - r - 0.08} ${cx + 0.17},${cy - r - 0.08} ${cx},${cy - r - 0.32}`
                          : `${cx - 0.17},${cy + r + 0.32} ${cx + 0.17},${cy + r + 0.32} ${cx},${cy + r + 0.08}`
                      }
                      fill=${palette.link}
                      stroke=${palette.inkDark}
                      stroke-width="0.04"
                    ></polygon
                    ><text
                      class="flow-label"
                      x=${cx + 0.48}
                      y=${cy}
                      dominant-baseline="central"
                      fill=${palette.inkLight}
                      stroke=${palette.inkDark}
                      stroke-width=${flowLabelSize * 0.18}
                      font-size=${flowLabelSize}
                      >${formatWatts(heat?.watts ?? 0)}</text
                    >`
                : nothing
            }`;
        })}
        ${
          this._linkFrom && this._linkFrom.floor_id === floor.id
            ? svg`<polygon
                points="${this._linkFrom.x + 0.5},${this._linkFrom.y + 0.18} ${this._linkFrom.x + 0.82},${this._linkFrom.y + 0.5} ${this._linkFrom.x + 0.5},${this._linkFrom.y + 0.82} ${this._linkFrom.x + 0.18},${this._linkFrom.y + 0.5}"
                fill="none"
                stroke=${palette.accent}
                stroke-width="2"
                vector-effect="non-scaling-stroke"
                stroke-dasharray="6 5"
              ></polygon>`
            : nothing
        }
        ${floor.placements.map((p) => {
          const orphan = orphanPlacements.has(p.id);
          const name =
            p.kind === "entity"
              ? ((this.hass?.states?.[p.entity_id ?? ""]?.attributes?.friendly_name as
                  string | undefined) ??
                p.entity_id ??
                "?")
              : (p.label ?? "?");
          const selected = sel?.type === "placement" && sel.placementId === p.id;
          const fill = orphan ? palette.error : (p.color ?? palette.placement);
          const { ink, halo } = readableInk(fill);
          return svg`<g>
            <title>${name}</title>
            <circle
              cx=${p.x + 0.5}
              cy=${p.y + 0.5}
              r="0.27"
              fill=${fill}
              stroke=${selected ? palette.accent : palette.inkDark}
              stroke-width=${selected ? 0.11 : 0.07}
            ></circle
            ><text
              class="place-label"
              x=${p.x + 0.5}
              y=${p.y + 0.5}
              text-anchor="middle"
              dominant-baseline="central"
              font-size="0.3"
              fill=${ink}
              stroke=${halo}
              stroke-width="0.045"
              >${name.slice(0, 1).toUpperCase()}</text
            >
          </g>`;
        })}
      </svg>
    `;
  }

  private _renderFloorCard(l: string) {
    const floor = this._floor();
    const haFloors = Object.values(this.hass?.floors ?? {});
    const orphanFloors = new Map(
      (this._orphans?.floors ?? []).map((o) => [o.floor_id, o.ha_floor_id]),
    );
    return html`
      <div class="card">
        <h3 class="card-title">${localize("map.floors", l)}</h3>
        <div class="stack">
          ${this._map!.floors.map(
            (f) =>
              html`<button
                class="row-btn"
                aria-pressed=${f.id === this._floorId ? "true" : "false"}
                @click=${() => {
                  this._floorId = f.id;
                  this._targetAreaId = f.areas[0]?.area_id ?? "";
                  this._existingAreaId = "";
                  this._fitPending = true;
                }}
              >
                <span class="nm">${f.name || f.id}</span>
                ${
                  orphanFloors.has(f.id)
                    ? html`<span class="orphan-tag">${localize("map.floor.orphan", l)}</span>`
                    : nothing
                }
                <span class="meta">L${f.level}</span>
              </button>`,
          )}
          <ha-button appearance="outlined" @click=${this._addFloor}>
            ${localize("map.floor.add", l)}
          </ha-button>
        </div>
        ${
          floor
            ? html`
                <div class="stack" style="margin-top: var(--rs-space-4)">
                  <input
                    class="txt"
                    type="text"
                    aria-label=${localize("map.floor.name", l)}
                    .value=${floor.name}
                    @change=${(e: Event) => {
                      const v = (e.target as HTMLInputElement).value.trim();
                      if (v)
                        this._setMap(
                          this._mutate((m) => {
                            m.floors.find((x) => x.id === floor.id)!.name = v;
                          }),
                        );
                    }}
                  />
                  <div class="field-grid">
                    <rs-number-field
                      .label=${localize("map.floor.level", l)}
                      .value=${floor.level}
                      .step=${1}
                      .min=${-10}
                      .max=${50}
                      @value-changed=${(e: CustomEvent<{ value: number }>) =>
                        this._setMap(
                          this._mutate((m) => {
                            m.floors.find((x) => x.id === floor.id)!.level = Math.round(
                              e.detail.value,
                            );
                          }),
                        )}
                    ></rs-number-field>
                    <rs-field .label=${localize("map.floor.ha_floor", l)}>
                      <select
                        class="txt"
                        .value=${floor.ha_floor_id ?? ""}
                        @change=${(e: Event) => {
                          const v = (e.target as HTMLSelectElement).value;
                          this._existingAreaId = "";
                          this._setMap(
                            this._mutate((m) => {
                              const f = m.floors.find((x) => x.id === floor.id)!;
                              if (v) f.ha_floor_id = v;
                              else delete f.ha_floor_id;
                            }),
                          );
                        }}
                      >
                        <option value="">${localize("map.floor.none", l)}</option>
                        ${haFloors.map(
                          (hf) =>
                            html`<option
                              value=${hf.floor_id}
                              ?selected=${hf.floor_id === floor.ha_floor_id}
                            >
                              ${hf.name}
                            </option>`,
                        )}
                      </select>
                    </rs-field>
                  </div>
                  <div class="actions">
                    <ha-button appearance="plain" @click=${() => this._deleteFloor(floor.id)}>
                      ${localize("map.floor.delete", l)}
                    </ha-button>
                  </div>
                </div>
              `
            : nothing
        }
      </div>
    `;
  }

  private _renderAreasCard(l: string) {
    const floor = this._floor();
    const orphanAreas = new Set((this._orphans?.areas ?? []).map((o) => o.area_id));
    const inMap = new Set(this._map!.floors.flatMap((f) => f.areas.map((a) => a.area_id)));
    const haAreas = availableHaAreas(this.hass?.areas, floor?.ha_floor_id, inMap);
    const existingAreaId = haAreas.some((a) => a.area_id === this._existingAreaId)
      ? this._existingAreaId
      : "";
    return html`
      <div class="card">
        <h3 class="card-title">${localize("map.areas", l)}</h3>
        ${
          !floor || !floor.areas.length
            ? html`<p class="note">${localize("map.area.none_on_floor", l)}</p>`
            : html`<div class="stack">
                ${floor.areas.map((area) => {
                  const t = this._tempOf(area.area_id);
                  const active = area.area_id === this._targetAreaId;
                  return html`<button
                    class="row-btn"
                    aria-pressed=${active ? "true" : "false"}
                    @click=${() => {
                      this._targetAreaId = area.area_id;
                      this._sel = { type: "area", areaId: area.area_id };
                      if (this._tool === "select") this._tool = "paint";
                    }}
                  >
                    <span class="dot" style="background:${area.color}"></span>
                    <span class="nm">${area.name}</span>
                    ${
                      orphanAreas.has(area.area_id)
                        ? html`<span class="orphan-tag">${localize("map.area.orphan", l)}</span>`
                        : nothing
                    }
                    <span class="meta"
                      >${localize("map.area.cells", l, { count: area.cells.length })}${
                        this._overlay && t !== null ? ` · ${formatNumber(t, 1, 1)} °C` : ""
                      }</span
                    >
                  </button>`;
                })}
              </div>`
        }
        ${
          floor
            ? html`
                <div class="stack" style="margin-top: var(--rs-space-4)">
                  <div class="field-grid">
                    <input
                      class="txt"
                      type="text"
                      placeholder=${localize("map.area.new_name_placeholder", l)}
                      .value=${this._newAreaName}
                      @input=${(e: Event) =>
                        (this._newAreaName = (e.target as HTMLInputElement).value)}
                      @keydown=${(e: KeyboardEvent) => {
                        if (e.key === "Enter") void this._createAreaFromName();
                      }}
                    />
                    <rs-number-field
                      .label=${localize("map.area.height", l)}
                      .value=${this._lenDisplay(this._newAreaHeightM)}
                      .suffix=${this._unitSuffix}
                      .step=${0.5}
                      .min=${this._lenDisplay(0.1) ?? 0.1}
                      @value-changed=${(e: CustomEvent<{ value: number }>) =>
                        (this._newAreaHeightM = this._lenFromDisplay(e.detail.value))}
                    ></rs-number-field>
                  </div>
                  <ha-button
                    ?disabled=${!this._newAreaName.trim()}
                    @click=${() => void this._createAreaFromName()}
                  >
                    ${localize("map.area.create", l)}
                  </ha-button>
                  ${
                    haAreas.length
                      ? html`<rs-field .label=${localize("map.area.add_existing", l)}>
                          <div style="display:flex;gap:var(--rs-space-2)">
                            <select
                              class="txt"
                              .value=${existingAreaId}
                              @change=${(e: Event) =>
                                (this._existingAreaId = (e.target as HTMLSelectElement).value)}
                            >
                              <option value="">-</option>
                              ${haAreas.map(
                                (a) =>
                                  html`<option
                                    value=${a.area_id}
                                    ?selected=${a.area_id === existingAreaId}
                                  >
                                    ${a.name}
                                  </option>`,
                              )}
                            </select>
                            <ha-button
                              appearance="outlined"
                              ?disabled=${!existingAreaId}
                              @click=${() => {
                                const ha = this.hass.areas[existingAreaId];
                                if (ha) this._addAreaEntry(ha.area_id, ha.name);
                              }}
                            >
                              ${localize("map.area.add_existing", l)}
                            </ha-button>
                          </div>
                        </rs-field>`
                      : nothing
                  }
                </div>
              `
            : nothing
        }
      </div>
    `;
  }

  private _renderPlacementForm(l: string) {
    return html`
      <div class="card">
        <h3 class="card-title">${localize("map.tool.place", l)}</h3>
        <div class="stack">
          <rs-segmented
            .label=${localize("map.tool.place", l)}
            .options=${[
              { value: "entity", label: localize("map.placement.entity", l) },
              { value: "object", label: localize("map.placement.object", l) },
            ]}
            .value=${this._placementKind}
            @value-changed=${(e: CustomEvent<{ value: string }>) =>
              (this._placementKind = e.detail.value as "entity" | "object")}
          ></rs-segmented>
          ${
            this._placementKind === "entity"
              ? html`<ha-entity-picker
                  .hass=${this.hass}
                  .value=${this._pendingEntity}
                  .label=${localize("map.placement.entity", l)}
                  @value-changed=${(e: CustomEvent) =>
                    (this._pendingEntity = (e.detail?.value as string) ?? "")}
                ></ha-entity-picker>`
              : html`<div class="field-grid">
                  <input
                    class="txt"
                    type="text"
                    placeholder=${localize("map.placement.label", l)}
                    aria-label=${localize("map.placement.label", l)}
                    .value=${this._pendingLabel}
                    @input=${(e: Event) =>
                      (this._pendingLabel = (e.target as HTMLInputElement).value)}
                  />
                  <input
                    class="txt"
                    type="color"
                    aria-label=${localize("map.placement.color", l)}
                    .value=${this._pendingColor}
                    @input=${(e: Event) =>
                      (this._pendingColor = (e.target as HTMLInputElement).value)}
                  />
                  <input
                    class="txt"
                    type="text"
                    placeholder=${localize("map.placement.icon", l)}
                    aria-label=${localize("map.placement.icon", l)}
                    .value=${this._pendingIcon}
                    @input=${(e: Event) =>
                      (this._pendingIcon = (e.target as HTMLInputElement).value)}
                  />
                </div>`
          }
        </div>
      </div>
    `;
  }

  private _measureField(
    l: string,
    label: string,
    valueM: number | undefined,
    onChange: (v: number | null) => void,
  ) {
    return html`<rs-number-field
      allow-empty
      .label=${label}
      .value=${this._lenDisplay(valueM)}
      .suffix=${this._unitSuffix}
      .step=${this._lenStep}
      .min=${0}
      @value-changed=${(e: CustomEvent<{ value: number | null }>) =>
        onChange(e.detail.value === null ? null : this._lenFromDisplay(e.detail.value))}
    ></rs-number-field>`;
  }

  private _renderSelectedArea(l: string) {
    const found = this._selectedArea();
    if (!found) return nothing;
    const { area, floor } = found;
    const t = this._tempOf(area.area_id);
    const stats = localAreaStats(floor, area, this._tileM);
    const derived = !this._dirty
      ? this._derived?.floors.find((f) => f.id === floor.id)?.areas[area.area_id]
      : undefined;
    return html`
      <div class="card">
        <h3 class="card-title">${area.name}</h3>
        <div class="stack">
          <input
            class="txt"
            type="text"
            aria-label=${localize("map.area.name", l)}
            .value=${area.name}
            @change=${(e: Event) => {
              const v = (e.target as HTMLInputElement).value.trim();
              if (v) this._patchArea(area.area_id, { name: v });
            }}
          />
          <div class="field-grid">
            <input
              class="txt"
              type="color"
              aria-label=${localize("map.area.color", l)}
              .value=${area.color.startsWith("#") ? area.color.slice(0, 7) : area.color}
              @change=${(e: Event) =>
                this._patchArea(area.area_id, {
                  color: (e.target as HTMLInputElement).value,
                })}
            />
            <rs-number-field
              .label=${localize("map.area.height", l)}
              .value=${this._lenDisplay(area.height_m)}
              .suffix=${this._unitSuffix}
              .step=${0.5}
              .min=${this._lenDisplay(0.1) ?? 0.1}
              @value-changed=${(e: CustomEvent<{ value: number }>) =>
                this._patchArea(area.area_id, {
                  height_m: this._lenFromDisplay(e.detail.value),
                })}
            ></rs-number-field>
          </div>
          <div class="stats">
            <span class="k">${localize("map.area.cells", l, { count: area.cells.length })}</span>
            <span></span>
            <span class="k">${localize("map.stats.area_area", l)}</span>
            <span class="v">${this._fmtM2(stats.floor_area_m2)}</span>
            <span class="k">${localize("map.stats.area_volume", l)}</span>
            <span class="v">${formatNumber(stats.volume_m3, 1, 1)} m³</span>
            <span class="k">${localize("map.stats.perimeter", l)}</span>
            <span class="v">${this._fmtM(stats.perimeter_m)}</span>
            <span class="k">${localize("map.stats.exterior_perimeter", l)}</span>
            <span class="v"
              >${this._fmtM(derived ? derived.exterior_perimeter_m : stats.exterior_perimeter_m)}</span
            >
            ${
              t !== null
                ? html`<span class="k"
                      >${localize("map.stats.temp", l, { value: formatNumber(t, 1, 1) })}</span
                    ><span></span>`
                : nothing
            }
          </div>
          <div class="actions">
            ${
              this.rooms?.[area.area_id]
                ? html`<ha-button
                    appearance="outlined"
                    @click=${() =>
                      this.dispatchEvent(
                        new CustomEvent("room-selected", {
                          detail: { areaId: area.area_id },
                          bubbles: true,
                          composed: true,
                        }),
                      )}
                  >
                    ${localize("map.area.open_room", l)}
                  </ha-button>`
                : nothing
            }
            <ha-button appearance="plain" @click=${() => this._deleteSelectedArea()}>
              ${localize("map.area.delete", l)}
            </ha-button>
          </div>
        </div>
      </div>
    `;
  }

  private _renderSelectedEdge(l: string) {
    const found = this._selectedEdge();
    if (!found) return nothing;
    const { floor, edge } = found;
    const [a, b] = edgeAreas(floor, edge);
    const heading =
      a && b
        ? localize("map.edge.interior", l, { a: a.name, b: b.name })
        : localize("map.edge.exterior", l, { a: (a ?? b)?.name ?? "?" });
    const heightRef = Math.min(a?.height_m ?? 2.5, b?.height_m ?? a?.height_m ?? 2.5);
    const eff = effectiveFlowArea(edge, this._tileM, heightRef);
    const g = a && b ? conductanceWk(edge.kind, eff.flow_area_m2) : 0;
    const heat = this._edgeHeat(edge, floor);
    const heatText =
      heat && Math.abs(heat.watts) >= 0.5
        ? ` · ${localize("map.flow.now", l, {
            value: formatWatts(heat.watts),
            from: heat.watts >= 0 ? heat.from.name : heat.to.name,
            to: heat.watts >= 0 ? heat.to.name : heat.from.name,
          })}`
        : "";
    return html`
      <div class="card">
        <h3 class="card-title">${heading}</h3>
        <div class="stack">
          <rs-segmented
            wrap
            .label=${localize("detail.boundaries.kind", l)}
            .options=${[
              { value: "opening", label: localize("detail.boundaries.kind_opening", l) },
              { value: "door", label: localize("detail.boundaries.kind_door", l) },
              { value: "window", label: localize("map.edge.kind_window", l) },
            ]}
            .value=${edge.kind}
            @value-changed=${(e: CustomEvent<{ value: string }>) =>
              this._patchEdge(edge.id, { kind: e.detail.value as MapEdgeKind })}
          ></rs-segmented>
          <input
            class="txt"
            type="text"
            placeholder=${localize("map.edge.label", l)}
            aria-label=${localize("map.edge.label", l)}
            .value=${edge.label ?? ""}
            @change=${(e: Event) => {
              const v = (e.target as HTMLInputElement).value.trim();
              this._patchEdge(edge.id, { label: v || undefined });
            }}
          />
          <ha-entity-picker
            .hass=${this.hass}
            .includeDomains=${["binary_sensor"]}
            .value=${edge.sensor_entity ?? ""}
            .label=${localize("map.edge.sensor", l)}
            @value-changed=${(e: CustomEvent) => {
              const v = ((e.detail?.value as string) ?? "").trim();
              this._patchEdge(edge.id, { sensor_entity: v || undefined });
            }}
          ></ha-entity-picker>
          <rs-field
            .label=${localize("map.edge.boundary_id", l)}
            .hint=${localize("map.edge.boundary_hint", l)}
          >
            <input
              class="txt"
              type="text"
              .value=${edge.boundary_id ?? ""}
              @change=${(e: Event) => {
                const v = (e.target as HTMLInputElement).value.trim();
                this._patchEdge(edge.id, { boundary_id: v || undefined });
              }}
            />
          </rs-field>
          <div class="field-grid">
            ${this._measureField(l, localize("map.edge.width", l), edge.width_m, (v) =>
              this._patchEdge(edge.id, { width_m: v ?? undefined }),
            )}
            ${this._measureField(l, localize("map.edge.height", l), edge.height_m, (v) =>
              this._patchEdge(edge.id, { height_m: v ?? undefined }),
            )}
            ${
              edge.kind === "window"
                ? this._measureField(l, localize("map.edge.sill", l), edge.sill_m, (v) =>
                    this._patchEdge(edge.id, { sill_m: v ?? undefined }),
                  )
                : nothing
            }
          </div>
          <p class="note">
            ${localize("map.edge.flow_area", l, { value: formatNumber(eff.flow_area_m2, 2, 2) })}
            ${
              g > 0
                ? ` · ${localize("map.edge.conductance", l, { value: formatNumber(g, 0, 0) })}`
                : ""
            }${heatText}
          </p>
          <div class="actions">
            <ha-button appearance="plain" @click=${() => this._deleteEdge(edge.id)}>
              ${localize("map.edge.delete", l)}
            </ha-button>
          </div>
        </div>
      </div>
    `;
  }

  private _renderLinksCard(l: string) {
    const link = this._selectedLink();
    let effText = "";
    if (link) {
      const fh = this._map!.floors.find((f) => f.id === link.from.floor_id)?.areas.find(
        (a) => a.area_id === link.from.area_id,
      )?.height_m;
      const th = this._map!.floors.find((f) => f.id === link.to.floor_id)?.areas.find(
        (a) => a.area_id === link.to.area_id,
      )?.height_m;
      if (fh !== undefined && th !== undefined) {
        const eff = effectiveLinkFlowArea(link, this._tileM, fh, th);
        const g = conductanceWk(link.kind, eff.flow_area_m2);
        effText = `${localize("map.link.plan_area", l, { value: formatNumber(eff.plan_area_m2, 2, 2) })} · ${localize("map.edge.flow_area", l, { value: formatNumber(eff.flow_area_m2, 2, 2) })} · ${localize("map.edge.conductance", l, { value: formatNumber(g, 0, 0) })}`;
        const heat = this._linkHeat(link);
        if (heat && Math.abs(heat.watts) >= 0.5) {
          effText += ` · ${localize("map.flow.now", l, {
            value: formatWatts(heat.watts),
            from: heat.watts >= 0 ? heat.fromName : heat.toName,
            to: heat.watts >= 0 ? heat.toName : heat.fromName,
          })}`;
        }
      }
    }
    return html`
      <div class="card">
        <h3 class="card-title">${localize("map.link.title", l)}</h3>
        <div class="stack">
          <rs-segmented
            .label=${localize("detail.boundaries.kind", l)}
            .options=${[
              { value: "opening", label: localize("detail.boundaries.kind_opening", l) },
              { value: "door", label: localize("detail.boundaries.kind_door", l) },
            ]}
            .value=${link ? link.kind : this._linkKind}
            @value-changed=${(e: CustomEvent<{ value: string }>) => {
              const v = e.detail.value as MapLinkKind;
              if (link) this._patchLink(link.id, { kind: v });
              else this._linkKind = v;
            }}
          ></rs-segmented>
          ${
            this._linkFrom
              ? html`<p class="note">
                  ${localize("map.link.first_anchor", l, {
                    floor:
                      this._map!.floors.find((f) => f.id === this._linkFrom!.floor_id)?.name ?? "",
                    area: this._areaName(this._linkFrom.area_id),
                  })}
                </p>`
              : nothing
          }
          ${
            this._map!.links.length === 0
              ? html`<p class="note">${localize("map.link.none", l)}</p>`
              : this._map!.links.map(
                  (x) =>
                    html`<button
                      class="row-btn"
                      aria-pressed=${link?.id === x.id ? "true" : "false"}
                      @click=${() => (this._sel = { type: "link", linkId: x.id })}
                    >
                      <span class="nm"
                        >${
                          x.label ||
                          `${this._areaName(x.from.area_id)} → ${this._areaName(x.to.area_id)}`
                        }</span
                      >
                      <span class="meta">${x.kind}</span>
                    </button>`,
                )
          }
          ${
            link
              ? html`
                  <input
                    class="txt"
                    type="text"
                    placeholder=${localize("map.edge.label", l)}
                    aria-label=${localize("map.edge.label", l)}
                    .value=${link.label ?? ""}
                    @change=${(e: Event) => {
                      const v = (e.target as HTMLInputElement).value.trim();
                      this._patchLink(link.id, { label: v || undefined });
                    }}
                  />
                  <ha-entity-picker
                    .hass=${this.hass}
                    .includeDomains=${["binary_sensor"]}
                    .value=${link.sensor_entity ?? ""}
                    .label=${localize("map.edge.sensor", l)}
                    @value-changed=${(e: CustomEvent) => {
                      const v = ((e.detail?.value as string) ?? "").trim();
                      this._patchLink(link.id, { sensor_entity: v || undefined });
                    }}
                  ></ha-entity-picker>
                  ${
                    link.kind === "door" && !link.sensor_entity
                      ? html`<rs-segmented
                          wrap
                          .label=${localize("map.link.default_state", l)}
                          .options=${[
                            { value: "open", label: localize("detail.boundaries.state_open", l) },
                            {
                              value: "closed",
                              label: localize("detail.boundaries.state_closed", l),
                            },
                          ]}
                          .value=${link.default_state ?? "closed"}
                          @value-changed=${(e: CustomEvent<{ value: string }>) =>
                            this._patchLink(link.id, {
                              default_state: e.detail.value as "open" | "closed",
                            })}
                        ></rs-segmented>`
                      : nothing
                  }
                  <input
                    class="txt"
                    type="text"
                    placeholder=${localize("map.edge.boundary_id", l)}
                    aria-label=${localize("map.edge.boundary_id", l)}
                    .value=${link.boundary_id ?? ""}
                    @change=${(e: Event) => {
                      const v = (e.target as HTMLInputElement).value.trim();
                      this._patchLink(link.id, { boundary_id: v || undefined });
                    }}
                  />
                  <div class="field-grid">
                    ${this._measureField(l, localize("map.edge.width", l), link.width_m, (v) =>
                      this._patchLink(link.id, { width_m: v ?? undefined }),
                    )}
                    ${this._measureField(l, localize("map.edge.height", l), link.height_m, (v) =>
                      this._patchLink(link.id, { height_m: v ?? undefined }),
                    )}
                    ${this._measureField(l, localize("map.link.depth", l), link.depth_m, (v) =>
                      this._patchLink(link.id, { depth_m: v ?? undefined }),
                    )}
                  </div>
                  ${effText ? html`<p class="note">${effText}</p>` : nothing}
                  <div class="actions">
                    <ha-button appearance="plain" @click=${() => this._deleteLink(link.id)}>
                      ${localize("map.link.delete", l)}
                    </ha-button>
                  </div>
                `
              : nothing
          }
        </div>
      </div>
    `;
  }

  private _renderSelectedPlacement(l: string) {
    const found = this._selectedPlacement();
    if (!found) return nothing;
    const { placement } = found;
    const orphan = (this._orphans?.placements ?? []).some((o) => o.id === placement.id);
    const name =
      placement.kind === "entity"
        ? ((this.hass?.states?.[placement.entity_id ?? ""]?.attributes?.friendly_name as
            string | undefined) ??
          placement.entity_id ??
          "")
        : (placement.label ?? "");
    return html`
      <div class="card">
        <h3 class="card-title">${name}</h3>
        <p class="note">
          ${
            placement.kind === "entity"
              ? localize("map.placement.kind_entity", l)
              : localize("map.placement.kind_object", l)
          }
          · ${this._areaName(placement.area_id)}
          ${orphan ? ` · ${localize("map.area.orphan", l)}` : ""}
        </p>
        <div class="actions">
          <ha-button appearance="plain" @click=${() => this._deletePlacement(placement.id)}>
            ${localize("map.placement.delete", l)}
          </ha-button>
        </div>
      </div>
    `;
  }

  private _renderStatsAndOrphans(l: string) {
    const totals = (() => {
      if (!this._dirty && this._derived) {
        return { area: this._derived.floor_area_m2, volume: this._derived.volume_m3 };
      }
      let area = 0;
      let volume = 0;
      for (const f of this._map?.floors ?? []) {
        for (const a of f.areas) {
          const fa = a.cells.length * this._tileM * this._tileM;
          area += fa;
          volume += fa * a.height_m;
        }
      }
      return { area, volume };
    })();
    const orphans = this._orphans;
    const orphanCount = orphans
      ? orphans.areas.length +
        orphans.floors.length +
        orphans.placements.length +
        orphans.sensors.length
      : 0;
    const temps = Object.keys(this.rooms ?? {})
      .map((id) => this._tempOf(id))
      .filter((t): t is number => t !== null);
    const palette = this._palette();
    return html`
      <div class="card">
        <h3 class="card-title">${localize("map.stats.house_area", l)}</h3>
        <div class="stats">
          <span class="k">${localize("map.stats.house_area", l)}</span>
          <span class="v">${this._fmtM2(totals.area)}</span>
          <span class="k">${localize("map.stats.house_volume", l)}</span>
          <span class="v">${formatNumber(totals.volume, 1, 1)} m³</span>
        </div>
        ${
          this._overlay && temps.length
            ? html`<div class="legend">
                <span>${formatNumber(Math.min(...temps), 1, 1)} °C</span>
                <span
                  class="bar"
                  style="background:linear-gradient(90deg,rgb(${palette.temperatureCold.join(",")}),rgb(${palette.temperatureMiddle.join(",")}) 50%,rgb(${palette.temperatureWarm.join(",")}))"
                ></span>
                <span>${formatNumber(Math.max(...temps), 1, 1)} °C</span>
              </div>`
            : nothing
        }
        ${
          this._overlay
            ? html`<p class="note">${localize("map.flow.legend", l)}</p>
                ${
                  this.outdoorTemp !== null
                    ? html`<p class="note">${localize("map.flow.exterior", l)}</p>`
                    : nothing
                }`
            : nothing
        }
        ${
          orphanCount
            ? html`<h3 class="card-title" style="margin-top: var(--rs-space-4)">
                  ${localize("map.orphans.title", l)}
                </h3>
                <div class="stack">
                  ${(orphans?.areas ?? []).map(
                    (o) =>
                      html`<p class="warn-text">
                        ${localize("map.orphans.area", l, { name: o.name })}
                      </p>`,
                  )}
                  ${(orphans?.floors ?? []).map(
                    (o) =>
                      html`<p class="warn-text">
                        ${localize("map.orphans.floor", l, {
                          name:
                            this._map?.floors.find((f) => f.id === o.floor_id)?.name ?? o.floor_id,
                        })}
                      </p>`,
                  )}
                  ${(orphans?.placements ?? []).map(
                    (o) =>
                      html`<p class="warn-text">
                        ${localize("map.orphans.placement", l, { id: o.id })}
                      </p>`,
                  )}
                  ${(orphans?.sensors ?? []).map(
                    (o) =>
                      html`<p class="warn-text">
                        ${localize("map.orphans.sensor", l, { id: o.id })}
                      </p>`,
                  )}
                </div>`
            : nothing
        }
      </div>
    `;
  }

  // ------------------------------------------------------------- render

  render() {
    const l = this.hass?.language ?? "en";
    if (this._loading && !this._map) {
      return html`<div class="card">${localize("map.loading", l)}</div>`;
    }
    if (!this._map) {
      return html`
        <div class="card" role="alert">
          <p class="warn-text">${localize("map.load_error", l, { error: this._error })}</p>
          <ha-button @click=${() => void this._load()}>${localize("common.retry", l)}</ha-button>
        </div>
      `;
    }
    const floor = this._floor();
    const target = floor?.areas.find((a) => a.area_id === this._targetAreaId);
    const hintKeys: Record<
      ToolId,
      | "map.hint.select"
      | "map.hint.paint"
      | "map.hint.erase"
      | "map.hint.edge"
      | "map.hint.edge_erase"
      | "map.hint.place"
      | "map.hint.link"
    > = {
      select: "map.hint.select",
      paint: "map.hint.paint",
      erase: "map.hint.erase",
      edge: "map.hint.edge",
      edgeErase: "map.hint.edge_erase",
      place: "map.hint.place",
      link: "map.hint.link",
    };
    const hintKey = hintKeys[this._tool];

    return html`
      ${this._error ? html`<p class="rs-alert" role="alert">${this._error}</p>` : nothing}
      ${
        this._conflict
          ? html`<div class="card" style="margin-bottom: var(--rs-space-4)">
              <p class="warn-text">${localize("error.revision_conflict", l)}</p>
              <div class="actions">
                <ha-button @click=${() => void this._load()}
                  >${localize("map.reload", l)}</ha-button
                >
              </div>
            </div>`
          : nothing
      }
      <div class="layout">
        <div class="card">
          <div class="toolbar">
            <rs-segmented
              wrap
              .label=${localize("map.tool.select", l)}
              .options=${this._toolOptions(l)}
              .value=${this._tool}
              @value-changed=${(e: CustomEvent<{ value: string }>) => {
                this._tool = e.detail.value as ToolId;
                this._error = "";
              }}
            ></rs-segmented>
          </div>
          ${
            this._tool === "edge" || this._tool === "edgeErase"
              ? html`<div class="toolbar">
                  <rs-segmented
                    .label=${localize("detail.boundaries.kind", l)}
                    .options=${[
                      { value: "opening", label: localize("detail.boundaries.kind_opening", l) },
                      { value: "door", label: localize("detail.boundaries.kind_door", l) },
                      { value: "window", label: localize("map.edge.kind_window", l) },
                    ]}
                    .value=${this._edgeKind}
                    @value-changed=${(e: CustomEvent<{ value: string }>) =>
                      (this._edgeKind = e.detail.value as MapEdgeKind)}
                  ></rs-segmented>
                </div>`
              : nothing
          }
          <div class="toolbar">
            <rs-icon-button
              icon="mdi:magnify-minus-outline"
              .label=${localize("map.zoom_out", l)}
              @click=${() => this._zoom(1.25)}
            ></rs-icon-button>
            <rs-icon-button
              icon="mdi:magnify-plus-outline"
              .label=${localize("map.zoom_in", l)}
              @click=${() => this._zoom(1 / 1.25)}
            ></rs-icon-button>
            <rs-icon-button
              icon="mdi:fullscreen"
              .label=${localize("map.fit", l)}
              @click=${() => this._fitView()}
            ></rs-icon-button>
            <rs-icon-button
              icon="mdi:thermometer"
              .label=${localize("map.overlay", l)}
              .pressed=${this._overlay}
              @click=${() => (this._overlay = !this._overlay)}
            ></rs-icon-button>
            <rs-icon-button
              icon=${this._theme() === "dark" ? "mdi:weather-night" : "mdi:white-balance-sunny"}
              .label=${localize("map.plan_theme", l)}
              .pressed=${this._theme() === "dark"}
              @click=${() => this._togglePlanTheme()}
            ></rs-icon-button>
            <span class="grow"></span>
            <rs-segmented
              .label=${localize("map.mode.label", l)}
              .options=${[
                { value: "0.5m", label: localize("map.mode.metric", l) },
                { value: "1ft", label: localize("map.mode.imperial", l) },
              ]}
              .value=${this._map.tile}
              @value-changed=${(e: CustomEvent<{ value: string }>) =>
                void this._onModeChanged(e.detail.value)}
            ></rs-segmented>
          </div>
          ${this._renderPlan(l)}
          <div class="hint-bar">
            <span>
              ${
                this._linkFrom && this._tool === "link"
                  ? localize("map.link.first_anchor", l, {
                      floor:
                        this._map.floors.find((f) => f.id === this._linkFrom!.floor_id)?.name ?? "",
                      area: this._areaName(this._linkFrom.area_id),
                    })
                  : localize(hintKey, l)
              }
              ${
                this._tool === "paint" && target
                  ? ` ${localize("map.area.paint_target", l)}: ${target.name}`
                  : ""
              }
            </span>
            <span>
              ${this._hover ? `${this._hover.x}, ${this._hover.y}` : ""}${
                this._dirty ? ` · ${localize("map.unsaved", l)}` : ""
              }
            </span>
          </div>
          <div class="toolbar" style="margin-top: var(--rs-space-3)">
            ${
              this._dirty
                ? html`<ha-button appearance="plain" @click=${() => void this._load()}>
                    ${localize("map.reload", l)}
                  </ha-button>`
                : nothing
            }
            <span class="grow"></span>
            <ha-button
              variant="brand"
              ?disabled=${this._busy || !this._dirty}
              @click=${() => void this._saveMap(this._map!)}
            >
              ${localize("map.save", l)}
            </ha-button>
          </div>
        </div>

        <div>
          ${this._renderFloorCard(l)} ${this._renderAreasCard(l)} ${this._renderSelectedArea(l)}
          ${this._renderSelectedEdge(l)} ${this._renderSelectedPlacement(l)}
          ${this._renderLinksCard(l)} ${this._renderPlacementForm(l)}
          ${this._selResolved() ? nothing : html`<div class="card"><p class="note">${localize("map.selected.none", l)}</p></div>`}
          ${this._renderStatsAndOrphans(l)}
        </div>
      </div>

      <rs-edit-dialog
        .open=${this._preview !== null}
        .heading=${localize("map.mode.preview_title", l)}
        @rs-dialog-closed=${() => {
          this._preview = null;
          this._previewTile = null;
        }}
      >
        <p>${localize("map.mode.preview_body", l)}</p>
        ${
          (this._preview?.height_changes ?? []).length
            ? html`<div class="stack">
                ${(this._preview!.height_changes ?? []).slice(0, 8).map(
                  (c) =>
                    html`<p class="note">
                      ${localize("map.mode.height_change", l, {
                        name: this._areaName(c.area_id),
                        old: formatNumber(c.old_height_m, 2, 2),
                        new: formatNumber(c.new_height_m, 2, 2),
                      })}
                    </p>`,
                )}
                ${
                  (this._preview!.height_changes ?? []).length > 8
                    ? html`<p class="note">
                        ${localize("map.mode.more_changes", l, {
                          count: (this._preview!.height_changes ?? []).length - 8,
                        })}
                      </p>`
                    : nothing
                }
              </div>`
            : nothing
        }
        <div class="actions" style="justify-content:flex-end">
          <ha-button
            appearance="plain"
            @click=${() => {
              this._preview = null;
              this._previewTile = null;
            }}
          >
            ${localize("detail.cancel", l)}
          </ha-button>
          <ha-button variant="brand" @click=${() => void this._confirmModeSwitch()}>
            ${localize("map.mode.confirm", l)}
          </ha-button>
        </div>
      </rs-edit-dialog>

      <rs-confirm-dialog
        .open=${this._confirm !== null}
        .heading=${this._confirm?.heading ?? ""}
        .message=${this._confirm?.message ?? ""}
        .confirmLabel=${this._confirm?.label ?? ""}
        @confirm=${this._askConfirm}
        @cancel=${() => {
          this._confirm = null;
          this._confirmAction = null;
        }}
      ></rs-confirm-dialog>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "rs-house-map": RsHouseMap;
  }
}
