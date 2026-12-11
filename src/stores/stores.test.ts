import { beforeEach, describe, expect, it } from "vitest";
import { api, configureSimulation, failNext } from "@/lib/api";
import { closeDatabase, readDatabase } from "@/lib/api/database";
import type { CommentId, NotificationId, ProjectId } from "@/lib/schemas";
import { memberId, projectId, startFresh, taskId } from "@/test/workspace";
import {
  addComment,
  addMember,
  createProject,
  createTask,
  deleteComment,
  deleteNotification,
  deleteProject,
  deleteTask,
  editComment,
  loadWorkspace,
  markAllNotificationsRead,
  moveTask,
  refreshWorkspace,
  removeMember,
  resetDemoData,
  setNotificationRead,
  unreadCount,
  updateMember,
  updateProject,
  updateTask,
  boardColumns,
  collectionStores,
  selectRecords,
  useCommentsStore,
  useNotificationsStore,
  useProjectsStore,
  useTasksStore,
  useTeamStore,
  useWorkspaceStore,
} from ".";
import { Queue } from "./lib/queue";

const id = taskId("CHK-17");
const CHK = projectId("CHK");

const tasks = () => selectRecords(useTasksStore.getState());
const projects = () => selectRecords(useProjectsStore.getState());
const comments = () => selectRecords(useCommentsStore.getState());
const notifications = () => selectRecords(useNotificationsStore.getState());
const title = () => tasks()[id]?.title;
const original = "Load test checkout for launch day";

/** The stores and the API agree, and nothing is left in flight. */
function expectInSync() {
  const db = readDatabase();
  for (const [name, store] of Object.entries(collectionStores)) {
    expect(store.getState().pending).toEqual([]);
    expect(store.getState().confirmed).toEqual(db[name as keyof typeof collectionStores]);
  }
}

beforeEach(async () => {
  startFresh();
  await loadWorkspace();
});

describe("loading", () => {
  it("fills the stores", () => {
    expect(useWorkspaceStore.getState()).toMatchObject({
      status: "ready",
      error: null,
      currentUserId: memberId("maya"),
    });
    expect(Object.keys(tasks())).toHaveLength(140);
    expectInSync();
  });

  it("only loads once, however often it is asked", async () => {
    startFresh();
    const first = loadWorkspace();
    expect(loadWorkspace()).toBe(first);
    expect(useWorkspaceStore.getState().status).toBe("loading");
    await first;
    const before = tasks();
    await loadWorkspace();
    expect(tasks()).toBe(before);
  });

  it("reports a failure and can try again", async () => {
    startFresh();
    failNext("workspace.load", "server");
    await loadWorkspace();
    expect(useWorkspaceStore.getState()).toMatchObject({
      status: "error",
      error: { code: "server" },
    });
    await loadWorkspace();
    expect(useWorkspaceStore.getState()).toMatchObject({ status: "ready", error: null });
  });

  it("keeps what is on screen when a refresh fails", async () => {
    failNext("workspace.load");
    await refreshWorkspace();
    expect(useWorkspaceStore.getState().status).toBe("ready");
    expect(Object.keys(tasks())).toHaveLength(140);
  });
});

