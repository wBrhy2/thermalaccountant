/**
 * Colours for the house map drawing surface.
 *
 * The plan is a self-contained canvas, like a CAD drawing, so these values do
 * not follow Home Assistant theme variables. The user can switch between the
 * dark and light presets; contrast is checked in plan-palette.test.ts instead
 * of being tuned per theme.
 */
export type PlanTheme = "dark" | "light";

export interface PlanPalette {
  canvas: string;
  gridMinor: string;
  gridMajor: string;
  inkDark: string;
  inkLight: string;
  accent: string;
  error: string;
  edgeOpening: string;
  edgeExternal: string;
  edgeWindow: string;
  edgeDoor: string;
  heat: string;
  cool: string;
  placement: string;
  link: string;
  temperatureCold: readonly [number, number, number];
  temperatureMiddle: readonly [number, number, number];
  temperatureWarm: readonly [number, number, number];
}

export const PLAN_PALETTES: Record<PlanTheme, PlanPalette> = {
  dark: {
    canvas: "#0f172a",
    gridMinor: "#42566e",
    gridMajor: "#7b93ad",
    inkDark: "#0b1118",
    inkLight: "#f8fafc",
    accent: "#38bdf8",
    error: "#ff5c75",
    edgeOpening: "#64b5f6",
    edgeExternal: "#c084fc",
    edgeWindow: "#4dd0e1",
    edgeDoor: "#ffb454",
    heat: "#ff9a5c",
    cool: "#5cc8ff",
    placement: "#64b5f6",
    link: "#ff9a5c",
    temperatureCold: [63, 127, 191],
    temperatureMiddle: [232, 228, 218],
    temperatureWarm: [217, 95, 67],
  },
  light: {
    canvas: "#f8fafc",
    gridMinor: "#94a3b8",
    gridMajor: "#475569",
    inkDark: "#0b1118",
    inkLight: "#f8fafc",
    accent: "#0369a1",
    error: "#dc2626",
    edgeOpening: "#2563eb",
    edgeExternal: "#7c3aed",
    edgeWindow: "#0e7490",
    edgeDoor: "#b45309",
    heat: "#c2410c",
    cool: "#0369a1",
    placement: "#2563eb",
    link: "#c2410c",
    temperatureCold: [37, 99, 235],
    temperatureMiddle: [180, 83, 9],
    temperatureWarm: [220, 38, 38],
  },
};

/** Default fill palette for newly added rooms, tuned per canvas preset. */
export const PLAN_AREA_COLORS: Record<PlanTheme, string[]> = {
  dark: ["#4c8dff", "#ff8a4c", "#4cd0ff", "#b44cff", "#ff4c6d", "#3fce97", "#ffd24c", "#4cffb0"],
  light: ["#2563eb", "#ea580c", "#0891b2", "#7c3aed", "#dc2626", "#059669", "#b45309", "#0d9488"],
};

export type Rgb = [number, number, number];

export function parseColor(value: string): Rgb | null {
  const text = value.trim();
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text);
  if (hex) {
    const h = hex[1];
    if (h.length === 3)
      return [parseInt(h[0] + h[0], 16), parseInt(h[1] + h[1], 16), parseInt(h[2] + h[2], 16)];
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  const rgb = /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/i.exec(text);
  if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];
  return null;
}

export function relativeLuminance(rgb: Rgb): number {
  const [r, g, b] = rgb.map((channel) => {
    const c = channel / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string): number {
  const ca = parseColor(a);
  const cb = parseColor(b);
  if (!ca || !cb) return 1;
  const la = relativeLuminance(ca);
  const lb = relativeLuminance(cb);
  const [light, dark] = la > lb ? [la, lb] : [lb, la];
  return (light + 0.05) / (dark + 0.05);
}

/**
 * Text colour and outline halo for a room label over a given fill. The ink is
 * whichever of the two fixed inks contrasts more with the fill; the halo is
 * the opposite so the label survives even when the fill is mid-tone.
 */
export function readableInk(fill: string): { ink: string; halo: string } {
  const { inkDark, inkLight } = PLAN_PALETTES.dark;
  const darkContrast = contrastRatio(fill, inkDark);
  const lightContrast = contrastRatio(fill, inkLight);
  return lightContrast >= darkContrast
    ? { ink: inkLight, halo: inkDark }
    : { ink: inkDark, halo: inkLight };
}
