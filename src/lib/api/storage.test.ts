import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { startFresh, taskId } from "@/test/workspace";
import { api } from ".";
import { closeDatabase, readDatabase, transact } from "./database";
import {
  BACKUP_KEY,
  loadSnapshot,
  saveSnapshot,
  seedSnapshot,
  STORAGE_KEY,
  STORAGE_VERSION,
} from "./storage";

const storage = window.localStorage;
const now = new Date("2026-12-11T12:00:00Z");
const tomorrow = new Date("2026-12-12T12:00:00Z");

const saved = () => JSON.parse(storage.getItem(STORAGE_KEY) ?? "null");

/** Saves valid data, edited by the caller first. */
// The shape is whatever the test makes of it.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function saveWith(edit: (envelope: any) => void) {
  saveSnapshot(storage, { ...seedSnapshot(now), modified: true });
  const envelope = saved();
  edit(envelope);
  storage.setItem(STORAGE_KEY, JSON.stringify(envelope));
}

beforeEach(startFresh);
afterEach(() => vi.restoreAllMocks());

describe("loading", () => {
  it("starts with demo data and saves it", () => {
    const { snapshot, notice } = loadSnapshot(storage, now);
    expect(notice).toBeNull();
    expect(snapshot).toEqual(seedSnapshot(now));
    expect(saved()).toMatchObject({ version: STORAGE_VERSION, modified: false });
  });

  it("returns what was saved", () => {
    const snapshot = { ...seedSnapshot(now), modified: true };
    saveSnapshot(storage, snapshot);
    expect(loadSnapshot(storage, now)).toEqual({ snapshot, notice: null });
  });

  it("keeps changed data on later days, with its dates moved, but refreshes untouched data", () => {
    const snapshot = seedSnapshot(now);
    const [id, task] = Object.entries(snapshot.data.tasks).find(([, { dueDate }]) => dueDate)!;
    const tasks = { ...snapshot.data.tasks, [id]: { ...task, title: "Kept after a day" } };
    const changed = { ...snapshot, data: { ...snapshot.data, tasks }, modified: true };
    saveSnapshot(storage, changed);

    const later = loadSnapshot(storage, tomorrow).snapshot;
    expect(later).toMatchObject({ modified: true, seededOn: "2026-12-12" });
    expect(later.data.tasks[id]).toMatchObject({ title: "Kept after a day" });
    expect(later.data.tasks[id]!.dueDate).not.toBe(task.dueDate);
    // Saved, so the next visit the same day doesn't move them again.
    expect(loadSnapshot(storage, tomorrow).snapshot).toEqual(later);

    saveSnapshot(storage, snapshot);
    const refreshed = loadSnapshot(storage, tomorrow);
    expect(refreshed.snapshot.seededOn).not.toBe(snapshot.seededOn);
    expect(refreshed.notice).toBeNull();
  });

  it.each<[string, () => void]>([
    ["is not JSON", () => storage.setItem(STORAGE_KEY, "{oops")],
    ["is empty", () => storage.setItem(STORAGE_KEY, "")],
    ["is null", () => storage.setItem(STORAGE_KEY, "null")],
    ["is cut off", () => storage.setItem(STORAGE_KEY, '{"version":1,"seededOn":"2026-')],
    ["has the wrong shape", () => storage.setItem(STORAGE_KEY, '{"version":1,"data":[]}')],
    ["has an invalid record", () => saveWith((e) => (e.data.tasks["task-chk-1"].status = "?"))],
    ["has a missing collection", () => saveWith((e) => delete e.data.members)],
    ["has a broken reference", () => saveWith((e) => delete e.data.projects["project-chk"])],
    ["is from a newer app", () => saveWith((e) => Object.assign(e, { version: 99 }))],
  ])("recovers, and keeps a backup, when the data %s", (_, corrupt) => {
    corrupt();
    const bad = storage.getItem(STORAGE_KEY);
    const { snapshot, notice } = loadSnapshot(storage, now);
    expect(notice).toBe("recovered");
    expect(snapshot).toEqual(seedSnapshot(now));
    expect(storage.getItem(BACKUP_KEY)).toBe(bad);
    expect(loadSnapshot(storage, now).notice).toBeNull();
  });
});

