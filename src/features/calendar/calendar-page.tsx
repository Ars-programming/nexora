"use client";

import {
  DndContext,
  DragOverlay,
  MouseSensor,
  pointerWithin,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { format, isSameMonth, parseISO } from "date-fns";
import { CalendarX, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { SelectFilter } from "@/components/layout/filters";
import { PageHeader } from "@/components/layout/page-header";
import {
  Avatar,
  Button,
  EmptyState,
  IconButton,
  Popover,
  PopoverContent,
  PopoverTrigger,
  toast,
} from "@/components/ui";
import { ProjectDot } from "@/features/projects/project-badges";
import { filterTasks } from "@/features/tasks/filter-tasks";
import { TaskLink } from "@/features/tasks/task-link";
import { NOBODY } from "@/features/tasks/task-options";
import { attempt } from "@/lib/attempt";
import { isOverdue } from "@/lib/domain/task";
import { useToday } from "@/lib/hooks/use-now";
import { setQuery, useQuery } from "@/lib/hooks/use-query";
import type { Task, TaskId } from "@/lib/schemas";
import { cn } from "@/lib/utils/cn";
import { formatDay } from "@/lib/utils/format";
import {
  openDialog,
  updateTask,
  useActiveProjects,
  useActiveTasks,
  useMember,
  useProject,
  useProjectRecords,
  useTaskRecords,
  useTeam,
} from "@/stores";
import { formatPeriod, parseDay, reschedule, shift, visibleDays, type CalendarView } from "./dates";

/** How many tasks fit in a day of the month view. */
const DAY_LIMIT = 3;

export function CalendarPage() {
  const today = useToday();
  const view: CalendarView = useQuery("view") === "week" ? "week" : "month";
  const day = parseDay(useQuery("date"), today);
  const projectKey = useQuery("project");
  const assignee = useQuery("assignee");

  const projects = useProjectRecords();
  const activeProjects = useActiveProjects();
  const team = useTeam();
  const tasks = useActiveTasks();

  const byDay = useMemo(() => {
    const result = new Map<string, Task[]>();
    const shown = filterTasks(tasks, { project: projectKey, assignee }, { projects, today });
    for (const task of shown) {
      if (!task.dueDate) continue;
      result.set(task.dueDate, [...(result.get(task.dueDate) ?? []), task]);
    }
    return result;
  }, [tasks, projectKey, assignee, projects, today]);

  const days = visibleDays(day, view);
  const goTo = (next: string) => setQuery({ date: next === today ? null : next });
  const filteredProject = activeProjects.find(({ key }) => key.toLowerCase() === projectKey);
  const addTask = (dueDate: string) =>
    openDialog({ type: "task", dueDate, projectId: filteredProject?.id });

  return (
    <>
      <PageHeader
        title="Calendar"
        description={
          <>
            When every task is due.
            <span className="max-md:hidden"> Drag a task to another day to reschedule it.</span>
          </>
        }
        actions={
          <Button onClick={() => addTask(today)}>
            <Plus aria-hidden="true" />
            New task
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1 max-sm:w-full">
          <IconButton aria-label={`Previous ${view}`} onClick={() => goTo(shift(day, view, -1))}>
            <ChevronLeft aria-hidden="true" />
          </IconButton>
          <IconButton aria-label={`Next ${view}`} onClick={() => goTo(shift(day, view, 1))}>
            <ChevronRight aria-hidden="true" />
          </IconButton>
          <h2 aria-live="polite" className="mx-2 text-lg font-semibold max-sm:flex-1">
            {formatPeriod(day, view)}
          </h2>
          <Button variant="secondary" size="sm" onClick={() => goTo(today)}>
            Today
          </Button>
        </div>
        <div className="flex flex-1 flex-wrap items-center gap-2 sm:justify-end">
          <SelectFilter
            label="Project"
            param="project"
            all="Any project"
            options={activeProjects.map(({ key, name }) => ({
              value: key.toLowerCase(),
              label: name,
            }))}
          />
          <SelectFilter
            label="Assignee"
            param="assignee"
            all="Anyone"
            options={[
              { value: NOBODY, label: "Unassigned" },
              ...team.map(({ id, name }) => ({ value: id as string, label: name })),
            ]}
          />
          <div role="group" aria-label="View" className="flex gap-1">
            {(["month", "week"] as const).map((item) => (
              <Button
                key={item}
                variant={item === view ? "secondary" : "ghost"}
                aria-pressed={item === view}
                onClick={() => setQuery({ view: item === "month" ? null : item })}
              >
                {item === "month" ? "Month" : "Week"}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-md:hidden">
        <Grid days={days} byDay={byDay} view={view} month={day} onAdd={addTask} />
      </div>
      <div className="md:hidden">
        <Agenda
          days={days.filter(
            (item) => view === "week" || isSameMonth(parseISO(item), parseISO(day)),
          )}
          byDay={byDay}
        />
      </div>
    </>
  );
}

type GridProps = {
  days: string[];
  byDay: ReadonlyMap<string, Task[]>;
  view: CalendarView;
  /** Any day in the month on show. */
  month: string;
  onAdd: (day: string) => void;
};

function Grid({ days, byDay, view, month, onAdd }: GridProps) {
  const today = useToday();
  const tasks = useTaskRecords();
  const [draggedId, setDraggedId] = useState<TaskId | null>(null);
  const dragged = draggedId ? tasks[draggedId] : undefined;

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
  );

  const onDragEnd = async ({ active, over }: DragEndEvent) => {
    setDraggedId(null);
    const task = tasks[active.id as TaskId];
    if (!task || !over || over.id === task.dueDate) return;

    const day = String(over.id);
    const before = { startDate: task.startDate, dueDate: task.dueDate };
    if (!(await attempt(() => updateTask(task.id, reschedule(task, day))))) return;
    toast.success(`Now due ${formatDay(day, today)}`, {
      action: {
        label: "Undo",
        onClick: () => void attempt(() => updateTask(task.id, before)),
      },
    });
  };

  return (
    <DndContext
      id="calendar"
      sensors={sensors}
      collisionDetection={pointerWithin}
      accessibility={{
        // A task's due date can be changed with the keyboard by opening it.
        announcements: {
          onDragStart: () => undefined,
          onDragOver: () => undefined,
          onDragEnd: () => undefined,
          onDragCancel: () => undefined,
        },
      }}
      onDragStart={({ active }) => setDraggedId(active.id as TaskId)}
      onDragEnd={(event) => void onDragEnd(event)}
      onDragCancel={() => setDraggedId(null)}
    >
      <div className="overflow-hidden rounded-md border border-border bg-border shadow-sm">
        <div aria-hidden="true" className="grid grid-cols-7 bg-surface-2">
          {days.slice(0, 7).map((day) => (
            <span key={day} className="px-2 py-2 text-sm font-medium text-fg-muted">
              {format(parseISO(day), "EEE")}
            </span>
          ))}
        </div>
        <ol className="grid grid-cols-7 gap-px border-t border-border">
          {days.map((day) => (
            <Day
              key={day}
              day={day}
              tasks={byDay.get(day) ?? []}
              view={view}
              isOutside={view === "month" && day.slice(0, 7) !== month.slice(0, 7)}
              isToday={day === today}
              onAdd={() => onAdd(day)}
            />
          ))}
        </ol>
      </div>
      {createPortal(
        <DragOverlay dropAnimation={null}>
          {dragged ? (
            <div className="cursor-grabbing rounded-sm shadow-lg ring-1 ring-accent">
              <Chip task={dragged} isRoomy={view === "week"} />
            </div>
          ) : null}
        </DragOverlay>,
        document.body,
      )}
    </DndContext>
  );
}

type DayProps = {
  day: string;
  tasks: Task[];
  view: CalendarView;
  isOutside: boolean;
  isToday: boolean;
  onAdd: () => void;
};

function Day({ day, tasks, view, isOutside, isToday, onAdd }: DayProps) {
  const { setNodeRef, isOver } = useDroppable({ id: day });
  const date = parseISO(day);
  const name = format(date, "EEEE, MMMM d");
  // A single hidden task might as well be shown.
  const limit = view === "week" || tasks.length <= DAY_LIMIT + 1 ? tasks.length : DAY_LIMIT;
  const hidden = tasks.length - limit;

  return (
    <li
      ref={setNodeRef}
      aria-label={name}
      aria-current={isToday ? "date" : undefined}
      className={cn(
        "group min-w-0 bg-surface-1 p-1.5",
        view === "month" ? "min-h-32" : "min-h-[60dvh]",
        isOutside && "bg-background",
        isOver && "bg-accent-soft",
      )}
    >
      <div className="mb-1 flex items-center justify-between">
        <span
          className={cn(
            "grid size-6 place-items-center rounded-full text-sm text-fg-muted tabular-nums",
            isOutside && "text-fg-subtle",
            isToday && "bg-accent font-semibold text-fg-on-accent",
          )}
        >
          {format(date, "d")}
        </span>
        <button
          type="button"
          aria-label={`Add a task due ${name}`}
          className="grid size-6 cursor-pointer place-items-center rounded-sm text-fg-muted transition-opacity hover:bg-surface-2 hover:text-fg pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 pointer-fine:focus-visible:opacity-100"
          onClick={onAdd}
        >
          <Plus aria-hidden="true" className="size-4" />
        </button>
      </div>
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-1">
        {tasks.slice(0, limit).map((task) => (
          <li key={task.id}>
            <DraggableChip task={task} isRoomy={view === "week"} />
          </li>
        ))}
      </ul>
      {hidden > 0 ? (
        <Popover>
          <PopoverTrigger className="mt-1 w-full cursor-pointer rounded-sm px-1.5 py-1 text-left text-xs font-medium text-fg-muted hover:bg-surface-2 hover:text-fg">
            {hidden} more<span className="sr-only"> on {name}</span>
          </PopoverTrigger>
          <PopoverContent aria-label={name}>
            <p className="mb-3 font-medium">{name}</p>
            <ul className="grid grid-cols-[minmax(0,1fr)] gap-1.5">
              {tasks.map((task) => (
                <li key={task.id}>
                  <Chip task={task} isRoomy />
                </li>
              ))}
            </ul>
          </PopoverContent>
        </Popover>
      ) : null}
    </li>
  );
}

function DraggableChip({ task, isRoomy }: { task: Task; isRoomy: boolean }) {
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: task.id });
  return (
    <div
      ref={setNodeRef}
      className={cn("cursor-grab touch-manipulation select-none", isDragging && "opacity-40")}
      {...listeners}
    >
      <Chip task={task} isRoomy={isRoomy} />
    </div>
  );
}

function Chip({ task, isRoomy }: { task: Task; isRoomy: boolean }) {
  const today = useToday();
  const project = useProject(task.projectId);
  const assignee = useMember(task.assigneeId);
  if (!project) return null;
  return (
    <TaskLink
      task={task}
      draggable={false}
      className={cn(
        "flex gap-1.5 rounded-sm border border-border bg-surface-2 px-1.5 text-xs transition-colors hover:border-border-strong hover:no-underline",
        isRoomy ? "items-start py-1.5" : "h-6 items-center",
        isOverdue(task, today) && "border-danger text-danger-fg",
        task.status === "done" && "text-fg-subtle line-through",
      )}
    >
      <ProjectDot color={project.color} className={cn("size-2", isRoomy && "mt-1")} />
      <span className={cn("min-w-0 flex-1", !isRoomy && "truncate")}>{task.title}</span>
      {isRoomy && assignee ? <Avatar name={assignee.name} size="xs" /> : null}
    </TaskLink>
  );
}

/** A list of days for small screens, where a grid would be too small to read. */
function Agenda({ days, byDay }: { days: string[]; byDay: ReadonlyMap<string, Task[]> }) {
  const today = useToday();
  const busy = days.filter((day) => byDay.has(day));
  if (busy.length === 0) {
    return (
      <EmptyState
        icon={<CalendarX />}
        title="Nothing is due"
        description="Look at another time, or add a task with a due date."
      />
    );
  }
  return (
    <ol className="grid gap-5">
      {busy.map((day) => (
        <li key={day}>
          <h3 className={cn("mb-2 text-sm font-medium", day === today && "text-accent-fg")}>
            {day === today ? "Today, " : ""}
            {format(parseISO(day), "EEEE, MMMM d")}
          </h3>
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-2">
            {byDay.get(day)?.map((task) => (
              <li key={task.id}>
                <AgendaItem task={task} />
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}

function AgendaItem({ task }: { task: Task }) {
  const project = useProject(task.projectId);
  const assignee = useMember(task.assigneeId);
  if (!project) return null;
  return (
    <TaskLink
      task={task}
      className="flex items-center gap-3 rounded-md border border-border bg-surface-1 p-3 shadow-sm hover:no-underline"
    >
      <ProjectDot color={project.color} />
      <span className="min-w-0 flex-1">
        <span
          className={cn(
            "block font-medium",
            task.status === "done" && "text-fg-subtle line-through",
          )}
        >
          {task.title}
        </span>
        <span className="block truncate text-sm text-fg-muted">{project.name}</span>
      </span>
      {assignee ? <Avatar name={assignee.name} size="sm" /> : null}
    </TaskLink>
  );
}
