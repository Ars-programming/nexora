import { z } from "zod";
import { notificationSchema, type Notification, type NotificationId } from "@/lib/schemas";
import { nowTimestamp } from "@/lib/utils/dates";
import { mutate, query, type Mutation, type RequestOptions } from "./request";

/** The signed-in user's, newest first. */
export function list(options?: RequestOptions): Promise<Notification[]> {
  return query(
    "notifications.list",
    z.array(notificationSchema),
    (db) =>
      Object.values(db.notifications)
        .filter(({ recipientId }) => recipientId === db.currentUserId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    options,
  );
}

export function setRead(
  id: NotificationId,
  isRead: boolean,
  options?: RequestOptions,
): Promise<Mutation<Notification>> {
  return mutate(
    "notifications.setRead",
    (tx) => {
      const notification = tx.get("notifications", id);
      const readAt = isRead ? (notification.readAt ?? nowTimestamp()) : null;
      return tx.put("notifications", { ...notification, readAt });
    },
    options,
  );
}

/** Returns how many were unread. */
export function markAllRead(options?: RequestOptions): Promise<Mutation<number>> {
  return mutate(
    "notifications.markAllRead",
    (tx) => {
      const readAt = nowTimestamp();
      const unread = tx
        .all("notifications")
        .filter((item) => item.recipientId === tx.currentUserId && item.readAt === null);
      for (const notification of unread) tx.put("notifications", { ...notification, readAt });
      return unread.length;
    },
    options,
  );
}

export function remove(id: NotificationId, options?: RequestOptions): Promise<Mutation<null>> {
  return mutate(
    "notifications.remove",
    (tx) => {
      tx.remove("notifications", tx.get("notifications", id).id);
      return null;
    },
    options,
  );
}
