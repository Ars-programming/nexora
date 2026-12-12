"use client";

import { Trash2, X } from "lucide-react";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  IconButton,
  toast,
  type Option,
} from "@/components/ui";
import { updateTask, useMemberRecords, useProjectRecords } from "@/stores";
import type { MemberId, Task, TaskPriority, TaskStatus, UpdateTaskInput } from "@/lib/schemas";
import { plural } from "@/lib/utils/format";
import { deleteTasksWithUndo } from "./delete-tasks";
import { NOBODY, priorityOptions, statusOptions } from "./task-options";

async function updateAll(tasks: Task[], changes: UpdateTaskInput) {
  const results = await Promise.allSettled(tasks.map(({ id }) => updateTask(id, changes)));
  const failed = results.filter(({ status }) => status === "rejected").length;
  if (failed > 0) toast.error(`${plural(failed, "task")} couldn’t be changed.`);
  else toast.success(`${plural(tasks.length, "task")} updated`);
}

/** What can be done to several tasks at once. */
export function BulkBar({ tasks, onClear }: { tasks: Task[]; onClear: () => void }) {
  const projects = useProjectRecords();
  const members = useMemberRecords();
  // Only people who are on every one of the tasks' projects.
  const people = Object.values(members).filter(
    ({ id, deactivatedAt }) =>
      deactivatedAt === null &&
      tasks.every(({ projectId }) => projects[projectId]?.memberIds.includes(id)),
  );

  const bar = useLiftToasts();

  return (
    <div
      ref={bar}
      role="toolbar"
      aria-label="Selected tasks"
      className="fixed inset-x-3 bottom-20 z-30 mx-auto flex w-fit max-w-[calc(100%-1.5rem)] flex-wrap items-center gap-2 rounded-md border border-border-strong bg-surface-1 p-2 shadow-lg md:bottom-6"
    >
      <span role="status" className="px-2 font-medium tabular-nums">
        {tasks.length} selected
      </span>
      <BulkMenu
        label="Status"
        options={statusOptions}
        onChoose={(status) => void updateAll(tasks, { status: status as TaskStatus })}
      />
      <BulkMenu
        label="Priority"
        options={priorityOptions}
        onChoose={(priority) => void updateAll(tasks, { priority: priority as TaskPriority })}
      />
      <BulkMenu
        label="Assign"
        options={[
          { value: NOBODY, label: "Unassigned" },
          ...people.map(({ id, name }) => ({ value: id, label: name })),
        ]}
        onChoose={(id) =>
          void updateAll(tasks, { assigneeId: id === NOBODY ? null : (id as MemberId) })
        }
      />
      <Button
        size="sm"
        variant="danger"
        onClick={() => {
          onClear();
          void deleteTasksWithUndo(tasks.map(({ id }) => id));
        }}
      >
        <Trash2 aria-hidden="true" />
        Delete
      </Button>
      <IconButton size="icon-sm" aria-label="Clear selection" onClick={onClear}>
        <X aria-hidden="true" />
      </IconButton>
    </div>
  );
}

/** Keeps messages above the bar, so they never cover it. It can wrap to two rows. */
function useLiftToasts() {
  const bar = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const element = bar.current;
    if (!element) return;
    const root = document.documentElement;
    const lift = () => root.style.setProperty("--bulk-bar-space", `${element.offsetHeight + 8}px`);
    lift();
    const observer = new ResizeObserver(lift);
    observer.observe(element);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--bulk-bar-space");
    };
  }, []);
  return bar;
}

function BulkMenu({
  label,
  options,
  onChoose,
}: {
  label: ReactNode;
  options: Option[];
  onChoose: (value: string) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="sm" variant="secondary">
          {label}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top">
        {options.map((option) => (
          <DropdownMenuItem key={option.value} onSelect={() => onChoose(option.value)}>
            {option.icon}
            {option.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
