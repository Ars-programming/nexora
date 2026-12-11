import { beforeEach, describe, expect, it } from "vitest";
import { createSeed } from "@/data/seed";
import { databaseSchema, projectSchema } from "@/lib/schemas";
import { projectId, startFresh, taskId } from "@/test/workspace";
import {
  collectionStores,
  deleteProject,
  deleteTask,
  deleteTasks,
  loadWorkspace,
  restoreDeleted,
  updateProject,
} from ".";
import { selectRecords, type CollectionStore } from "./lib/collection";

const snapshot = () =>
  Object.fromEntries(
    Object.entries(collectionStores as Record<string, CollectionStore<unknown>>).map(
      ([name, store]) => [name, selectRecords(store.getState())],
    ),
  );

beforeEach(async () => {
  startFresh();
  await loadWorkspace();
});

describe("undoing a delete", () => {
  it("restores a task with everything attached to it", async () => {
    const before = snapshot();
    const deleted = await deleteTask(taskId("chk-1"));
    expect(snapshot()).not.toEqual(before);
    await restoreDeleted(deleted);
    expect(snapshot()).toEqual(before);
  });

  it("restores a project with everything attached to it", async () => {
    const before = snapshot();
    const deleted = await deleteProject(projectId("chk"));
    expect(deleted.tasks?.length).toBeGreaterThan(0);
    await restoreDeleted(deleted);
    expect(snapshot()).toEqual(before);
  });

  it("restores several tasks, from different projects", async () => {
    const before = snapshot();
    const deleted = await deleteTasks([taskId("chk-1"), taskId("mob-2"), taskId("bil-3")]);
    expect(deleted.tasks).toHaveLength(3);
    await restoreDeleted(deleted);
    expect(snapshot()).toEqual(before);
  });

  it("does nothing the second time", async () => {
    const deleted = await deleteTask(taskId("chk-1"));
    await restoreDeleted(deleted);
    const once = snapshot();
    await restoreDeleted(deleted);
    expect(snapshot()).toEqual(once);
  });

  it("refuses to restore a task whose project is gone", async () => {
    const deleted = await deleteTask(taskId("chk-1"));
    await deleteProject(projectId("chk"));
    await expect(restoreDeleted(deleted)).rejects.toThrow(/can’t be restored/);
    expect(selectRecords(collectionStores.tasks.getState())).not.toHaveProperty(taskId("chk-1"));
  });
});

describe("archiving", () => {
  it("can be turned on and off", async () => {
    expect((await updateProject(projectId("chk"), { archived: true })).archived).toBe(true);
    expect((await updateProject(projectId("chk"), { archived: false })).archived).toBe(false);
  });

  it("reads data saved before there was such a thing", () => {
    const seed = createSeed(new Date());
    const [project] = Object.values(seed.projects);
    const old: Record<string, unknown> = { ...project };
    delete old.archived;
    expect(projectSchema.parse(old).archived).toBe(false);
    expect(databaseSchema.safeParse(seed).success).toBe(true);
  });
});
