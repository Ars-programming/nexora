import { toApiError, type ChangeSet, type Mutation } from "@/lib/api";
import { collectionNames, type CollectionName, type Entities, type Records } from "@/lib/schemas";
import { createId } from "@/lib/utils/id";
import { collectionStores } from "../collections";
import type { CollectionStore } from "./collection";
import { Queue } from "./queue";

export const queue = new Queue();

/** What to show in one collection while the API is working. */
export type OptimisticChange = {
  [C in CollectionName]: {
    collection: C;
    apply: (records: Records<Entities[C]>) => Records<Entities[C]>;
  };
}[CollectionName];

type MutationOptions<T> = {
  /** Work with the same key is sent in order. */
  key: string;
  optimistic?: OptimisticChange[];
  request: () => Promise<Mutation<T>>;
  /** Runs after a conflict, to fetch what the record looks like now. */
  onConflict?: () => Promise<void>;
};

/**
 * Shows a change at once, sends it, then either keeps what the API returned or takes the change
 * back. Rejects with an ApiError when it fails, so the caller can say so.
 */
export async function runMutation<T>({
  key,
  optimistic = [],
  request,
  onConflict,
}: MutationOptions<T>): Promise<T> {
  const id = createId();
  for (const change of optimistic) addPending(id, change);

  return queue.run(key, async () => {
    try {
      const { data, changes } = await request();
      settlePending(id, changes);
      return data;
    } catch (cause) {
      const error = toApiError(cause);
      settlePending(id);
      // Still inside the queue, so the next change in line starts from corrected data.
      if (error.code === "conflict") await onConflict?.();
      throw error;
    }
  });
}

function addPending(id: string, { collection, apply }: OptimisticChange): void {
  // TypeScript can't see that the collection and its change always belong together.
  const store = collectionStores[collection] as CollectionStore<unknown>;
  const change = { id, apply: apply as (records: Records<unknown>) => Records<unknown> };
  store.setState((state) => ({ pending: [...state.pending, change] }));
}

/** Drops a pending change and saves what the API confirmed, in one update. */
function settlePending(id: string, changes: ChangeSet = {}): void {
  for (const name of collectionNames) {
    const store = collectionStores[name] as CollectionStore<unknown>;
    const { pending } = store.getState();
    const change = changes[name];
    const isPending = pending.some((item) => item.id === id);
    if (!isPending && !change) continue;

    store.setState((state) => ({
      pending: isPending ? state.pending.filter((item) => item.id !== id) : state.pending,
      confirmed: change ? mergeChange(state.confirmed, change) : state.confirmed,
    }));
  }
}

function mergeChange(
  records: Records<unknown>,
  { upserted, removed }: { upserted: readonly { id: string }[]; removed: readonly string[] },
): Records<unknown> {
  const next = { ...records };
  for (const record of upserted) next[record.id] = record;
  for (const id of removed) delete next[id];
  return next;
}
