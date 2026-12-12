import type { z } from "zod";
import type { Database } from "@/lib/schemas";
import { readDatabase, transact, type ChangeSet, type Transaction } from "./database";
import { ApiError, toApiError } from "./errors";
import { simulateNetwork, type Operation } from "./simulation";

export type RequestOptions = {
  signal?: AbortSignal;
  /** Skips the pretend wait. Planned and random failures still happen. */
  immediate?: boolean;
};

/** What a write returns: its result, and every record it touched. */
export type Mutation<T> = { data: T; changes: ChangeSet };

/** A read. The response is checked against its schema. */
export async function query<S extends z.ZodType>(
  operation: Operation,
  schema: S,
  read: (db: Database) => unknown,
  { signal, immediate }: RequestOptions = {},
): Promise<z.output<S>> {
  await simulateNetwork(operation, signal, { immediate });
  try {
    const result = schema.safeParse(read(readDatabase()));
    if (!result.success) throw new ApiError("server", { cause: result.error });
    return result.data;
  } catch (error) {
    throw toApiError(error);
  }
}

/** A write. Records are checked as they are stored. */
export async function mutate<T>(
  operation: Operation,
  write: (tx: Transaction) => T,
  { signal }: RequestOptions = {},
): Promise<Mutation<T>> {
  await simulateNetwork(operation, signal);
  try {
    return transact(write);
  } catch (error) {
    throw toApiError(error);
  }
}

/** Refuses an edit based on an old version of a record. */
export function checkVersion(record: { version: number }, expected: number | undefined): void {
  if (expected !== undefined && expected !== record.version) throw new ApiError("conflict");
}
