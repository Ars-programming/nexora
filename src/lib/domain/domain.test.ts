import { describe, expect, it } from "vitest";
import { createSeed } from "@/data/seed";
import type { Task, TaskId } from "@/lib/schemas";
import { projectId, taskId } from "@/test/workspace";
import { definedOnly } from "./defined-only";
import { getColumn, getTaskKey, isOverdue, moveTask, patchTask } from "./task";

const seed = createSeed(new Date("2026-12-11T12:00:00Z"));
const now = "2026-12-11T12:00:00.000Z";
const base = seed.tasks[taskId("CHK-17")] as Task;

const make = (id: string, position: number, change: Partial<Task> = {}): Task => ({
  ...base,
  id: id as TaskId,
  position,
  ...change,
});
const order = (tasks: Task[], status: Task["status"] = "todo") =>
  getColumn(tasks, base.projectId, status).map(({ id }) => id);

/** The tasks after a move. */
function after(tasks: Task[], id: string, status: Task["status"], beforeId: string | null) {
  const task = tasks.find((item) => item.id === id) as Task;
  const moved = moveTask(task, { status, beforeId: beforeId as TaskId | null }, { tasks, now });
  return {
    moved,
    tasks: tasks.map((item) => moved.find(({ id }) => id === item.id) ?? item),
  };
}

describe("moveTask", () => {
  const tasks = [make("a", 1024), make("b", 2048), make("c", 3072)];

  it.each([
    ["c", "a", ["c", "a", "b"]],
    ["a", "c", ["b", "a", "c"]],
    ["a", null, ["b", "c", "a"]],
    ["b", "b", ["a", "b", "c"]],
    ["a", "missing", ["b", "c", "a"]],
  ])("drops %s before %s", (id, beforeId, expected) => {
    expect(order(after(tasks, id, "todo", beforeId).tasks)).toEqual(expected);
  });

  it("changes only the task that moved", () => {
    const { moved } = after(tasks, "c", "todo", "b");
    expect(moved.map(({ id }) => id)).toEqual(["c"]);
    expect(moved[0]?.version).toBe(base.version + 1);
  });

  it("moves into an empty column", () => {
    const result = after(tasks, "b", "in-review", null);
    expect(order(result.tasks)).toEqual(["a", "c"]);
    expect(order(result.tasks, "in-review")).toEqual(["b"]);
  });

  it("stays correct through hundreds of moves into the same gap", () => {
    let current = tasks;
    for (let i = 0; i < 300; i += 1) {
      const [, second, third] = order(current);
      current = after(current, third as string, "todo", second as string).tasks;
      expect(order(current)[1]).toBe(third);
    }
    expect(new Set(current.map(({ position }) => position)).size).toBe(3);
  });

  it("sets and clears the completion time", () => {
    const done = after(tasks, "a", "done", null).tasks;
    expect(done[0]?.completedAt).toBe(now);
    expect(after(done, "a", "todo", null).tasks[0]?.completedAt).toBeNull();
  });
});

describe("patchTask", () => {
  it("ignores undefined, so an edit can't erase a field by accident", () => {
    const next = patchTask(base, { title: undefined, priority: "low" }, { tasks: [base], now });
    expect(next.title).toBe(base.title);
    expect(next.priority).toBe("low");
  });

  it("can clear a field with null", () => {
    expect(patchTask(base, { dueDate: null }, { tasks: [base], now }).dueDate).toBeNull();
  });

  it("keeps the first completion time when a finished task is edited", () => {
    const done = { ...base, status: "done" as const, completedAt: "2026-12-01T00:00:00.000Z" };
    expect(patchTask(done, { title: "x" }, { tasks: [done], now }).completedAt).toBe(
      done.completedAt,
    );
  });

  it("sends a task to the end when its status changes", () => {
    const tasks = [make("a", 1), make("b", 5000, { status: "done", completedAt: now })];
    const next = patchTask(tasks[0] as Task, { status: "done" }, { tasks, now });
    expect(next.position).toBeGreaterThan(5000);
  });
});

describe("helpers", () => {
  it("reads a task's key", () => {
    const project = seed.projects[projectId("CHK")];
    expect(project && getTaskKey(base, project)).toBe("CHK-17");
  });

  it("is overdue after its due date, until it is done", () => {
    const task = make("a", 1, { dueDate: "2026-12-10" });
    expect(isOverdue(task, "2026-12-10")).toBe(false);
    expect(isOverdue(task, "2026-12-11")).toBe(true);
    expect(isOverdue({ ...task, status: "done" }, "2026-12-11")).toBe(false);
    expect(isOverdue({ ...task, dueDate: null }, "2026-12-11")).toBe(false);
  });

  it("drops only undefined", () => {
    expect(definedOnly({ a: undefined, b: null, c: 0 })).toEqual({ b: null, c: 0 });
  });
});
