import { z } from "zod";
import { createSeed } from "@/data/seed";
import { databaseSchema, dateSchema, findBrokenReferences, type Database } from "@/lib/schemas";
import { toDateString } from "@/lib/utils/dates";
import { daysBetween, shiftDates } from "./shift-dates";

export const STORAGE_KEY = "nexora:workspace";
/** Data that could not be read is moved here instead of being thrown away. */
export const BACKUP_KEY = "nexora:workspace:backup";
/** Raise this, and add a migration, whenever a change to the schemas breaks saved data. */
export const STORAGE_VERSION = 1;

/** Upgrades saved data by one version. The key is the version it starts from. */
export type Migrations = Record<number, (data: unknown) => unknown>;

const migrations: Migrations = {};

/** Something the person should know about how their data was loaded or saved. */
export type StorageNotice =
  /** The saved data was damaged or from a newer app, so the demo data is back. */
  | "recovered"
  /** The browser will not save, so changes last until the page closes. */
  | "not-saved";

const envelopeSchema = z.object({
  version: z.int().positive(),
  /** The day the demo data was generated. */
  seededOn: dateSchema,
  /** Whether anything has changed since then. */
  modified: z.boolean(),
  data: z.unknown(),
});

export type Snapshot = {
  data: Database;
  seededOn: string;
  modified: boolean;
};

export type LoadResult = { snapshot: Snapshot; notice: StorageNotice | null };

/** Null on the server, and in browsers that block storage. */
export function getStorage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function seedSnapshot(now: Date): Snapshot {
  return { data: createSeed(now), seededOn: toDateString(now), modified: false };
}

/** Never throws: whatever is in storage, it returns usable data. */
export function loadSnapshot(
  storage: Storage | null,
  now: Date,
  options: { version: number; migrations: Migrations } = { version: STORAGE_VERSION, migrations },
): LoadResult {
  let raw: string | null = null;
  try {
    raw = storage?.getItem(STORAGE_KEY) ?? null;
  } catch {
    // Blocked. Saving will report it.
  }

  if (raw !== null) {
    const saved = parseSnapshot(raw, options);
    const today = toDateString(now);
    if (saved && saved.seededOn === today) return { snapshot: saved, notice: null };
    // Changed demo data from another day keeps the changes, with every date moved to match.
    if (saved?.modified) {
      const days = daysBetween(saved.seededOn, today);
      const snapshot = { ...saved, data: shiftDates(saved.data, days), seededOn: today };
      saveSnapshot(storage, snapshot, options.version);
      return { snapshot, notice: null };
    }
    // Untouched demo data from another day is regenerated, so its dates stay current.
    if (!saved) {
      backUp(storage, raw);
      const snapshot = seedSnapshot(now);
      saveSnapshot(storage, snapshot, options.version);
      return { snapshot, notice: "recovered" };
    }
  }

  const snapshot = seedSnapshot(now);
  const isSaved = saveSnapshot(storage, snapshot, options.version);
  return { snapshot, notice: isSaved ? null : "not-saved" };
}

/** Returns whether it worked. Storage can be full, or blocked by the browser. */
export function saveSnapshot(
  storage: Storage | null,
  snapshot: Snapshot,
  version = STORAGE_VERSION,
): boolean {
  try {
    if (!storage) return false;
    storage.setItem(STORAGE_KEY, JSON.stringify({ version, ...snapshot }));
    return true;
  } catch {
    return false;
  }
}

function backUp(storage: Storage | null, raw: string): void {
  try {
    storage?.setItem(BACKUP_KEY, raw);
  } catch {
    // No room for a backup. Recovering matters more.
  }
}

function parseSnapshot(
  raw: string,
  { version, migrations }: { version: number; migrations: Migrations },
): Snapshot | null {
  try {
    const envelope = envelopeSchema.parse(JSON.parse(raw));
    if (envelope.version > version) return null;

    let data = envelope.data;
    for (let from = envelope.version; from < version; from += 1) {
      const migrate = migrations[from];
      if (!migrate) return null;
      data = migrate(data);
    }

    const db = databaseSchema.parse(data);
    if (findBrokenReferences(db).length > 0) return null;
    return { data: db, seededOn: envelope.seededOn, modified: envelope.modified };
  } catch {
    return null;
  }
}
