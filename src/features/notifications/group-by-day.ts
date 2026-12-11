import { parseISO } from "date-fns";
import type { Notification } from "@/lib/schemas";
import { toDateString } from "@/lib/utils/dates";

/** Keeps the order it is given. */
export function groupByDay(
  notifications: Notification[],
): { day: string; notifications: Notification[] }[] {
  const groups = new Map<string, Notification[]>();
  for (const notification of notifications) {
    // The viewer's day, which may not be the day it is in UTC.
    const day = toDateString(parseISO(notification.createdAt));
    groups.set(day, [...(groups.get(day) ?? []), notification]);
  }
  return [...groups].map(([day, items]) => ({ day, notifications: items }));
}
