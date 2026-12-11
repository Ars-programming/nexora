import { beforeEach, describe, expect, it } from "vitest";
import { findBrokenReferences, type CommentId, type NotificationId } from "@/lib/schemas";
import { memberId, projectId, startFresh, taskId } from "@/test/workspace";
import { api, failNext, type ApiErrorCode } from ".";
import { readDatabase, transact } from "./database";
import { MAX_ACTIVITY } from "./log";

beforeEach(startFresh);

const fails = (request: Promise<unknown>, code: ApiErrorCode, fields: object = {}) =>
  expect(request).rejects.toMatchObject({ code, fields });

const newProject = {
  key: "NEW",
  name: "New project",
  leadId: memberId("maya"),
  memberIds: [memberId("maya"), memberId("jonas")],
  startDate: "2026-12-01",
  dueDate: "2027-01-01",
};
const newMember = {
  name: "Ada Byron",
  email: "ada.byron@nexora.example",
  title: "Engineer",
  department: "engineering" as const,
};

describe("tasks", () => {
  it("lists them all, or by project or person", async () => {
    expect(await api.tasks.list()).toHaveLength(140);
    const inProject = await api.tasks.list({ projectId: projectId("WEB") });
    expect(inProject).toHaveLength(16);
    const jonas = await api.tasks.list({ assigneeId: memberId("jonas") });
    expect(jonas.every((task) => task.assigneeId === memberId("jonas"))).toBe(true);
  });

  it("creates one, numbering it and recording it", async () => {
    const { data, changes } = await api.tasks.create({
      projectId: projectId("CHK"),
      title: "Try it",
    });
    expect(data).toMatchObject({ number: 23, version: 1, reporterId: memberId("maya") });
    expect(changes.projects?.upserted[0]?.taskCounter).toBe(23);
    expect(changes.activity?.upserted[0]).toMatchObject({ type: "task-created", taskId: data.id });
    expect(await api.tasks.get(data.id)).toEqual(data);
  });

  it("never reuses a number", async () => {
    const input = { projectId: projectId("CHK"), title: "Temporary" };
    const first = await api.tasks.create(input);
    await api.tasks.remove(first.data.id);
    const second = await api.tasks.create(input);
    expect(second.data.number).toBe(first.data.number + 1);
  });

  it("keeps the ID it is given, once", async () => {
    const input = { id: taskId("mine"), projectId: projectId("CHK"), title: "Mine" };
    expect((await api.tasks.create(input)).data.id).toBe(taskId("mine"));
    await fails(api.tasks.create(input), "conflict");
  });

  it("refuses bad input", async () => {
    await fails(api.tasks.create({ projectId: projectId("CHK"), title: " " }), "validation", {
      title: "Enter a title.",
    });
    await fails(api.tasks.create({ projectId: projectId("NOPE"), title: "x" }), "not-found");
    await fails(
      api.tasks.create({
        projectId: projectId("CHK"),
        title: "x",
        assigneeId: memberId("sofia"),
      }),
      "validation",
      { assigneeId: "Choose someone on the project." },
    );
    await fails(
      api.tasks.update(taskId("CHK-1"), { startDate: "2027-01-02", dueDate: "2027-01-01" }),
      "validation",
      { dueDate: "The due date can’t be before the start date." },
    );
  });

  it("updates one, and logs the changes that matter", async () => {
    const { data, changes } = await api.tasks.update(taskId("CHK-17"), {
      status: "done",
      assigneeId: memberId("jonas"),
    });
    expect(data).toMatchObject({ status: "done", version: 2 });
    expect(data.completedAt).not.toBeNull();
    expect(changes.activity?.upserted.map(({ type }) => type)).toEqual([
      "task-moved",
      "task-assigned",
    ]);
    const quiet = await api.tasks.update(taskId("CHK-17"), { title: "Renamed" });
    expect(quiet.changes.activity).toBeUndefined();
  });

  it("refuses an edit to an old version", async () => {
    await api.tasks.update(taskId("CHK-1"), { title: "First" }, { version: 1 });
    await fails(api.tasks.update(taskId("CHK-1"), { title: "Second" }, { version: 1 }), "conflict");
    await fails(
      api.tasks.move(taskId("CHK-1"), { status: "todo", beforeId: null }, { version: 1 }),
      "conflict",
    );
    expect((await api.tasks.get(taskId("CHK-1"))).title).toBe("First");
  });

  it("moves one on the board", async () => {
    await api.tasks.move(taskId("CHK-21"), { status: "todo", beforeId: taskId("CHK-17") });
    const todo = (await api.tasks.list({ projectId: projectId("CHK") })).filter(
      (task) => task.status === "todo",
    );
    expect(todo[0]?.id).toBe(taskId("CHK-21"));
  });

  it("deletes one with its comments, notifications, and history", async () => {
    const id = taskId("CHK-16");
    const { changes } = await api.tasks.remove(id);
    expect(changes.comments?.removed).toHaveLength(2);
    expect(changes.notifications?.removed).toHaveLength(1);
    expect(changes.activity?.upserted[0]).toMatchObject({ type: "task-deleted" });
    await fails(api.tasks.get(id), "not-found");
    expect(findBrokenReferences(readDatabase())).toEqual([]);
  });

  it("reports anything missing", async () => {
    await fails(api.tasks.get(taskId("no-1")), "not-found");
    await fails(api.tasks.update(taskId("no-1"), { title: "x" }), "not-found");
    await fails(api.tasks.remove(taskId("no-1")), "not-found");
    await fails(api.tasks.get("constructor" as never), "not-found");
  });
});

