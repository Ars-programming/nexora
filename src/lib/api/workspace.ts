import {
  collectionNames,
  databaseSchema,
  findBrokenReferences,
  type Database,
} from "@/lib/schemas";
import { getStorageNotice, resetDatabase, type Deleted } from "./database";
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
