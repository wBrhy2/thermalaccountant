import type {
  HassArea,
  HouseMap,
  HouseMapArea,
  HouseMapEdge,
  HouseMapFloor,
  HouseMapLink,
  MapEdgeKind,
} from "../types";
import { formatNumber } from "./format";

/**
 * Pure helpers for the house map editor: grid geometry, immutable map edits and
 * the parts of the backend model (control/house_map.py) the editor mirrors
 * locally - effective edge dimensions and nominal conductance from flow area.
 * Everything here is data-in/data-out so the editor stays a thin view.
 */

export const TILE_M: Record<HouseMap["tile"], number> = {
  "1ft": 0.3048,
  "0.5m": 0.5,
};

export const TILE_MODE: Record<HouseMap["tile"], "imperial" | "metric"> = {
  "1ft": "imperial",
  "0.5m": "metric",
};

/** Mirrors MAP_OPENING_G_WK_PER_M2 / MAP_DOOR_G_WK_PER_M2 in house_map.py. */
export const MAP_G_PER_M2: Record<string, number> = { opening: 35, door: 45 };

export function conductanceWk(kind: string, flowAreaM2: number): number {
  const coeff = MAP_G_PER_M2[kind];
  return coeff === undefined ? 0 : coeff * flowAreaM2;
}

/** Mirrors INT_DT_REF_K (const.py) and INTERIOR_CLOSED_FACTOR_DEFAULT. */
export const INT_DT_REF_K = 5;
export const DOOR_CLOSED_FACTOR = 0.12;

/**
 * Heat flow in watts from the first temperature to the second, with the zone
 * graph's power law (flow grows with sqrt of the gap, normalized at 5 K).
 * Positive means heat moves from `fromTemp` toward `toTemp`.
 */
export function heatFlowW(gWk: number, fromTemp: number, toTemp: number): number {
  const delta = fromTemp - toTemp;
  return gWk * delta * Math.sqrt(Math.abs(delta) / INT_DT_REF_K);
}

/** "850 W" below a kilowatt, "1.2 kW" above. */
export function formatWatts(watts: number): string {
  const a = Math.abs(watts);
  if (a >= 1000) return `${formatNumber(a / 1000, 1, 1)} kW`;
  return `${formatNumber(a, 0, a < 10 ? 1 : 0)} W`;
}

/** Mirrors effective_link_dimensions: defaults by kind against both floors. */
export function effectiveLinkFlowArea(
  link: Pick<HouseMapLink, "kind" | "width_m" | "height_m" | "depth_m">,
  tileM: number,
  fromHeightM: number,
  toHeightM: number,
): {
  width_m: number;
  height_m: number;
  depth_m: number;
  flow_area_m2: number;
  plan_area_m2: number;
} {
  const width = link.width_m ?? tileM;
  const depth = link.depth_m ?? tileM;
  const height =
    link.kind === "opening"
      ? (link.height_m ?? Math.min(fromHeightM, toHeightM))
      : (link.height_m ?? Math.min(2.03, fromHeightM, toHeightM));
  return {
    width_m: width,
    height_m: height,
    depth_m: depth,
    flow_area_m2: width * height,
    plan_area_m2: width * depth,
  };
}

/** Mirrors ceil_metric_height in house_map.py (0.5 m steps, float-noise safe). */
export function ceilMetricHeight(heightM: number, step = 0.5): number {
  return Math.max(1, Math.ceil((heightM - 1e-9) / step)) * step;
}

/** Mirrors effective_edge_dimensions: defaults by kind against the lower area. */
export function effectiveFlowArea(
  edge: Pick<HouseMapEdge, "kind" | "width_m" | "height_m">,
  tileM: number,
  areaHeightM: number,
): { width_m: number; height_m: number; flow_area_m2: number } {
  const width = edge.width_m ?? tileM;
  const height =
    edge.kind === "opening"
      ? (edge.height_m ?? areaHeightM)
      : edge.kind === "door"
        ? (edge.height_m ?? Math.min(2.03, areaHeightM))
        : (edge.height_m ?? Math.min(1.2, areaHeightM));
  return { width_m: width, height_m: height, flow_area_m2: width * height };
}

export function cloneMap(map: HouseMap): HouseMap {
  return JSON.parse(JSON.stringify(map)) as HouseMap;
}