describe("projects", () => {
  it("creates, reads, updates, and lists", async () => {
    const { data } = await api.projects.create(newProject);
    expect(data).toMatchObject({ key: "NEW", taskCounter: 0, version: 1 });
    const updated = await api.projects.update(data.id, { health: "at-risk" }, { version: 1 });
    expect(updated.data).toMatchObject({ health: "at-risk", version: 2 });
    expect(await api.projects.get(data.id)).toEqual(updated.data);
    expect(await api.projects.list()).toHaveLength(9);
  });

  it("refuses bad input", async () => {
    await fails(api.projects.create({ ...newProject, key: "chk" }), "validation", {
      key: "Another project already uses CHK.",
    });
    await fails(
      api.projects.create({ ...newProject, memberIds: [memberId("nobody")] }),
      "validation",
      { memberIds: "Choose people on the team." },
    );
    await fails(api.projects.create({ ...newProject, leadId: memberId("liam") }), "validation", {
      leadId: "The lead has to be a member of the project.",
    });
    await fails(
      api.projects.update(projectId("CHK"), { name: "Stale" }, { version: 99 }),
      "conflict",
    );
    await fails(api.projects.update(projectId("CHK"), { dueDate: "2020-01-01" }), "validation", {
      dueDate: "The due date can’t be before the start date.",
    });
  });

  it("unassigns open tasks, but not finished ones, when someone leaves", async () => {
    const id = projectId("CHK");
    const { memberIds } = await api.projects.get(id);
    await api.projects.update(id, { memberIds: memberIds.filter((m) => m !== memberId("jonas")) });
    const tasks = await api.tasks.list({ projectId: id, assigneeId: memberId("jonas") });
    expect(tasks.length).toBeGreaterThan(0);
    expect(tasks.every((task) => task.status === "done")).toBe(true);
  });

  it("deletes one with everything in it", async () => {
    const { changes } = await api.projects.remove(projectId("CHK"));
    expect(changes.tasks?.removed).toHaveLength(22);
    expect(await api.tasks.list()).toHaveLength(118);
    expect(findBrokenReferences(readDatabase())).toEqual([]);
    await fails(api.projects.get(projectId("CHK")), "not-found");
  });
});

describe("members", () => {
  it("creates, reads, updates, and lists", async () => {
    const { data } = await api.members.create(newMember);
    expect(data).toMatchObject({ accessRole: "member", deactivatedAt: null });
    const updated = await api.members.update(data.id, { title: "Lead Engineer" });
    expect(await api.members.get(data.id)).toEqual(updated.data);
    expect(await api.members.list()).toHaveLength(15);
  });

  it("refuses an email that is taken", async () => {
    const email = "Jonas.Weber@nexora.example";
    const problem = { email: "Someone on the team already uses this email." };
    await fails(api.members.create({ ...newMember, email }), "validation", problem);
    await fails(api.members.update(memberId("liam"), { email }), "validation", problem);
    await api.members.update(memberId("jonas"), { email });
  });

  it("takes someone off the team without losing their past work", async () => {
    const id = memberId("jonas");
    const { data } = await api.members.remove(id);
    expect(data.deactivatedAt).not.toBeNull();
    const tasks = await api.tasks.list({ assigneeId: id });
    expect(tasks.length).toBeGreaterThan(0);
    expect(tasks.every((task) => task.status === "done")).toBe(true);
    const projects = await api.projects.list();
    expect(projects.some((project) => project.memberIds.includes(id))).toBe(false);
    expect(findBrokenReferences(readDatabase())).toEqual([]);
  });

  it("protects the owner and project leads", async () => {
    await fails(api.members.remove(memberId("maya")), "forbidden");
    await fails(api.members.remove(memberId("liam")), "conflict");
    await fails(api.members.update(memberId("maya"), { accessRole: "member" }), "validation", {
      accessRole: "The workspace needs an owner.",
    });
  });
});

