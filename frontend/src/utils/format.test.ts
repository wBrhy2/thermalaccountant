import { describe, expect, test } from "vitest";
import { formatAgo, formatNumber, formatPercent } from "./format";

describe("formatAgo", () => {
  const now = 1_762_000_000;

  test("counts at least one minute", () => {
    expect(formatAgo(now - 5, now)).toBe("1 minute ago");
    expect(formatAgo(now + 30, now)).toBe("1 minute ago");
  });

  test("switches to hours and then days", () => {
    expect(formatAgo(now - 59 * 60, now)).toBe("59 minutes ago");
    expect(formatAgo(now - 3 * 3600, now)).toBe("3 hours ago");
    expect(formatAgo(now - 47 * 3600, now)).toBe("47 hours ago");
    expect(formatAgo(now - 3 * 86400, now)).toBe("3 days ago");
  });
});

describe("pinned locale", () => {
  test("numbers use English grouping and a decimal point", () => {
    expect(formatNumber(1234.56, 1)).toBe("1,234.6");
    expect(formatPercent(48)).toBe("48%");
  });
});
