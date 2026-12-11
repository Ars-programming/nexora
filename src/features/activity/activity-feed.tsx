"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Avatar, statusMeta } from "@/components/ui";
import { TaskLink } from "@/features/tasks/task-link";
import { useNow } from "@/lib/hooks/use-now";
import { projectPath } from "@/lib/routes";
import type { Activity } from "@/lib/schemas";
import { formatAgo } from "@/lib/utils/format";
import { useMemberRecords, useProjectRecords, useTaskRecords } from "@/stores";

// Underlined all the time, since they sit inside sentences.
const linkStyles =
  "rounded-sm text-fg underline decoration-border-strong underline-offset-4 hover:decoration-fg";

export function ActivityFeed({ records }: { records: Activity[] }) {
  if (records.length === 0) return <p className="text-fg-muted">Nothing has happened yet.</p>;
  return (
    <ol className="grid gap-4">
      {records.map((record) => (
        <ActivityItem key={record.id} record={record} />
      ))}
    </ol>
  );
}

function ActivityItem({ record }: { record: Activity }) {
  const now = useNow();
  const actor = useMemberRecords()[record.actorId];
  const sentence = useSentence(record);
  return (
    <li className="flex gap-3">
      <Avatar name={actor?.name ?? "Someone"} size="sm" className="mt-0.5" />
      <div className="min-w-0 text-base">
        <p className="text-pretty text-fg-muted">
          <span className="font-medium text-fg">{actor?.name ?? "Someone"}</span> {sentence}
        </p>
        <time dateTime={record.createdAt} className="text-sm text-fg-subtle">
          {formatAgo(record.createdAt, now)}
        </time>
      </div>
    </li>
  );
}

function useSentence(record: Activity): ReactNode {
  const tasks = useTaskRecords();
  const project = useProjectRecords()[record.projectId];
  const members = useMemberRecords();

  const task = "taskId" in record ? tasks[record.taskId] : undefined;
  const taskLink = task ? <TaskLink task={task} className={linkStyles} /> : "a task";
  const projectLink = project ? (
    <Link href={projectPath(project)} className={linkStyles}>
      {project.name}
    </Link>
  ) : (
    "a project"
  );

  switch (record.type) {
    case "project-created":
      return <>created {projectLink}</>;
    case "project-updated":
      return <>updated {projectLink}</>;
    case "task-created":
      return <>added {taskLink}</>;
    case "task-commented":
      return <>commented on {taskLink}</>;
    case "task-moved":
      return (
        <>
          moved {taskLink} to {statusMeta[record.to].label}
        </>
      );
    case "task-assigned":
      return record.assigneeId ? (
        <>
          assigned {taskLink} to {members[record.assigneeId]?.name ?? "someone"}
        </>
      ) : (
        <>unassigned {taskLink}</>
      );
    case "task-deleted":
      return <>deleted “{record.title}”</>;
  }
}