describe("optimistic changes", () => {
  it("show at once, then match what was saved", async () => {
    const saving = updateTask(id, { title: "New title" });
    expect(title()).toBe("New title");
    expect(useTasksStore.getState().confirmed[id]?.title).toBe(original);
    await saving;
    expect(title()).toBe("New title");
    expectInSync();
  });

  it("are never saved before the API accepts them", async () => {
    const saving = updateTask(id, { title: "Unconfirmed" });
    expect(JSON.stringify(localStorage)).not.toContain("Unconfirmed");
    await saving;
    expect(JSON.stringify(localStorage)).toContain("Unconfirmed");
  });

  // Every action that shows its change early.
  const actions: [string, () => Promise<unknown>][] = [
    ["tasks.create", () => createTask({ projectId: CHK, title: "x" })],
    ["tasks.update", () => updateTask(id, { title: "x" })],
    ["tasks.move", () => moveTask(id, { status: "done", beforeId: null })],
    ["tasks.remove", () => deleteTask(id)],
    [
      "projects.create",
      () =>
        createProject({
          key: "NEW",
          name: "New",
          leadId: memberId("maya"),
          memberIds: [memberId("maya")],
          startDate: "2026-01-01",
          dueDate: "2026-02-01",
        }),
    ],
    ["projects.update", () => updateProject(CHK, { name: "x" })],
    ["projects.remove", () => deleteProject(CHK)],
    ["members.update", () => updateMember(memberId("liam"), { title: "x" })],
    ["comments.create", () => addComment({ taskId: id, body: "x" })],
    ["comments.update", () => editComment("comment-1" as CommentId, { body: "x" })],
    ["comments.remove", () => deleteComment("comment-1" as CommentId)],
    ["notifications.setRead", () => setNotificationRead("notification-1" as NotificationId, true)],
    ["notifications.markAllRead", () => markAllNotificationsRead()],
    ["notifications.remove", () => deleteNotification("notification-1" as NotificationId)],
  ];
  const screen = () =>
    Object.values(collectionStores).map((store) => selectRecords(store.getState() as never));

  it.each(actions)("%s shows its change, then saves it", async (_, act) => {
    const before = screen();
    const saving = act();
    expect(screen()).not.toEqual(before);
    await saving;
    expect(screen()).not.toEqual(before);
    expectInSync();
  });

  it.each(actions)("%s undoes its change when it fails", async (operation, act) => {
    const before = screen();
    failNext(operation as `${string}.${string}`, "server");
    const saving = act();
    expect(screen()).not.toEqual(before);
    await expect(saving).rejects.toMatchObject({ code: "server" });
    expect(screen()).toEqual(before);
    expectInSync();
  });
});

describe("changes that wait for the API", () => {
  it("adds and removes people", async () => {
    const adding = addMember({
      name: "Ada Byron",
      email: "ada.byron@nexora.example",
      title: "Engineer",
      department: "engineering",
    });
    expect(Object.keys(selectRecords(useTeamStore.getState()))).toHaveLength(14);
    const ada = await adding;
    expect(selectRecords(useTeamStore.getState())[ada.id]).toEqual(ada);

    await removeMember(memberId("jonas"));
    expect(Object.values(projects()).some((p) => p.memberIds.includes(memberId("jonas")))).toBe(
      false,
    );
    expectInSync();
  });
});

describe("bad input", () => {
  it("is refused before anything shows on screen", async () => {
    const before = tasks();
    await expect(updateTask(id, { title: "" })).rejects.toMatchObject({
      code: "validation",
      fields: { title: "Enter a title." },
    });
    await expect(createTask({ projectId: CHK, title: "" })).rejects.toMatchObject({
      code: "validation",
    });
    await expect(updateTask(taskId("no-1"), { title: "x" })).rejects.toMatchObject({
      code: "not-found",
    });
    expect(tasks()).toBe(before);
  });

  it("is undone when only the API can tell", async () => {
    await expect(updateTask(id, { assigneeId: memberId("sofia") })).rejects.toMatchObject({
      code: "validation",
    });
    expect(tasks()[id]?.assigneeId).toBe(memberId("daniel"));
    expectInSync();
  });
});

