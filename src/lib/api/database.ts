import {
  collectionNames,
  entitySchemas,
  type CollectionName,
  type Database,
  type Entities,
  type Records,
} from "@/lib/schemas";
import { ApiError, validate } from "./errors";
import {
  getStorage,
  loadSnapshot,
  saveSnapshot,
  seedSnapshot,
  STORAGE_KEY,
  type Snapshot,
  type StorageNotice,
} from "./storage";

/** Every record a write touched. */
export type ChangeSet = {
  [C in CollectionName]?: { upserted: Entities[C][]; removed: string[] };
};

/** Records that were deleted, kept so that they can be restored. */
export type Deleted = { readonly [C in CollectionName]?: readonly Entities[C][] };

let current: { snapshot: Snapshot; raw: string | null } | null = null;
let notice: StorageNotice | null = null;

function readRaw(): string | null {
  try {
    return getStorage()?.getItem(STORAGE_KEY) ?? null;
  } catch {
    return null;
  }
}

/** The latest data, including what another tab has saved since the last look. */
export function readDatabase(): Database {
  return latest().data;
}

export function getStorageNotice(): StorageNotice | null {
  return notice;
}

function latest(): Snapshot {
  if (!current || readRaw() !== current.raw) {
    const result = loadSnapshot(getStorage(), new Date());
    current = { snapshot: result.snapshot, raw: readRaw() };
    notice = result.notice;
  }
  return current.snapshot;
}

function commit(snapshot: Snapshot): void {
  const isSaved = saveSnapshot(getStorage(), snapshot);
  if (!isSaved) notice = "not-saved";
  else if (notice === "not-saved") notice = null;
  current = { snapshot, raw: readRaw() };
}

/** Runs a write. If it throws, nothing changes. */
export function transact<T>(write: (tx: Transaction) => T): { data: T; changes: ChangeSet } {
  const snapshot = latest();
  const tx = new Transaction(snapshot.data);
  const data = write(tx);
  const changes = tx.changes();
  if (Object.keys(changes).length > 0) {
    commit({ ...snapshot, data: tx.result(), modified: true });
  }
  return { data, changes };
}

/** Replaces everything with fresh demo data. */
export function resetDatabase(): Database {
  commit(seedSnapshot(new Date()));
  notice = getStorage() && readRaw() !== null ? null : "not-saved";
  return readDatabase();
}

/** Replaces everything with data from somewhere else. */
export function replaceDatabase(data: Database): Database {
  commit({ ...seedSnapshot(new Date()), data, modified: true });
  return readDatabase();
}

/** Forgets what is in memory, as closing the page would. */
export function closeDatabase(): void {
  current = null;
  notice = null;
}

type Draft = { [C in CollectionName]: Record<string, Entities[C]> };

export class Transaction {
  readonly currentUserId: Database["currentUserId"];
  readonly #original: Omit<Database, "currentUserId">;
  readonly #draft: Draft;
  readonly #touched = new Map<CollectionName, Set<string>>();

  constructor(db: Database) {
    const { currentUserId, ...collections } = db;
    this.currentUserId = currentUserId;
    this.#original = collections;
    // Copies the collections but shares the records, which are never edited in place.
    this.#draft = Object.fromEntries(
      collectionNames.map((name) => [name, { ...collections[name] }]),
    ) as Draft;
  }

  all<C extends CollectionName>(collection: C): Entities[C][] {
    return Object.values(this.#draft[collection]) as Entities[C][];
  }

  has(collection: CollectionName, id: string): boolean {
    return id in this.#draft[collection];
  }

  get<C extends CollectionName>(collection: C, id: string): Entities[C] {
    return getRecord(this.#draft[collection] as Records<Entities[C]>, id);
  }

  /** Adds or replaces a record. An invalid one is refused, so none is ever saved. */
  put<C extends CollectionName>(collection: C, record: Entities[C]): Entities[C] {
    const valid = validate(entitySchemas[collection], record) as Entities[C];
    (this.#draft[collection] as Record<string, Entities[C]>)[valid.id] = valid;
    this.#touch(collection, valid.id);
    return valid;
  }

  remove(collection: CollectionName, id: string): void {
    delete this.#draft[collection][id];
    this.#touch(collection, id);
  }

  changes(): ChangeSet {
    return Object.fromEntries(
      [...this.#touched].map(([collection, ids]) => {
        const records: Record<string, unknown> = this.#draft[collection];
        return [
          collection,
          {
            upserted: [...ids].filter((id) => id in records).map((id) => records[id]),
            removed: [...ids].filter((id) => !(id in records)),
          },
        ];
      }),
    ) as ChangeSet;
  }

  /** Every record removed so far, as it was. Passing this to `restore` brings them back. */
  removed(): Deleted {
    return Object.fromEntries(
      [...this.#touched].map(([collection, ids]) => {
        const before: Record<string, unknown> = this.#original[collection];
        return [
          collection,
          [...ids]
            .filter((id) => id in before && !this.has(collection, id))
            .map((id) => before[id]),
        ];
      }),
    ) as Deleted;
  }

  result(): Database {
    return { currentUserId: this.currentUserId, ...this.#draft };
  }

  #touch(collection: CollectionName, id: string): void {
    const ids = this.#touched.get(collection) ?? new Set();
    this.#touched.set(collection, ids.add(id));
  }
}

export function getRecord<T>(records: Records<T>, id: string): T {
  const record = Object.hasOwn(records, id) ? records[id] : undefined;
  if (record === undefined) throw new ApiError("not-found");
  return record;
}
