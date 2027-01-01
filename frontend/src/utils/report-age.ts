import type { HassEntity } from "../types";

/**
 * Seconds since a `last_seen` attribute: the device's own measurement clock.
 * Zigbee2MQTT writes it when enabled, and it survives what the bus stamps do
 * not: a retained replay advances `last_reported` without anything measured.
 * Formats: epoch seconds or milliseconds, or ISO-8601. A naive string is read
 * in the system zone; a stamp in the future (a zone mismatch) clamps to fresh
 * rather than inventing staleness.
 */
export function lastSeenAgeSeconds(value: unknown, nowMs = Date.now()): number | null {
  if (value == null || typeof value === "boolean") return null;
  let tsMs: number | null = null;
  if (typeof value === "number" && Number.isFinite(value)) {
    tsMs = (value > 1e11 ? value / 1000 : value) * 1000;
  } else if (typeof value === "string" && value.trim()) {
    const parsed = Date.parse(value);
    if (Number.isFinite(parsed)) tsMs = parsed;
  }
  if (tsMs == null) return null;
  return Math.max(0, (nowMs - tsMs) / 1000);
}

/**
 * Seconds since an entity last reported, or null when nothing says.
 * Prefers `last_seen`, falls back to `last_reported` then `last_updated` -
 * the same order the coordinator's staleness check uses.
 */
export function entityReportAgeSeconds(state?: HassEntity, nowMs = Date.now()): number | null {
  if (!state) return null;
  const seen = lastSeenAgeSeconds(state.attributes?.last_seen, nowMs);
  if (seen != null) return seen;
  const stamp = state.last_reported ?? state.last_updated;
  if (!stamp) return null;
  const parsed = Date.parse(stamp);
  return Number.isFinite(parsed) ? Math.max(0, (nowMs - parsed) / 1000) : null;
}