describe("changes made at the same time", () => {
  it("keeps a later change when an earlier one fails", async () => {
    failNext("tasks.update");
    const first = updateTask(id, { title: "Fails" });
    const second = updateTask(id, { priority: "low" });
    expect(tasks()[id]).toMatchObject({ title: "Fails", priority: "low" });

    await expect(first).rejects.toMatchObject({ code: "network" });
    expect(tasks()[id]).toMatchObject({ title: original, priority: "low" });
    await second;
    expect(tasks()[id]).toMatchObject({ title: original, priority: "low" });
    expectInSync();
  });

  it("keeps an earlier change when a later one fails", async () => {
    const first = updateTask(id, { title: "Works" });
    failNext("tasks.move");
    const second = moveTask(id, { status: "done", beforeId: null });
    await first;
    await expect(second).rejects.toMatchObject({ code: "network" });
    expect(tasks()[id]).toMatchObject({ title: "Works", status: "todo" });
    expectInSync();
  });

  it("applies rapid edits in the order they were made, whatever the delays", async () => {
    configureSimulation({ latency: [0, 12], seed: 5 });
    await Promise.all(Array.from({ length: 12 }, (_, i) => updateTask(id, { title: `Edit ${i}` })));
    expect(title()).toBe("Edit 11");
    expect(tasks()[id]?.version).toBe(13);
    expectInSync();
  });

  it("ends up consistent when a storm of changes partly fails", async () => {
    configureSimulation({ latency: [0, 4], failureRate: 0.4, seed: 9 });
    const ids = Object.values(tasks()).map((task) => task.id);
    const results = await Promise.allSettled(
      ids
        .slice(0, 60)
        .flatMap((task, i) => [
          moveTask(task, { status: i % 2 ? "done" : "todo", beforeId: null }),
          updateTask(task, { title: `Task ${i}` }),
          i % 5 === 0 ? deleteTask(task) : markAllNotificationsRead(),
        ]),
    );
    const count = (status: string) => results.filter((r) => r.status === status).length;
    expect(count("rejected")).toBeGreaterThan(20);
    expect(count("fulfilled")).toBeGreaterThan(20);
    expectInSync();
  });

  it("can edit and comment on a task that is still being created", async () => {
    const newId = taskId("new");
    const creating = createTask({ id: newId, projectId: CHK, title: "Draft" });
    const editing = updateTask(newId, { title: "Final" });
    const commenting = addComment({ taskId: newId, body: "First" });
    await Promise.all([creating, editing, commenting]);
    expect(tasks()[newId]?.title).toBe("Final");
    expectInSync();
  });

  it("drops edits to a task that fails to be created", async () => {
    const newId = taskId("new");
    failNext("tasks.create");
    const results = await Promise.allSettled([
      createTask({ id: newId, projectId: CHK, title: "Draft" }),
      updateTask(newId, { title: "Final" }),
    ]);
    expect(results.map(({ status }) => status)).toEqual(["rejected", "rejected"]);
    expect(tasks()[newId]).toBeUndefined();
    expectInSync();
  });

  it("predicts different numbers for two tasks made quickly", async () => {
    const both = Promise.all([
      createTask({ projectId: CHK, title: "One" }),
      createTask({ projectId: CHK, title: "Two" }),
    ]);
    const predicted = Object.values(tasks())
      .filter((task) => task.number > 22 && task.projectId === CHK)
      .map((task) => task.number);
    expect(predicted.sort()).toEqual([23, 24]);
    expect((await both).map((task) => task.number)).toEqual([23, 24]);
  });

  it("keeps a change in flight on top of refreshed data", async () => {
    configureSimulation({ latency: [20, 20] });
    const saving = updateTask(id, { title: "In flight" });
    configureSimulation({ latency: [0, 0] });
    await refreshWorkspace();
    expect(title()).toBe("In flight");
    await saving;
    expectInSync();
  });
});

describe("conflicts", () => {
  it("shows the version saved elsewhere, and the next edit works", async () => {
    await api.tasks.update(id, { title: "From another tab" });
    const first = updateTask(id, { title: "Mine" });
    const second = updateTask(id, { priority: "low" });
    await expect(first).rejects.toMatchObject({ code: "conflict" });
    await second;
    expect(tasks()[id]).toMatchObject({ title: "From another tab", priority: "low" });
    expectInSync();
  });
});

