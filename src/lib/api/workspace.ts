import { databaseSchema, type Database } from "@/lib/schemas";
import { getStorageNotice, resetDatabase } from "./database";
import { query, type RequestOptions } from "./request";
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
