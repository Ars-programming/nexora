import { describe, expect, it } from "vitest";
import { findBrokenReferences, taskStatuses } from "@/lib/schemas";
import { toDateString } from "@/lib/utils/dates";
import { createSeed, CURRENT_USER } from ".";

// Includes a month end, a leap day, and both sides of midnight UTC.
const dates = [
  "2026-12-11T12:00:00Z",
  "2027-01-01T00:05:00Z",
  "2028-02-29T09:00:00Z",
  "2026-10-31T23:55:00Z",
];

describe.each(dates)("demo data generated at %s", (date) => {
  const now = new Date(date);
  const today = toDateString(now);
  const seed = createSeed(now);
  const tasks = Object.values(seed.tasks);
  const projects = Object.values(seed.projects);

  it("has 8 projects, 140 tasks, and 14 people", () => {
    expect(projects).toHaveLength(8);
    expect(tasks).toHaveLength(140);
    expect(Object.keys(seed.members)).toHaveLength(14);
    expect(Object.keys(seed.notifications)).toHaveLength(25);
    expect(Object.keys(seed.activity)).toHaveLength(80);
    expect(Object.keys(seed.comments).length).toBeGreaterThan(50);
  });

  it("is the same every time", () => expect(createSeed(now)).toEqual(seed));

  it("has no broken references", () => expect(findBrokenReferences(seed)).toEqual([]));

  it("gives every task a unique key and title", () => {
    expect(new Set(tasks.map((t) => `${t.projectId}-${t.number}`)).size).toBe(140);
    expect(new Set(tasks.map((t) => t.title)).size).toBe(140);
    expect(new Set(projects.map((p) => p.key)).size).toBe(8);
  });

  it("only involves people who are on the project", () => {
    for (const task of tasks) {
      const members = seed.projects[task.projectId]?.memberIds;
      expect(members).toContain(task.reporterId);
      if (task.assigneeId) expect(members).toContain(task.assigneeId);
    }
  });

  it("has no history in the future, and tells it in order", () => {
    const limit = now.toISOString();
    for (const task of tasks) {
      const project = seed.projects[task.projectId];
      expect(task.createdAt >= (project?.createdAt ?? "")).toBe(true);
      expect(task.updatedAt >= task.createdAt).toBe(true);
      expect(task.updatedAt <= limit).toBe(true);
      if (task.completedAt) expect(task.completedAt >= task.createdAt).toBe(true);
    }
    for (const record of [
      ...Object.values(seed.comments),
      ...Object.values(seed.notifications),
      ...Object.values(seed.activity),
    ]) {
      expect(record.createdAt <= limit).toBe(true);
    }
    for (const { createdAt, taskId } of Object.values(seed.comments)) {
      expect(createdAt >= (seed.tasks[taskId]?.createdAt ?? "")).toBe(true);
    }
  });

  it("only has work on projects that are under way", () => {
    for (const task of tasks) {
      const status = seed.projects[task.projectId]?.status;
      if (status === "completed") expect(task.status).toBe("done");
      if (status === "planning") expect(["todo", "backlog"]).toContain(task.status);
    }
  });

  it("uses every status, with a few tasks overdue", () => {
    for (const status of taskStatuses) {
      expect(tasks.some((task) => task.status === status)).toBe(true);
    }
    const overdue = tasks.filter((t) => t.status !== "done" && t.dueDate && t.dueDate < today);
    expect(overdue.length).toBeGreaterThan(2);
    expect(overdue.length).toBeLessThan(10);
  });

  it("sends every notification to the signed-in user, some unread", () => {
    const notifications = Object.values(seed.notifications);
    expect(seed.currentUserId).toBe(`member-${CURRENT_USER}`);
    expect(notifications.every((n) => n.recipientId === seed.currentUserId)).toBe(true);
    expect(notifications.filter((n) => n.readAt === null)).toHaveLength(8);
  });

  it("uses addresses that can never reach a real person", () => {
    for (const { email } of Object.values(seed.members)) {
      expect(email).toMatch(/^[a-z.]+@nexora\.example$/);
    }
  });
});
