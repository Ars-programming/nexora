import { create, type StoreApi, type UseBoundStore } from "zustand";
import type { Records } from "@/lib/schemas";

/** A change on screen that the API has not confirmed yet. */
export type PendingChange<T> = {
  id: string;
  apply: (records: Records<T>) => Records<T>;
};

/**
 * Confirmed records, plus the changes still in flight. The screen shows one applied to the
 * other. To undo a failed change, drop it from the list: every other change stays in place.
 */
export type CollectionState<T> = {
  confirmed: Records<T>;
  pending: readonly PendingChange<T>[];
};

export type CollectionStore<T> = UseBoundStore<StoreApi<CollectionState<T>>>;

export function createCollectionStore<T>(): CollectionStore<T> {
  return create<CollectionState<T>>(() => ({ confirmed: {}, pending: [] }));
}

const cache = new WeakMap<object, unknown>();

/** What the screen should show. Returns the same object until something changes. */
export function selectRecords<T>(state: CollectionState<T>): Records<T> {
  if (state.pending.length === 0) return state.confirmed;

  let records = cache.get(state) as Records<T> | undefined;
  if (!records) {
    records = state.pending.reduce((result, change) => change.apply(result), state.confirmed);
    cache.set(state, records);
  }
  return records;
}

export function selectRecord<T>(id: string | null | undefined) {
  return (state: CollectionState<T>): T | undefined => {
    if (!id) return undefined;
    const records = selectRecords(state);
    return Object.hasOwn(records, id) ? records[id] : undefined;
  };
}

// Building blocks for optimistic changes. Each leaves the records alone if its target is gone.

export function putRecord<T extends { id: string }>(record: T) {
  return (records: Records<T>): Records<T> => ({ ...records, [record.id]: record });
}

export function editRecord<T>(id: string, edit: (record: T, records: Records<T>) => T) {
  return (records: Records<T>): Records<T> => {
    const record = records[id];
    return record === undefined ? records : { ...records, [id]: edit(record, records) };
  };
}

export function dropRecords<T>(matches: (record: T) => boolean) {
  return (records: Records<T>): Records<T> =>
    Object.fromEntries(Object.entries(records).filter(([, record]) => !matches(record)));
}
