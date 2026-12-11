"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { ChevronsLeft, ChevronsRight, Plus } from "lucide-react";
import { useState, type KeyboardEvent } from "react";
import { Button, IconButton, Input, StatusIcon, statusMeta } from "@/components/ui";
import { attempt } from "@/lib/attempt";
import type { Project, Task, TaskId, TaskStatus } from "@/lib/schemas";
import { cn } from "@/lib/utils/cn";
import { plural } from "@/lib/utils/format";
import { createTask, openDialog } from "@/stores";
import { BoardCard } from "./board-card";

type BoardColumnProps = {
  status: TaskStatus;
  tasks: Task[];
  project: Project | null;
  isCollapsed: boolean;
  onCollapse: (isCollapsed: boolean) => void;
  /** The card being moved with the keyboard. */
  heldId: TaskId | null;
  onGrip: (id: TaskId) => void;
  onGripKeyDown: (id: TaskId, event: KeyboardEvent) => void;
};

export function BoardColumn({
  status,
  tasks,
  project,
  isCollapsed,
  onCollapse,
  heldId,
  onGrip,
  onGripKeyDown,
}: BoardColumnProps) {
  const { label } = statusMeta[status];
  const { setNodeRef, isOver } = useDroppable({ id: `column-${status}`, data: { status } });

  if (isCollapsed) {
    return (
      <section
        ref={setNodeRef}
        id={`column-${status}`}
        aria-label={label}
        className={cn(
          "flex w-11 shrink-0 snap-start flex-col items-center gap-3 rounded-md bg-surface-2 py-2",
          isOver && "outline-2 outline-accent",
        )}
      >
        <IconButton size="icon-sm" aria-label={`Expand ${label}`} onClick={() => onCollapse(false)}>
          <ChevronsRight aria-hidden="true" />
        </IconButton>
        <span className="text-sm text-fg-muted tabular-nums">{tasks.length}</span>
        <h2 className="text-sm font-medium [writing-mode:vertical-rl]">{label}</h2>
      </section>
    );
  }

  return (
    <section
      ref={setNodeRef}
      id={`column-${status}`}
      aria-label={label}
      className="flex max-h-[calc(100dvh-15rem)] min-h-72 w-[85%] shrink-0 snap-start flex-col rounded-md bg-surface-2 sm:w-72 xl:w-auto xl:min-w-53 xl:flex-1 xl:basis-0"
    >
      <header className="flex items-center gap-2 py-2 pr-2 pl-3">
        <StatusIcon status={status} className="text-fg-muted" />
        <h2 className="font-medium">{label}</h2>
        <span className="text-sm text-fg-muted tabular-nums">
          {tasks.length}
          <span className="sr-only"> {plural(tasks.length, "task").split(" ")[1]}</span>
        </span>
        <IconButton
          size="icon-sm"
          aria-label={`Collapse ${label}`}
          className="ml-auto"
          onClick={() => onCollapse(true)}
        >
          <ChevronsLeft aria-hidden="true" />
        </IconButton>
      </header>

      <SortableContext items={tasks.map(({ id }) => id)} strategy={verticalListSortingStrategy}>
        <ul className="relative grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] content-start gap-2 overflow-y-auto px-2 pb-1">
          {tasks.map((task) => (
            <li key={task.id}>
              <BoardCard
                task={task}
                status={status}
                isHeld={heldId === task.id}
                onGrip={() => onGrip(task.id)}
                onGripKeyDown={(event) => onGripKeyDown(task.id, event)}
              />
            </li>
          ))}
          {tasks.length === 0 ? (
            <li className="rounded-sm border border-dashed border-border-strong px-3 py-8 text-center text-sm text-fg-muted">
              Nothing here
            </li>
          ) : null}
        </ul>
      </SortableContext>

      <QuickAdd status={status} project={project} />
    </section>
  );
}

function QuickAdd({ status, project }: { status: TaskStatus; project: Project | null }) {
  const [title, setTitle] = useState<string | null>(null);

  if (title === null || !project) {
    return (
      <div className="p-2">
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start"
          // With every project on the board, it has to be chosen first.
          onClick={() => (project ? setTitle("") : openDialog({ type: "task", status }))}
        >
          <Plus aria-hidden="true" />
          Add task
          <span className="sr-only"> to {statusMeta[status].label}</span>
        </Button>
      </div>
    );
  }

  return (
    <form
      className="p-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (!title.trim()) return;
        // Ready for the next one at once. The title comes back if saving fails.
        setTitle("");
        void attempt(() => createTask({ title, status, projectId: project.id })).then((isSaved) => {
          if (!isSaved) setTitle(title);
        });
      }}
    >
      <Input
        autoFocus
        aria-label={`New task in ${statusMeta[status].label}`}
        placeholder="Title, then Enter"
        value={title}
        maxLength={160}
        onChange={(event) => setTitle(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") setTitle(null);
        }}
        onBlur={() => {
          if (!title.trim()) setTitle(null);
        }}
      />
    </form>
  );
}
