import { describe, expect, it } from "vitest";
import { formatPeriod, parseDay, reschedule, shift, visibleDays } from "./dates";

describe("visibleDays", () => {
  it("makes a month up to whole weeks, from Monday", () => {
    const days = visibleDays("2026-12-11", "month");
    expect(days[0]).toBe("2026-11-30");
    expect(days.at(-1)).toBe("2027-01-03");
    expect(days).toHaveLength(35);
  });

  it("needs only four weeks for a February that starts on a Monday", () => {
    expect(visibleDays("2027-02-10", "month")).toHaveLength(28);
  });

  it("includes February 29 in a leap year", () => {
    expect(visibleDays("2028-02-01", "month")).toContain("2028-02-29");
  });

  it("shows seven days for a week, even at the end of a year", () => {
    expect(visibleDays("2027-01-01", "week")).toEqual([
      "2026-12-28",
      "2026-12-29",
      "2026-12-30",
      "2026-12-31",
      "2027-01-01",
      "2027-01-02",
      "2027-01-03",
    ]);
  });

  it("has every day once when the clocks change", () => {
    for (const day of ["2026-03-29", "2026-10-25", "2026-03-08", "2026-11-01"]) {
      const days = visibleDays(day, "month");
      expect(new Set(days).size).toBe(days.length);
      expect(days.length % 7).toBe(0);
    }
  });
});

describe("shift", () => {
  it.each([
    ["2026-12-11", "month", 1, "2027-01-11"],
    ["2026-01-31", "month", 1, "2026-02-28"],
    ["2026-12-11", "week", -1, "2026-12-04"],
    ["2026-03-23", "week", 1, "2026-03-30"],
  ] as const)("%s, by a %s, %i", (day, view, by, expected) => {
    expect(shift(day, view, by)).toBe(expected);
  });
});

describe("parseDay", () => {
  it.each(["", "soon", "2026-13-01", "2026-02-30", "2026-1-1", "20260101"])(
    "ignores %j",
    (text) => {
      expect(parseDay(text, "2026-12-11")).toBe("2026-12-11");
    },
  );

  it("keeps a real date", () => {
    expect(parseDay("2026-02-28", "2026-12-11")).toBe("2026-02-28");
  });
});

describe("formatPeriod", () => {
  it("names months and weeks", () => {
    expect(formatPeriod("2026-12-11", "month")).toBe("December 2026");
    expect(formatPeriod("2026-12-11", "week")).toBe("Dec 7 – Dec 13, 2026");
    expect(formatPeriod("2027-01-01", "week")).toBe("Dec 28, 2026 – Jan 3, 2027");
  });
});

describe("reschedule", () => {
  it("keeps a task as long as it was", () => {
    const task = { startDate: "2026-12-28", dueDate: "2026-12-30" };
    expect(reschedule(task, "2027-01-02")).toEqual({
      startDate: "2026-12-31",
      dueDate: "2027-01-02",
    });
  });

  it("leaves a missing start date missing", () => {
    const task = { startDate: null, dueDate: "2026-12-30" };
    expect(reschedule(task, "2026-12-01")).toEqual({ startDate: null, dueDate: "2026-12-01" });
  });

  it("never starts a task after it is due", () => {
    const task = { startDate: "2026-12-30", dueDate: null };
    expect(reschedule(task, "2026-12-01")).toEqual({
      startDate: "2026-12-01",
      dueDate: "2026-12-01",
    });
  });
});
