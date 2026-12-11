import { describe, expect, it } from "vitest";
import { createSeed } from "@/data/seed";
import type { Task } from "@/lib/schemas";
import { filterTasks, parseSort, sortTasks, type TaskFilters } from "./filter-tasks";

const today = "2026-03-18";
const { tasks: records, projects, members } = createSeed(new Date(2026, 2, 18, 12));
const tasks = Object.values(records);
const filter = (filters: TaskFilters, list = tasks) =>
  filterTasks(list, filters, { projects, today });
const sort = (text: string, list = tasks) => sortTasks(list, text, { projects, members });

const [sample] = tasks;
if (!sample) throw new Error("The seed has no tasks");
const make = (changes: Partial<Task>): Task => ({
  ...sample,
  status: "todo",
  completedAt: null,
  ...changes,
});

describe("filterTasks", () => {
  it("matches everything when nothing is set", () => {
    expect(filter({})).toHaveLength(tasks.length);
  });

  it("finds a task by its key or its title, whatever the case", () => {
    expect(filter({ search: "chk-17" }).map(({ id }) => id)).toEqual(["task-chk-17"]);
    expect(filter({ search: sample.title.toUpperCase() })).toContain(sample);
  });

  it("combines filters", () => {
    const found = filter({ project: "chk", status: "done" });
    expect(found.length).toBeGreaterThan(0);
    expect(found.every((t) => t.projectId === "project-chk" && t.status === "done")).toBe(true);
  });

  it("finds tasks that are nobody's", () => {
    expect(filter({ assignee: "none" }).every(({ assigneeId }) => assigneeId === null)).toBe(true);
  });

  it.each([
    ["overdue", "2026-03-17", true],
    ["overdue", "2026-03-18", false],
    ["week", "2026-03-18", true],
    ["week", "2026-03-25", true],
    ["week", "2026-03-26", false],
    ["week", "2026-03-17", false],
    ["none", null, true],
    ["none", "2026-03-18", false],
  ])("with due %s, a task due %s matches: %s", (due, dueDate, matches) => {
    expect(filter({ due }, [make({ dueDate })])).toHaveLength(matches ? 1 : 0);
  });

  it("never calls finished work due", () => {
    const done = make({ status: "done", dueDate: "2026-03-17" });
    expect(filter({ due: "overdue" }, [done])).toEqual([]);
    expect(filter({ due: "week" }, [{ ...done, dueDate: today }])).toEqual([]);
  });
});

describe("sorting", () => {
  it.each([
    ["priority", { sort: "priority", isDescending: false }],
    ["-title", { sort: "title", isDescending: true }],
    ["", { sort: "due", isDescending: false }],
    ["nonsense", { sort: "due", isDescending: false }],
  ])("reads %j", (text, expected) => {
    expect(parseSort(text)).toEqual(expected);
  });

  it("puts the most pressing first, or last", () => {
    expect(sort("priority")[0]?.priority).toBe("urgent");
    expect(sort("-priority")[0]?.priority).toBe("low");
  });

  it("puts what has no value last, whichever way round", () => {
    const list = [make({ dueDate: null }), make({ dueDate: "2026-01-02" })];
    expect(sort("due", list).at(-1)?.dueDate).toBeNull();
    expect(sort("-due", list).at(-1)?.dueDate).toBeNull();
  });

  it("doesn't change the list it was given", () => {
    const before = [...tasks];
    sort("-title");
    expect(tasks).toEqual(before);
  });
});
