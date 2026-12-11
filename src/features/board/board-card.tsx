"use client";

import { useSortable } from "@dnd-kit/sortable";
import { GripVertical, ListChecks, MessageSquare } from "lucide-react";
import type { KeyboardEvent } from "react";
import { Avatar, IconButton, PriorityIcon, priorityMeta } from "@/components/ui";
import { ProjectDot } from "@/features/projects/project-badges";
import { DueDate } from "@/features/tasks/due-date";
import { TaskActions } from "@/features/tasks/task-actions";
import { TaskLabel } from "@/features/tasks/task-label";
import { TaskLink } from "@/features/tasks/task-link";
import { getTaskKey } from "@/lib/domain/task";
import type { Task, TaskStatus } from "@/lib/schemas";
import { cn } from "@/lib/utils/cn";
import { useCommentCounts, useMember, useProject } from "@/stores";

type BoardCardProps = {
  task: Task;
  /** The column it is shown in. During a drag, the task itself may still say another. */
  status: TaskStatus;
  isHeld: boolean;
  onGrip: () => void;
  onGripKeyDown: (event: KeyboardEvent) => void;
};

export function BoardCard({ task, status, isHeld, onGrip, onGripKeyDown }: BoardCardProps) {
  const project = useProject(task.projectId);
  const { setNodeRef, listeners, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: { status },
  });
  if (!project) return null;
  const key = getTaskKey(task, project);

  return (
    <article
      ref={setNodeRef}
      aria-label={`${key}: ${task.title}`}
      style={{
        transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
        transition,
      }}
      className={cn(
        "group relative cursor-grab touch-manipulation rounded-md border border-border bg-surface-1 p-3 shadow-sm transition-colors select-none hover:border-border-strong",
        isDragging && "opacity-40",
        isHeld && "border-accent shadow-md ring-2 ring-accent",
      )}
      {...listeners}
    >
      <div
        className={cn(
          "absolute top-1.5 right-1.5 z-10 flex rounded-sm bg-surface-1 transition-opacity",
          !isHeld &&
            "pointer-fine:opacity-0 pointer-fine:group-focus-within:opacity-100 pointer-fine:group-hover:opacity-100",
        )}
      >
        <IconButton
          id={`grip-${task.id}`}
          size="icon-sm"
          aria-label={`Move ${key} with the keyboard`}
          aria-describedby="grip-help"
          aria-pressed={isHeld}
          className="max-md:hidden"
          onClick={onGrip}
          onKeyDown={onGripKeyDown}
        >
          <GripVertical aria-hidden="true" />
        </IconButton>
        <TaskActions task={task} />
      </div>
      <CardFace task={task} isLink />
    </article>
  );
}

/** What a card looks like, whether on the board or under the pointer. */
export function CardFace({ task, isLink = false }: { task: Task; isLink?: boolean }) {
  const project = useProject(task.projectId);
  const assignee = useMember(task.assigneeId);
  const comments = useCommentCounts().get(task.id) ?? 0;
  if (!project) return null;

  const done = task.subtasks.filter((subtask) => subtask.done).length;
  return (
    <>
      <p className="flex items-center gap-2 text-meta text-fg-subtle">
        <ProjectDot color={project.color} className="size-2" />
        {getTaskKey(task, project)}
      </p>
      <h3 className="mt-1.5 text-base font-medium text-pretty">
        {isLink ? (
          <TaskLink
            task={task}
            draggable={false}
            className="outline-none after:absolute after:inset-0 after:rounded-md focus-visible:after:outline-2 focus-visible:after:outline-ring"
          />
        ) : (
          task.title
        )}
      </h3>
      {task.labels.length > 0 ? (
        <div className="mt-2 flex flex-wrap gap-1">
          {task.labels.slice(0, 2).map((label) => (
            <TaskLabel key={label} label={label} />
          ))}
        </div>
      ) : null}
      <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-sm text-fg-muted tabular-nums">
        <PriorityIcon priority={task.priority} />
        <span className="sr-only">{priorityMeta[task.priority].label} priority</span>
        <DueDate task={task} />
        {task.subtasks.length > 0 ? (
          <span className="inline-flex items-center gap-1">
            <ListChecks aria-hidden="true" className="size-3.5" />
            {done}/{task.subtasks.length}
            <span className="sr-only"> subtasks done</span>
          </span>
        ) : null}
        {comments > 0 ? (
          <span className="inline-flex items-center gap-1">
            <MessageSquare aria-hidden="true" className="size-3.5" />
            {comments}
            <span className="sr-only"> comments</span>
          </span>
        ) : null}
        {assignee ? <Avatar name={assignee.name} size="xs" className="ml-auto" /> : null}
      </div>
    </>
  );
}
