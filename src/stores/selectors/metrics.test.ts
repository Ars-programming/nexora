import { describe, expect, it } from "vitest";
import { createSeed } from "@/data/seed";
import { dueWithin, statusCounts, weeklyTasks, workloads } from "./metrics";

const now = new Date(2026, 2, 18, 12); // a Wednesday
const today = "2026-03-18";
const { tasks: taskRecords, members } = createSeed(now);
const tasks = Object.values(taskRecords);
const [sample] = tasks;
if (!sample) throw new Error("The seed has no tasks");

const local = (day: number, hour = 12) => new Date(2026, 2, day, hour).toISOString();
const open = { ...sample, status: "todo" as const, completedAt: null, dueDate: null };

describe("weeklyTasks", () => {
  it("starts weeks on Monday, with this week last", () => {
    const weeks = weeklyTasks([], now, 3);
    expect(weeks.map(({ start }) => start)).toEqual(["2026-03-02", "2026-03-09", "2026-03-16"]);
  });

  it("puts each side of midnight on Sunday in its own week", () => {
    const weeks = weeklyTasks(
      [
        { ...open, createdAt: local(15, 23), completedAt: local(16, 0) },
        { ...open, createdAt: local(16, 0) },
      ],
      now,
      2,
    );
    expect(weeks).toEqual([
      { start: "2026-03-09", created: 1, completed: 0 },
      { start: "2026-03-16", created: 1, completed: 1 },
    ]);
  });
});

describe("statusCounts", () => {
  it("counts every task once", () => {
    const total = statusCounts(tasks).reduce((sum, { count }) => sum + count, 0);
    expect(total).toBe(tasks.length);
  });

  it("includes statuses nothing has", () => {
    expect(statusCounts([])).toHaveLength(5);
  });
});

describe("workloads", () => {
  const people = Object.values(members);
  const [first, second] = people;
  if (!first || !second) throw new Error("The seed has no people");

  it("counts open and overdue tasks, busiest first", () => {
    const result = workloads(
      [
        { ...open, assigneeId: second.id, dueDate: "2026-03-17" },
        { ...open, assigneeId: second.id, dueDate: today },
        { ...open, assigneeId: second.id, status: "done", completedAt: local(1) },
        { ...open, assigneeId: null },
      ],
      [first, second],
      today,
    );
    expect(result).toEqual([
      { member: second, open: 2, overdue: 1 },
      { member: first, open: 0, overdue: 0 },
    ]);
  });
});

describe("dueWithin", () => {
  it("includes overdue tasks and the last day, soonest first", () => {
    const due = (dueDate: string | null) => ({ ...open, dueDate });
    const result = dueWithin(
      [due("2026-03-26"), due("2026-03-25"), due(null), due("2026-01-01")],
      today,
      7,
    );
    expect(result.map(({ dueDate }) => dueDate)).toEqual(["2026-01-01", "2026-03-25"]);
  });

  it("leaves out finished tasks", () => {
    expect(dueWithin([{ ...open, dueDate: today, status: "done" }], today, 7)).toEqual([]);
  });
});
