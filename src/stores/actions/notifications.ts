import { api } from "@/lib/api";
import type { NotificationId } from "@/lib/schemas";
import { nowTimestamp } from "@/lib/utils/dates";
import { dropRecords, editRecord } from "../lib/collection";
import { runMutation } from "../lib/mutation";
import { requireRecord } from "../lib/read";

const key = "notifications";

export async function setNotificationRead(id: NotificationId, isRead: boolean): Promise<void> {
  requireRecord("notifications", id);
  const readAt = isRead ? nowTimestamp() : null;
  await runMutation({
    key,
    optimistic: [
      {
        collection: "notifications",
        apply: editRecord(id, (item) => ({ ...item, readAt: readAt && (item.readAt ?? readAt) })),
      },
    ],
    request: () => api.notifications.setRead(id, isRead),
  });
}

export async function markAllNotificationsRead(): Promise<void> {
  const readAt = nowTimestamp();
  await runMutation({
    key,
    optimistic: [
      {
        collection: "notifications",
        apply: (records) =>
          Object.fromEntries(
            Object.entries(records).map(([id, item]) => [
              id,
              item.readAt ? item : { ...item, readAt },
            ]),
          ),
      },
    ],
    request: () => api.notifications.markAllRead(),
  });
}

export async function deleteNotification(id: NotificationId): Promise<void> {
  requireRecord("notifications", id);
  await runMutation({
    key,
    optimistic: [{ collection: "notifications", apply: dropRecords((item) => item.id === id) }],
    request: () => api.notifications.remove(id),
  });
}
