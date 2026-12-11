"use client";

import { CalendarClock, Mail, MailOpen, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { Avatar, IconButton, statusMeta } from "@/components/ui";
import { TaskLink } from "@/features/tasks/task-link";
import { attempt } from "@/lib/attempt";
import { deleteWithUndo } from "@/lib/delete-with-undo";
import { useNow, useToday } from "@/lib/hooks/use-now";
import type { Member, Notification, Task } from "@/lib/schemas";
import { cn } from "@/lib/utils/cn";
import { formatAgo, formatDue } from "@/lib/utils/format";
import {
  deleteNotification,
  setNotificationRead,
  useMemberRecords,
  useTaskRecords,
} from "@/stores";

type NotificationItemProps = {
  notification: Notification;
  /** Leaves out the buttons, for where there is little room. */
  isCompact?: boolean;
  onOpen?: () => void;
};

export function NotificationItem({
  notification,
  isCompact = false,
  onOpen,
}: NotificationItemProps) {
  const now = useNow();
  const today = useToday();
  const task = useTaskRecords()[notification.taskId];
  const members = useMemberRecords();
  const actor = notification.actorId ? members[notification.actorId] : undefined;
  if (!task) return null;

  const isUnread = notification.readAt === null;
  const open = () => {
    if (isUnread) void attempt(() => setNotificationRead(notification.id, true));
    onOpen?.();
  };

  return (
    <li
      className={cn(
        "relative flex items-start gap-3 rounded-sm px-3 py-3 transition-colors hover:bg-surface-2",
        isUnread && "bg-accent-soft/50 hover:bg-accent-soft",
      )}
    >
      {actor ? (
        <Avatar name={actor.name} size={isCompact ? "sm" : "md"} />
      ) : (
        <span
          className={cn(
            "grid shrink-0 place-items-center rounded-full bg-warning-soft text-warning-fg",
            isCompact ? "size-6" : "size-8",
          )}
        >
          <CalendarClock aria-hidden="true" className="size-4" />
        </span>
      )}
      <div className="min-w-0 flex-1">
        {/* The link covers the row, so the sentence around it is clickable too. */}
        <TaskLink
          task={task}
          onClick={open}
          className="text-pretty after:absolute after:inset-0 after:rounded-sm hover:no-underline"
        >
          {isUnread ? <span className="sr-only">Unread: </span> : null}
          {sentence(notification, task, actor, today)}
        </TaskLink>
        <p className="mt-0.5 text-sm text-fg-muted">
          <time dateTime={notification.createdAt}>{formatAgo(notification.createdAt, now)}</time>
        </p>
      </div>
      {isCompact ? null : (
        <div className="relative z-10 flex">
          <IconButton
            size="icon-sm"
            aria-label={`Mark as ${isUnread ? "read" : "unread"}: ${task.title}`}
            onClick={() => void attempt(() => setNotificationRead(notification.id, isUnread))}
          >
            {isUnread ? <MailOpen aria-hidden="true" /> : <Mail aria-hidden="true" />}
          </IconButton>
          <IconButton
            size="icon-sm"
            aria-label={`Delete notification: ${task.title}`}
            onClick={() =>
              void deleteWithUndo(async () => {
                await deleteNotification(notification.id);
                return { notifications: [notification] };
              }, "Notification deleted")
            }
          >
            <Trash2 aria-hidden="true" />
          </IconButton>
        </div>
      )}
    </li>
  );
}

function sentence(
  { type }: Notification,
  task: Task,
  actor: Member | undefined,
  today: string,
): ReactNode {
  const who = <strong className="font-medium">{actor?.name ?? "Someone"}</strong>;
  const what = <strong className="font-medium">{task.title}</strong>;
  switch (type) {
    case "assigned":
      return (
        <>
          {who} assigned you {what}
        </>
      );
    case "mentioned":
      return (
        <>
          {who} mentioned you in {what}
        </>
      );
    case "commented":
      return (
        <>
          {who} commented on {what}
        </>
      );
    case "status-changed":
      return (
        <>
          {who} moved {what}, now {statusMeta[task.status].label.toLowerCase()}
        </>
      );
    case "due-soon":
      return task.dueDate ? (
        <>
          {what}: {task.dueDate < today ? "was due" : "due"}{" "}
          {formatDue(task.dueDate, today).replace(/^T|^Y/, (letter) => letter.toLowerCase())}
        </>
      ) : (
        <>{what} no longer has a due date</>
      );
  }
}
