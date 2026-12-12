import { describe, expect, it } from "vitest";
import { createSeed } from "@/data/seed";
import { databaseSchema } from "@/lib/schemas";
import { daysBetween, shiftDates } from "./shift-dates";

const seeded = createSeed(new Date("2026-12-01T09:00:00Z"));

describe("shiftDates", () => {
  it("counts whole days, across months", () => {
    expect(daysBetween("2026-11-30", "2026-12-02")).toBe(2);
    expect(daysBetween("2026-12-02", "2026-12-02")).toBe(0);
  });

  it("moves days and moments by the same number of days, and nothing else", () => {
    const moved = shiftDates(seeded, 3);
    const [id, task] = Object.entries(seeded.tasks).find(([, { dueDate }]) => dueDate)!;
    const { title, status, priority, assigneeId } = task;
    expect(moved.tasks[id]).toMatchObject({ title, status, priority, assigneeId });
    expect(daysBetween(task.dueDate!, moved.tasks[id]!.dueDate!)).toBe(3);
    expect(Date.parse(moved.tasks[id]!.createdAt) - Date.parse(task.createdAt)).toBe(
      3 * 86_400_000,
    );
  });

  it("keeps the data valid, and changes nothing for zero days", () => {
    expect(databaseSchema.safeParse(shiftDates(seeded, 40)).success).toBe(true);
    expect(shiftDates(seeded, 0)).toBe(seeded);
  });

  it("goes back exactly where it came from", () => {
    expect(shiftDates(shiftDates(seeded, 9), -9)).toEqual(seeded);
  });
});
