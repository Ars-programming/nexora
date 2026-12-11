import { describe, expect, it } from "vitest";
import { formatAgo, formatDay, formatDue, plural } from "./format";

describe("format", () => {
  it("shows the year only when it isn't this one", () => {
    expect(formatDay("2026-12-11", "2026-01-01")).toBe("Dec 11");
    expect(formatDay("2027-01-02", "2026-12-31")).toBe("Jan 2, 2027");
  });

  it.each([
    ["2026-12-31", "Today"],
    ["2027-01-01", "Tomorrow"],
    ["2026-12-30", "Yesterday"],
    ["2026-12-29", "Dec 29"],
  ])("formats %s as %s", (day, label) => {
    expect(formatDue(day, "2026-12-31")).toBe(label);
  });

  it.each([
    [-5, "Just now"],
    [30, "Just now"],
    [60, "1m ago"],
    [3599, "59m ago"],
    [3600, "1h ago"],
    [86_400, "1d ago"],
    [6 * 86_400, "6d ago"],
    [7 * 86_400, "Jun 8"],
  ])("formats %d seconds ago as %s", (seconds, label) => {
    const now = new Date(2026, 5, 15, 12).getTime();
    expect(formatAgo(new Date(now - seconds * 1000).toISOString(), now)).toBe(label);
  });

  it("writes plurals", () => {
    expect([0, 1, 2].map((count) => plural(count, "task"))).toEqual([
      "0 tasks",
      "1 task",
      "2 tasks",
    ]);
    expect(plural(2, "person", "people")).toBe("2 people");
  });
});
