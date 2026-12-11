import type { Activity } from "@/lib/schemas";
import { nowTimestamp } from "@/lib/utils/dates";
import { createId } from "@/lib/utils/id";
import type { Transaction } from "./database";

/** Enough history for the feeds, without growing until storage is full. */
export const MAX_ACTIVITY = 400;

type Entry<T> = T extends Activity ? Omit<T, "id" | "actorId" | "createdAt"> : never;

/** Adds a line to the project's history. */
export function logActivity(tx: Transaction, entry: Entry<Activity>): void {
  tx.put("activity", {
    ...entry,
    id: createId(),
    actorId: tx.currentUserId,
    createdAt: nowTimestamp(),
  } as Activity);

  const records = tx.all("activity");
  if (records.length <= MAX_ACTIVITY) return;
  records
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .slice(0, records.length - MAX_ACTIVITY)
    .forEach(({ id }) => tx.remove("activity", id));
}