describe("migrating", () => {
  const rename = (from: string, to: string) => (data: unknown) => {
    const tasks = Object.values((data as { tasks: object }).tasks) as Record<string, unknown>[];
    const task = tasks.find(({ title }) => title === from);
    if (task) task.title = to;
    return data;
  };

  it("runs each step in order", () => {
    saveWith((e) => (e.data.tasks["task-chk-1"].title = "One"));
    const { snapshot, notice } = loadSnapshot(storage, now, {
      version: 3,
      migrations: { 1: rename("One", "Two"), 2: rename("Two", "Three") },
    });
    expect(notice).toBeNull();
    expect(snapshot.data.tasks[taskId("CHK-1")]?.title).toBe("Three");
  });

  it.each([
    ["is missing", {}],
    [
      "fails",
      {
        1: () => {
          throw new Error("bad migration");
        },
      },
    ],
    ["returns nonsense", { 1: () => ({}) }],
  ])("recovers when a step %s", (_, migrations) => {
    saveWith(() => {});
    expect(loadSnapshot(storage, now, { version: 2, migrations }).notice).toBe("recovered");
  });
});

describe("when the browser won't save", () => {
  it("carries on without storage", () => {
    expect(loadSnapshot(null, now).notice).toBe("not-saved");
  });

  it("carries on when storage throws", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("Blocked", "SecurityError");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Full", "QuotaExceededError");
    });
    expect(loadSnapshot(storage, now).notice).toBe("not-saved");
  });

  it("keeps changes in memory, and reports it", async () => {
    readDatabase();
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Full", "QuotaExceededError");
    });
    await api.tasks.update(taskId("CHK-1"), { title: "Only in memory" });
    expect((await api.tasks.get(taskId("CHK-1"))).title).toBe("Only in memory");
    expect((await api.workspace.load()).notice).toBe("not-saved");
  });
});

describe("the database", () => {
  it("survives a reload", async () => {
    await api.tasks.update(taskId("CHK-1"), { title: "Still here" });
    closeDatabase();
    expect((await api.tasks.get(taskId("CHK-1"))).title).toBe("Still here");
  });

  it("builds on what another tab saved, instead of overwriting it", async () => {
    await api.tasks.update(taskId("CHK-1"), { title: "Mine" });
    const other = saved();
    other.data.tasks["task-chk-2"].title = "Theirs";
    storage.setItem(STORAGE_KEY, JSON.stringify(other));

    await api.tasks.update(taskId("CHK-3"), { title: "Mine too" });
    const titles = ["CHK-1", "CHK-2", "CHK-3"].map(
      (key) => saved().data.tasks[taskId(key)].title as string,
    );
    expect(titles).toEqual(["Mine", "Theirs", "Mine too"]);
  });

  it("changes nothing when a transaction fails partway", () => {
    const before = readDatabase();
    const raw = storage.getItem(STORAGE_KEY);
    expect(() =>
      transact((tx) => {
        tx.remove("projects", "project-chk");
        throw new Error("halfway");
      }),
    ).toThrow("halfway");
    expect(readDatabase()).toBe(before);
    expect(Object.keys(before.projects)).toHaveLength(8);
    expect(storage.getItem(STORAGE_KEY)).toBe(raw);
  });

  it("refuses to store an invalid record", () => {
    expect(() =>
      transact((tx) => tx.put("tasks", { ...tx.get("tasks", taskId("CHK-1")), title: "" })),
    ).toThrowError(expect.objectContaining({ code: "validation" }));
    expect(readDatabase().tasks[taskId("CHK-1")]?.title).not.toBe("");
  });

  it("does not save when nothing changed", () => {
    readDatabase();
    transact(() => null);
    expect(saved().modified).toBe(false);
  });

  it("resets to the demo data", async () => {
    await api.projects.remove("project-chk" as never);
    const { database, notice } = await api.workspace.reset();
    expect(notice).toBeNull();
    expect(Object.keys(database.projects)).toHaveLength(8);
    expect(saved()).toMatchObject({ modified: false });
  });
});
