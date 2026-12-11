import { describe, expect, it } from "vitest";
import { createSeed } from "@/data/seed";
import {
  activitySchema,
  commentSchema,
  createCommentSchema,
  createMemberSchema,
  createProjectSchema,
  createTaskSchema,
  databaseSchema,
  findBrokenReferences,
  memberSchema,
  moveTaskSchema,
  notificationSchema,
  preferencesSchema,
  defaultPreferences,
  projectSchema,
  taskSchema,
  updateProjectSchema,
  updateTaskSchema,
} from ".";

const seed = createSeed(new Date("2026-12-11T12:00:00Z"));
const first = <T>(records: Readonly<Record<string, T>>): T => Object.values(records)[0] as T;
const task = first(seed.tasks);
const project = first(seed.projects);
const member = first(seed.members);

/** The path of the first problem, or null when the value is valid. */
function problem(schema: { safeParse: (v: unknown) => { error?: unknown } }, value: unknown) {
  const { error } = schema.safeParse(value) as {
    error?: { issues: { path: PropertyKey[] }[] };
  };
  return error ? (error.issues[0]?.path.join(".") ?? "") : null;
}

describe("task", () => {
  it("accepts a real task", () => expect(problem(taskSchema, task)).toBeNull());

  it.each([
    ["title", { title: "   " }],
    ["title", { title: "x".repeat(161) }],
    ["status", { status: "blocked" }],
    ["priority", { priority: "critical" }],
    ["labels.0", { labels: ["nope"] }],
    ["estimate", { estimate: 1.5 }],
    ["estimate", { estimate: -1 }],
    ["number", { number: 0 }],
    ["version", { version: 0 }],
    ["startDate", { startDate: "2026-02-30" }],
    ["createdAt", { createdAt: "yesterday" }],
    ["dueDate", { startDate: "2026-12-10", dueDate: "2026-12-09" }],
    ["completedAt", { status: "todo", completedAt: "2026-12-01T00:00:00Z" }],
    ["completedAt", { status: "done", completedAt: null }],
  ])("rejects a bad %s: %j", (path, change) => {
    expect(problem(taskSchema, { ...task, ...change })).toBe(path);
  });

  it("allows a start and due date on the same day", () => {
    expect(
      problem(taskSchema, { ...task, startDate: "2026-12-10", dueDate: "2026-12-10" }),
    ).toBeNull();
  });

  it("fills in the defaults for a new task", () => {
    const input = createTaskSchema.parse({ projectId: project.id, title: "  Ship it  " });
    expect(input).toMatchObject({
      title: "Ship it",
      status: "todo",
      priority: "medium",
      assigneeId: null,
      labels: [],
      subtasks: [],
    });
  });

  it("adds no defaults to an edit", () => {
    expect(updateTaskSchema.parse({ title: "New" })).toEqual({ title: "New" });
  });

  it.each(["id", "projectId", "number", "position", "version", "completedAt", "nonsense"])(
    "refuses an edit to %s",
    (field) => expect(problem(updateTaskSchema, { [field]: "x" })).toBe(""),
  );

  it("needs a status and a place to move to", () => {
    expect(problem(moveTaskSchema, { status: "done", beforeId: null })).toBeNull();
    expect(problem(moveTaskSchema, { status: "done" })).toBe("beforeId");
  });
});

describe("project", () => {
  it("accepts a real project", () => expect(problem(projectSchema, project)).toBeNull());

  it.each([
    ["name", { name: "" }],
    ["key", { key: "TOOLONG" }],
    ["key", { key: "A1" }],
    ["health", { health: "fine" }],
    ["color", { color: "red" }],
    ["memberIds", { memberIds: [] }],
    ["leadId", { leadId: "member-stranger" }],
    ["memberIds", { memberIds: [project.leadId, project.leadId] }],
    ["dueDate", { startDate: "2026-12-10", dueDate: "2026-01-01" }],
  ])("rejects a bad %s: %j", (path, change) => {
    expect(problem(projectSchema, { ...project, ...change })).toBe(path);
  });

  it("capitalizes a new project's key", () => {
    const input = createProjectSchema.parse({
      key: "abc",
      name: "A",
      leadId: member.id,
      memberIds: [member.id],
      startDate: "2026-12-01",
      dueDate: "2026-12-31",
    });
    expect(input).toMatchObject({ key: "ABC", status: "planning", health: "on-track" });
  });

  it("never lets the key change", () => {
    expect(problem(updateProjectSchema, { key: "NEW" })).toBe("");
  });
});

describe("the other records", () => {
  it("accepts every seeded one", () => {
    expect(problem(memberSchema, member)).toBeNull();
    expect(problem(commentSchema, first(seed.comments))).toBeNull();
    expect(problem(notificationSchema, first(seed.notifications))).toBeNull();
    expect(problem(activitySchema, first(seed.activity))).toBeNull();
    expect(problem(preferencesSchema, defaultPreferences)).toBeNull();
  });

  it("rejects bad ones", () => {
    expect(problem(memberSchema, { ...member, email: "maya" })).toBe("email");
    expect(problem(createMemberSchema, { ...member })).toBe("");
    expect(problem(createCommentSchema, { taskId: task.id, body: "  " })).toBe("body");
    expect(problem(activitySchema, { ...first(seed.activity), type: "exploded" })).toBe("type");
    expect(problem(notificationSchema, { ...first(seed.notifications), type: "sms" })).toBe("type");
    expect(problem(preferencesSchema, { ...defaultPreferences, accent: "beige" })).toBe("accent");
  });

  it("keeps the different kinds of ID apart at compile time", () => {
    const id: typeof project.id = project.id;
    // @ts-expect-error -- a task's ID is not a project's ID
    const wrong: typeof project.id = task.id;
    expect(id).not.toBe(wrong);
  });
});

describe("database", () => {
  it("is valid and has no broken references when seeded", () => {
    expect(problem(databaseSchema, seed)).toBeNull();
    expect(findBrokenReferences(seed)).toEqual([]);
  });

  it("finds references to missing records", () => {
    const projects = { ...seed.projects };
    delete (projects as Record<string, unknown>)[project.id];
    const broken = findBrokenReferences({ ...seed, projects });
    expect(broken).toContain(`tasks/${task.id} -> projects/${project.id}`);
  });
});
