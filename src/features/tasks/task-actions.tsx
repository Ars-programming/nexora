"use client";

import { ArrowRightLeft, Ellipsis, Link2, Trash2, UserRoundCheck } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  IconButton,
  statusMeta,
  toast,
} from "@/components/ui";
import { attempt } from "@/lib/attempt";
import { getTaskKey } from "@/lib/domain/task";
import { projectPath } from "@/lib/routes";
import { taskStatuses, type Task } from "@/lib/schemas";
import { moveTask, updateTask, useCurrentMember, useProject } from "@/stores";
import { deleteTasksWithUndo } from "./delete-tasks";

type TaskActionsProps = {
  task: Task;
  /** Runs as the task goes, so that whatever shows it can close first. */
  onDelete?: () => void;
  className?: string;
};

export function TaskActions({ task, onDelete, className }: TaskActionsProps) {
  const project = useProject(task.projectId);
  const me = useCurrentMember();
  if (!project) return null;
  const key = getTaskKey(task, project);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}${projectPath(project)}?task=${key}`,
      );
      toast.success("Link copied");
    } catch {
      toast.error("Your browser didn’t allow copying.");
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton size="icon-sm" aria-label={`Actions for ${key}`} className={className}>
          <Ellipsis aria-hidden="true" />
        </IconButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <ArrowRightLeft aria-hidden="true" />
            Move to
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            {taskStatuses.map((status) => (
              <DropdownMenuCheckboxItem
                key={status}
                checked={status === task.status}
                onSelect={() => {
                  if (status === task.status) return;
                  void attempt(() => moveTask(task.id, { status, beforeId: null }));
                }}
              >
                {statusMeta[status].label}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        {me && task.assigneeId !== me.id && project.memberIds.includes(me.id) ? (
          <DropdownMenuItem
            onSelect={() => void attempt(() => updateTask(task.id, { assigneeId: me.id }))}
          >
            <UserRoundCheck aria-hidden="true" />
            Assign to me
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuItem onSelect={() => void copyLink()}>
          <Link2 aria-hidden="true" />
          Copy link
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          tone="danger"
          onSelect={() => {
            onDelete?.();
            void deleteTasksWithUndo([task.id]);
          }}
        >
          <Trash2 aria-hidden="true" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
