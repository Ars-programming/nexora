import { beforeEach, describe, expect, it } from "vitest";
import { startFresh, taskId } from "@/test/workspace";
import { api } from ".";
import { readDatabase, resetDatabase } from "./database";

beforeEach(startFresh);

type File = { version: number; data: { tasks: Record<string, Record<string, unknown>> } };

async function exportedWith(change: (file: File) => void): Promise<string> {
  const file = JSON.parse(await api.workspace.exportData()) as File;
  change(file);
  return JSON.stringify(file);
}

describe("export and import", () => {
  it("brings everything back as it was", async () => {
    await api.tasks.update(taskId("CHK-14"), { title: "Kept in a file" });
    const before = readDatabase();
    const text = await api.workspace.exportData();
    resetDatabase();
    const { database } = await api.workspace.importData(text);
    expect(database).toEqual(before);
    expect(readDatabase()).toEqual(before);
  });

  it.each<[string, (file: File) => void]>([
    ["another version", (file) => (file.version = 99)],
    ["a task with a bad status", (file) => (file.data.tasks["task-chk-14"]!.status = "nope")],
    ["a task in a missing project", (file) => (file.data.tasks["task-chk-14"]!.projectId = "gone")],
    [
      "a record under the wrong ID",
      (file) => (file.data.tasks["task-chk-1"] = file.data.tasks["task-chk-14"]!),
    ],
  ])("refuses %s, and changes nothing", async (_, change) => {
    const before = readDatabase();
    const text = await exportedWith(change);
    await expect(api.workspace.importData(text)).rejects.toMatchObject({ code: "validation" });
    expect(readDatabase()).toEqual(before);
  });

  it.each(["", "hello", "null", "[]", "{}"])("refuses %j", async (text) => {
    await expect(api.workspace.importData(text)).rejects.toMatchObject({ code: "validation" });
  });
});