export function newHouseId(prefix: string, taken: Set<string>): string {
  let id = "";
  do {
    id = `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
  } while (taken.has(id));
  return id;
}

export const cellKey = (x: number, y: number): string => `${x},${y}`;

export interface EdgeCoords {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export function canonicalEdge(c: EdgeCoords): EdgeCoords {
  if (c.x1 > c.x2 || (c.x1 === c.x2 && c.y1 > c.y2)) {
    return { x1: c.x2, y1: c.y2, x2: c.x1, y2: c.y1 };
  }
  return c;
}

export function edgeGeoKey(c: EdgeCoords): string {
  const k = canonicalEdge(c);
  return `${k.x1},${k.y1},${k.x2},${k.y2}`;
}

/** The two cells beside a unit border segment; may be negative (outside). */
export function edgeSideCells(c: EdgeCoords): [[number, number], [number, number]] {
  const k = canonicalEdge(c);
  return k.y1 === k.y2
    ? [
        [k.x1, k.y1 - 1],
        [k.x1, k.y1],
      ]
    : [
        [k.x1 - 1, k.y1],
        [k.x1, k.y1],
      ];
}

export function cellAreaMap(floor: HouseMapFloor): Map<string, string> {
  const map = new Map<string, string>();
  for (const area of floor.areas) {
    for (const [x, y] of area.cells) map.set(cellKey(x, y), area.area_id);
  }
  return map;
}

export function areaAt(floor: HouseMapFloor, x: number, y: number): HouseMapArea | undefined {
  return floor.areas.find((a) => a.cells.some(([cx, cy]) => cx === x && cy === y));
}

/** Areas on either side of an edge: [a, b] with null for open ground. */
export function edgeAreas(
  floor: HouseMapFloor,
  edge: EdgeCoords,
): [HouseMapArea | null, HouseMapArea | null] {
  const cells = cellAreaMap(floor);
  const [[ax, ay], [bx, by]] = edgeSideCells(edge);
  const byId = (id: string | undefined) => floor.areas.find((a) => a.area_id === id) ?? null;
  return [byId(cells.get(cellKey(ax, ay))), byId(cells.get(cellKey(bx, by)))];
}

/** A drawable border touches an area and never lies inside a single area. */
export function isValidEdge(floor: HouseMapFloor, c: EdgeCoords): boolean {
  const length = Math.abs(c.x1 - c.x2) + Math.abs(c.y1 - c.y2);
  if (length !== 1) return false;
  const [a, b] = edgeAreas(floor, c);
  if (a === null && b === null) return false;
  if (a !== null && b !== null && a.area_id === b.area_id) return false;
  return true;
}

/** The borders of one cell, canonicalized. */
export function cellBorders(x: number, y: number): EdgeCoords[] {
  return [
    canonicalEdge({ x1: x, y1: y, x2: x + 1, y2: y }),
    canonicalEdge({ x1: x + 1, y1: y, x2: x + 1, y2: y + 1 }),
    canonicalEdge({ x1: x, y1: y + 1, x2: x + 1, y2: y + 1 }),
    canonicalEdge({ x1: x, y1: y, x2: x, y2: y + 1 }),
  ];
}

/** Grid border nearest to a pointer position in cell coordinates. */
export function nearestBorder(gx: number, gy: number): EdgeCoords {
  const cx = Math.floor(gx);
  const cy = Math.floor(gy);
  const d = { left: gx - cx, right: cx + 1 - gx, top: gy - cy, bottom: cy + 1 - gy };
  if (d.top <= d.bottom && d.top <= d.left && d.top <= d.right)
    return { x1: cx, y1: cy, x2: cx + 1, y2: cy };
  if (d.bottom <= d.left && d.bottom <= d.right)
    return { x1: cx, y1: cy + 1, x2: cx + 1, y2: cy + 1 };
  if (d.left <= d.right) return { x1: cx, y1: cy, x2: cx, y2: cy + 1 };
  return { x1: cx + 1, y1: cy, x2: cx + 1, y2: cy + 1 };
}

/**
 * Home Assistant areas that may be added to a map floor. Once the map floor
 * is bound to an HA floor, only areas on that HA floor qualify; an unbound
 * floor still shows every area. Areas already placed anywhere on the map are
 * excluded so one HA area cannot be drawn on two floors.
 */
export function availableHaAreas(
  areas: Record<string, HassArea> | undefined,
  haFloorId: string | undefined,
  taken: Set<string>,
): HassArea[] {
  return Object.values(areas ?? {})
    .filter((a) => !taken.has(a.area_id) && (!haFloorId || a.floor_id === haFloorId))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function floorBounds(floor: HouseMapFloor | undefined): {
  x: number;
  y: number;
  w: number;
  h: number;
} {
  let maxX = -1;
  let maxY = -1;
  let minX = Infinity;
  let minY = Infinity;
  for (const area of floor?.areas ?? []) {
    for (const [x, y] of area.cells) {
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    }
  }
  if (maxX < 0) return { x: -1, y: -1, w: 12, h: 9 };
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

/**
 * Drops whatever an erase orphaned: empty areas, placements off their cells,
 * links whose anchor cell vanished, and edges that no longer touch an area or
 * now lie inside one. Runs after every cell edit so the working copy always
 * stays saveable (except a brand-new area that was never painted).
 */
export function cleanupFloor(map: HouseMap, floorId: string): HouseMap {
  const floor = map.floors.find((f) => f.id === floorId);
  if (!floor) return map;
  floor.areas = floor.areas.filter((a) => a.cells.length > 0);
  const cells = cellAreaMap(floor);
  floor.placements = floor.placements.filter((p) => cells.get(cellKey(p.x, p.y)) === p.area_id);
  floor.edges = floor.edges.filter((e) => isValidEdge(floor, e));
  map.links = map.links.filter((l) => {
    const ok = (end: { floor_id: string; x: number; y: number; area_id: string }) => {
      const f = map.floors.find((x) => x.id === end.floor_id);
      return f !== undefined && cellAreaMap(f).get(cellKey(end.x, end.y)) === end.area_id;
    };
    return ok(l.from) && ok(l.to);
  });
  return map;
}

/** Paint one cell into an area; a cell owned by another area stays put. */
export function paintCell(
  mapIn: HouseMap,
  floorId: string,
  areaId: string,
  x: number,
  y: number,
): HouseMap {
  if (x < 0 || y < 0) return mapIn;
  const map = cloneMap(mapIn);
  const floor = map.floors.find((f) => f.id === floorId);
  const area = floor?.areas.find((a) => a.area_id === areaId);
  if (!floor || !area) return mapIn;
  if (cellAreaMap(floor).has(cellKey(x, y))) return mapIn;
  area.cells = [...area.cells, [x, y] as [number, number]].sort(
    (a, b) => a[0] - b[0] || a[1] - b[1],
  );
  return map;
}

/** Erase one cell, then clean up what depended on it. */
export function eraseCell(mapIn: HouseMap, floorId: string, x: number, y: number): HouseMap {
  const map = cloneMap(mapIn);
  const floor = map.floors.find((f) => f.id === floorId);
  if (!floor) return mapIn;
  for (const area of floor.areas) {
    area.cells = area.cells.filter(([cx, cy]) => !(cx === x && cy === y));
  }
  return cleanupFloor(map, floorId);
}

/** Add an edge of the given kind if its geometry is drawable and still free. */
export function addEdge(
  mapIn: HouseMap,
  floorId: string,
  coords: EdgeCoords,
  kind: MapEdgeKind,
): { map: HouseMap; edgeId: string | null } {
  const map = cloneMap(mapIn);
  const floor = map.floors.find((f) => f.id === floorId);
  if (!floor || !isValidEdge(floor, coords)) return { map: mapIn, edgeId: null };
  const key = edgeGeoKey(coords);
  if (floor.edges.some((e) => edgeGeoKey(e) === key)) return { map: mapIn, edgeId: null };
  const taken = new Set(map.floors.flatMap((f) => f.edges.map((e) => e.id)));
  const id = newHouseId("e", taken);
  const k = canonicalEdge(coords);
  floor.edges.push({ id, ...k, kind });
  return { map, edgeId: id };
}

/** Interior neighbours plus per-area totals for the stats card, computed locally. */
export function localAreaStats(
  floor: HouseMapFloor,
  area: HouseMapArea,
  tileM: number,
): { floor_area_m2: number; volume_m3: number; perimeter_m: number; exterior_perimeter_m: number } {
  const cells = cellAreaMap(floor);
  let perimeter = 0;
  let exterior = 0;
  for (const [x, y] of area.cells) {
    for (const border of cellBorders(x, y)) {
      const [[ax, ay], [bx, by]] = edgeSideCells(border);
      const other =
        cells.get(cellKey(ax, ay)) === area.area_id
          ? cells.get(cellKey(bx, by))
          : cells.get(cellKey(ax, ay));
      perimeter += tileM;
      if (other === undefined) exterior += tileM;
    }
  }
  const floorArea = area.cells.length * tileM * tileM;
  return {
    floor_area_m2: floorArea,
    volume_m3: floorArea * area.height_m,
    perimeter_m: perimeter,
    exterior_perimeter_m: exterior,
  };
}
