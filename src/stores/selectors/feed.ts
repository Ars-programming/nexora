import type { Activity, Comment, Notification, ProjectId, Records, TaskId } from "@/lib/schemas";

const newestFirst = (a: { createdAt: string }, b: { createdAt: string }) =>
  b.createdAt.localeCompare(a.createdAt);

/** Oldest first, like a conversation. */
export function commentsOnTask(comments: Records<Comment>, taskId: TaskId): Comment[] {
  return Object.values(comments)
    .filter((comment) => comment.taskId === taskId)
    .sort((a, b) => newestFirst(b, a));
}

export function sortedNotifications(notifications: Records<Notification>): Notification[] {
  return Object.values(notifications).sort(newestFirst);
}

export function unreadCount(notifications: Records<Notification>): number {
  return Object.values(notifications).filter(({ readAt }) => readAt === null).length;
}

export function recentActivity(
  activity: Records<Activity>,
  { projectId, limit = 20 }: { projectId?: ProjectId; limit?: number } = {},
): Activity[] {
  return Object.values(activity)
    .filter((record) => !projectId || record.projectId === projectId)
    .sort(newestFirst)
    .slice(0, limit);
}