describe("the board", () => {
  it("shows where a task will land before the API confirms it", async () => {
    const saving = moveTask(taskId("CHK-20"), { status: "in-review", beforeId: taskId("CHK-12") });
    const order = () => boardColumns(tasks(), CHK)["in-review"].map((task) => task.number);
    expect(order()).toEqual([11, 20, 12, 13]);
    await saving;
    expect(order()).toEqual([11, 20, 12, 13]);
  });
});

describe("resetting", () => {
  it("brings back the demo data", async () => {
    await deleteProject(CHK);
    await markAllNotificationsRead();
    await resetDemoData();
    expect(Object.keys(projects())).toHaveLength(8);
    expect(Object.keys(tasks())).toHaveLength(140);
    expect(unreadCount(notifications())).toBe(8);
    expect(Object.keys(comments()).length).toBeGreaterThan(50);
    expectInSync();
  });

  it("waits for saves in progress, and holds back later ones", async () => {
    configureSimulation({ latency: [0, 10] });
    const before = updateTask(id, { title: "Before" });
    const resetting = resetDemoData();
    const after = updateTask(taskId("CHK-18"), { title: "After" });
    await Promise.all([before, resetting, after]);
    expect(title()).toBe(original);
    expect(tasks()[taskId("CHK-18")]?.title).toBe("After");
    expectInSync();
  });

  it("changes nothing when it fails", async () => {
    await updateTask(id, { title: "Kept" });
    failNext("workspace.reset", "server");
    await expect(resetDemoData()).rejects.toMatchObject({ code: "server" });
    expect(title()).toBe("Kept");
    await updateTask(id, { title: "Still works" });
    expectInSync();
  });
});

describe("saved data", () => {
  it("comes back after a reload", async () => {
    await updateTask(id, { title: "Kept" });
    const saved = JSON.stringify(localStorage);
    closeDatabase();
    useWorkspaceStore.setState(useWorkspaceStore.getInitialState(), true);
    useTasksStore.setState({ confirmed: {}, pending: [] });
    await loadWorkspace();
    expect(title()).toBe("Kept");
    expect(JSON.stringify(localStorage)).toBe(saved);
  });
});

describe("selectors", () => {
  it("return the same object until something changes", async () => {
    expect(tasks()).toBe(tasks());
    const saving = updateTask(id, { title: "x" });
    expect(tasks()).toBe(tasks());
    const others = projects();
    await saving;
    expect(projects()).toBe(others);
  });
});

describe("Queue", () => {
  const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  it("runs one key in order and different keys side by side", async () => {
    const queue = new Queue();
    const log: string[] = [];
    const job = (name: string, ms: number) => async () => {
      log.push(`${name} starts`);
      await wait(ms);
      log.push(`${name} ends`);
    };
    void queue.run("a", job("a1", 20));
    void queue.run("a", job("a2", 0));
    void queue.run("b", job("b1", 5));
    await queue.idle();
    expect(log).toEqual(["a1 starts", "b1 starts", "b1 ends", "a1 ends", "a2 starts", "a2 ends"]);
  });

  it("lets nothing else run during exclusive work", async () => {
    const queue = new Queue();
    const log: string[] = [];
    const job = (name: string, ms: number) => async () => {
      log.push(`${name} starts`);
      await wait(ms);
      log.push(`${name} ends`);
    };
    void queue.run("a", job("before", 10));
    void queue.runAlone(job("alone", 10));
    void queue.run("a", job("after", 0));
    void queue.run("b", job("other", 0));
    await queue.idle();
    expect(log.slice(0, 4)).toEqual(["before starts", "before ends", "alone starts", "alone ends"]);
    expect(log).toHaveLength(8);
  });

  it("carries on after a failure", async () => {
    const queue = new Queue();
    const failed = queue.run("a", () => Promise.reject(new Error("no")));
    const next = queue.run("a", () => Promise.resolve("yes"));
    await expect(failed).rejects.toThrow("no");
    expect(await next).toBe("yes");
  });
});

// Keeps the brands honest: a plain string is not an ID.
// @ts-expect-error -- needs a ProjectId
const unbranded: ProjectId = "project-chk";
void unbranded;
