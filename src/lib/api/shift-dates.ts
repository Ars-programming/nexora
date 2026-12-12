import { addDays, differenceInCalendarDays, parseISO } from "date-fns";
import type { Database } from "@/lib/schemas";
import { toDateString } from "@/lib/utils/dates";

/** Every field that holds a day or a moment. Other text is never touched. */
const dateFields = new Set([
  "startDate",
  "dueDate",
  "createdAt",
  "updatedAt",
  "completedAt",
  "editedAt",
  "joinedAt",
  "deactivatedAt",
  "readAt",
]);

/** Whole days from one day to another, both written as yyyy-MM-dd. */
export function daysBetween(from: string, to: string): number {
  return differenceInCalendarDays(parseISO(to), parseISO(from));
}

/**
 * Moves every date forward by whole days, keeping the gaps between them. Demo data that was
 * changed on an earlier day then still reads "due tomorrow" and "2 hours ago" where it did.
 */
export function shiftDates(db: Database, days: number): Database {
  if (days === 0) return db;
  const shift = (value: unknown): unknown => {
    if (typeof value !== "string") return value;
    if (value.length === 10) return toDateString(addDays(parseISO(value), days));
    return new Date(Date.parse(value) + days * 86_400_000).toISOString();
  };
  const shiftRecord = <T extends object>(record: T): T =>
    Object.fromEntries(
      Object.entries(record).map(([key, value]) => [
        key,
        dateFields.has(key) ? shift(value) : value,
      ]),
    ) as T;
  const shiftAll = <T extends object>(records: Record<string, T>) =>
    Object.fromEntries(Object.entries(records).map(([id, record]) => [id, shiftRecord(record)]));

  return {
    currentUserId: db.currentUserId,
    projects: shiftAll(db.projects),
    tasks: shiftAll(db.tasks),
    members: shiftAll(db.members),
    comments: shiftAll(db.comments),
    notifications: shiftAll(db.notifications),
    activity: shiftAll(db.activity),
  } as Database;
}
