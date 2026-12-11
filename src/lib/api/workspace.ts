import { z } from "zod";
import { nowTimestamp } from "@/lib/utils/dates";
import {
  collectionNames,
  databaseSchema,
  findBrokenReferences,
  timestampSchema,
  type Database,
} from "@/lib/schemas";
import { getStorageNotice, replaceDatabase, resetDatabase, type Deleted } from "./database";
import { ApiError } from "./errors";
import { mutate, query, type Mutation, type RequestOptions } from "./request";
import { simulateNetwork } from "./simulation";
import type { StorageNotice } from "./storage";

export type Workspace = { database: Database; notice: StorageNotice | null };

/** Everything the app needs to start, read at one moment so it all agrees. */
export async function load(options?: RequestOptions): Promise<Workspace> {
  const database = await query("workspace.load", databaseSchema, (db) => db, options);
  return { database, notice: getStorageNotice() };
}

/** Throws away every change and starts again with the demo data. */
export async function reset({ signal }: RequestOptions = {}): Promise<Workspace> {
  await simulateNetwork("workspace.reset", signal);
  return { database: resetDatabase(), notice: getStorageNotice() };
}

/** What an exported file holds. The version changes if its shape ever does. */
const exportSchema = z.object({
  app: z.literal("nexora"),
  version: z.literal(1),
  exportedAt: timestampSchema,
  data: databaseSchema,
});

export async function exportData(options?: RequestOptions): Promise<string> {
  const data = await query("workspace.export", databaseSchema, (db) => db, options);
  const file = { app: "nexora", version: 1, exportedAt: nowTimestamp(), data };
  return JSON.stringify(file, null, 2);
}

/** Checks a file before anything is replaced, so a bad one changes nothing. */
export function readExport(text: string): Database {
  const refuse = (message: string) => new ApiError("validation", { message });
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    throw refuse("That file isn’t a NEXORA export.");
  }
  const result = exportSchema.safeParse(json);
  if (!result.success) throw refuse("That file isn’t a NEXORA export, or it’s damaged.");

  const { data } = result.data;
  const isMisfiled = collectionNames.some((name) =>
    Object.entries(data[name]).some(([id, record]) => record.id !== id),
  );
  if (isMisfiled || findBrokenReferences(data).length > 0) {
    throw refuse("That file is damaged: some of its records don’t match up.");
  }
  return data;
}

export async function importData(
  text: string,
  { signal }: RequestOptions = {},
): Promise<Workspace> {
  const data = readExport(text);
  await simulateNetwork("workspace.import", signal);
  return { database: replaceDatabase(data), notice: getStorageNotice() };
}

/** Brings back what a delete removed. */
export function restore(deleted: Deleted, options?: RequestOptions): Promise<Mutation<null>> {
  return mutate(
    "workspace.restore",
    (tx) => {
      for (const collection of collectionNames) {
        for (const record of deleted[collection] ?? []) {
          if (!tx.has(collection, record.id)) tx.put(collection, record);
        }
      }
      if (findBrokenReferences(tx.result()).length > 0) {
        throw new ApiError("conflict", {
          message: "This can’t be restored, because something it belongs to is gone.",
        });
      }
      // It's back, so the history shouldn't say that it's gone.
      for (const { title, projectId } of deleted.tasks ?? []) {
        const entry = tx
          .all("activity")
          .find(
            (record) =>
              record.type === "task-deleted" &&
              record.title === title &&
              record.projectId === projectId,
          );
        if (entry) tx.remove("activity", entry.id);
      }
      return null;
    },
    options,
  );
}