describe("comments", () => {
  const taskWithComments = taskId("CHK-14");
  const mine = "comment-1" as CommentId;

  it("creates, lists, updates, and deletes", async () => {
    const { data } = await api.comments.create({ taskId: taskWithComments, body: " Hello " });
    expect(data).toMatchObject({ body: "Hello", authorId: memberId("maya"), editedAt: null });
    expect((await api.comments.list(taskWithComments)).at(-1)).toEqual(data);

    const edited = await api.comments.update(data.id, { body: "Hi" });
    expect(edited.data.body).toBe("Hi");
    expect(edited.data.editedAt).not.toBeNull();

    await api.comments.remove(data.id);
    expect(await api.comments.list(taskWithComments)).toHaveLength(3);
  });

  it("only lets people change their own", async () => {
    await api.comments.update(mine, { body: "Edited" });
    const theirs = "comment-2" as CommentId;
    await fails(api.comments.update(theirs, { body: "Hacked" }), "forbidden");
    await fails(api.comments.remove(theirs), "forbidden");
  });

  it("refuses bad input", async () => {
    await fails(api.comments.create({ taskId: taskWithComments, body: "" }), "validation", {
      body: "Write a comment.",
    });
    await fails(api.comments.create({ taskId: taskId("no-1"), body: "Hi" }), "not-found");
  });
});

describe("notifications", () => {
  const id = "notification-1" as NotificationId;

  it("lists newest first", async () => {
    const list = await api.notifications.list();
    expect(list).toHaveLength(25);
    expect(list.map((n) => n.createdAt)).toEqual(
      list
        .map((n) => n.createdAt)
        .sort()
        .reverse(),
    );
  });

  it("marks one read and unread", async () => {
    expect((await api.notifications.setRead(id, true)).data.readAt).not.toBeNull();
    expect((await api.notifications.setRead(id, false)).data.readAt).toBeNull();
  });

  it("marks all read", async () => {
    expect((await api.notifications.markAllRead()).data).toBe(8);
    expect((await api.notifications.markAllRead()).changes).toEqual({});
  });

  it("deletes one", async () => {
    await api.notifications.remove(id);
    await fails(api.notifications.remove(id), "not-found");
  });
});

describe("activity", () => {
  it("lists newest first, by project, up to a limit", async () => {
    const list = await api.activity.list({ projectId: projectId("CHK"), limit: 5 });
    expect(list).toHaveLength(5);
    expect(list.every((record) => record.projectId === projectId("CHK"))).toBe(true);
  });

  it("drops the oldest once there is too much", async () => {
    transact((tx) => {
      const [sample] = tx.all("activity");
      if (!sample) throw new Error("No activity");
      for (let i = 0; i < MAX_ACTIVITY; i += 1) {
        tx.put("activity", { ...sample, id: `old-${i}` as never });
      }
    });
    await api.tasks.create({ projectId: projectId("CHK"), title: "One more" });
    const list = await api.activity.list();
    expect(list).toHaveLength(MAX_ACTIVITY);
    expect(list.some(({ type }) => type === "task-created")).toBe(true);
  });
});

describe("every call", () => {
  it("changes nothing when it fails", async () => {
    const before = readDatabase();
    failNext("tasks.remove", "server");
    await fails(api.tasks.remove(taskId("CHK-1")), "server");
    expect(readDatabase()).toBe(before);
  });

  it("changes nothing when it is cancelled", async () => {
    const before = readDatabase();
    const controller = new AbortController();
    const request = api.tasks.remove(taskId("CHK-1"), { signal: controller.signal });
    controller.abort();
    await fails(request, "aborted");
    expect(readDatabase()).toBe(before);
  });

  it("returns copies, so editing one can't change saved data", async () => {
    const task = await api.tasks.get(taskId("CHK-1"));
    task.labels.push("bug");
    task.title = "Tampered";
    expect((await api.tasks.get(taskId("CHK-1"))).title).not.toBe("Tampered");
    expect((await api.tasks.get(taskId("CHK-1"))).labels).not.toContain("bug");
  });
});
