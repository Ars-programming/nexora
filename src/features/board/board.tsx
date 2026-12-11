"use client";

import {
  closestCenter,
  DndContext,
  DragOverlay,
  MouseSensor,
  pointerWithin,
  rectIntersection,
  TouchSensor,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
} from "@dnd-kit/core";
import { useEffect, useMemo, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { ClearFilters, SearchFilter, SelectFilter } from "@/components/layout/filters";
import { StatusIcon, statusMeta } from "@/components/ui";
import { filterTasks } from "@/features/tasks/filter-tasks";
import { NOBODY, priorityOptions } from "@/features/tasks/task-options";
import { attempt } from "@/lib/attempt";
import { useToday } from "@/lib/hooks/use-now";
import { useQuery } from "@/lib/hooks/use-query";
import { taskStatuses, type Project, type Task, type TaskId, type TaskStatus } from "@/lib/schemas";
import { cn } from "@/lib/utils/cn";
import {
  moveTask,
  updatePreferences,
  usePreferencesStore,
  useProjectRecords,
  useTeam,
} from "@/stores";
import { BoardColumn } from "./board-column";
import { CardFace } from "./board-card";
import { findPlace, moveCard, placeAfterKey, toColumns, type Columns } from "./columns";

const filterParams = ["q", "assignee", "priority"];

export function BoardFilters() {
  const team = useTeam();
  const [searchKey, setSearchKey] = useState(0);
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      <SearchFilter key={searchKey} label="Search tasks" />
      <SelectFilter
        label="Assignee"
        param="assignee"
        all="Anyone"
        options={[
          { value: NOBODY, label: "Unassigned" },
          ...team.map(({ id, name }) => ({ value: id as string, label: name })),
        ]}
      />
      <SelectFilter
        label="Priority"
        param="priority"
        all="Any priority"
        options={priorityOptions}
      />
      <ClearFilters params={filterParams} onClear={() => setSearchKey((key) => key + 1)} />
    </div>
  );
}

export function useFilteredTasks(tasks: Task[]): Task[] {
  const today = useToday();
  const projects = useProjectRecords();
  const search = useQuery("q");
  const assignee = useQuery("assignee");
  const priority = useQuery("priority");
  return useMemo(
    () => filterTasks(tasks, { search, assignee, priority }, { projects, today }),
    [tasks, search, assignee, priority, projects, today],
  );
}

/** The card closest to the pointer, in the column it's over. */
const findTarget: CollisionDetection = (args) => {
  const pointed = pointerWithin(args);
  const hits = pointed.length > 0 ? pointed : rectIntersection(args);
  const isColumn = (container: { id: unknown }) => String(container.id).startsWith("column-");
  const column = hits.find(isColumn);
  if (!column) return hits;

  const status = String(column.id).replace("column-", "");
  const cards = args.droppableContainers.filter(
    (container) => !isColumn(container) && container.data.current?.status === status,
  );
  return cards.length > 0 ? closestCenter({ ...args, droppableContainers: cards }) : [column];
};

function focusGrip(id: TaskId): HTMLElement | null {
  const grip = document.getElementById(`grip-${id}`);
  if (document.activeElement !== grip) grip?.focus({ preventScroll: true });
  return grip;
}

/** A card on the move, and where the cards would be if it were let go now. */
type Draft = { id: TaskId; columns: Columns; isKeyboard: boolean };

type BoardProps = {
  /** In the order they should appear. */
  tasks: Task[];
  /** Null when the board shows every project. */
  project: Project | null;
};

export function Board({ tasks, project }: BoardProps) {
  const collapsed = usePreferencesStore((state) => state.collapsedColumns);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [announcement, setAnnouncement] = useState("");

  const byId = useMemo(() => new Map(tasks.map((task) => [task.id, task])), [tasks]);
  const saved = useMemo(() => toColumns(tasks), [tasks]);
  const columns = draft?.columns ?? saved;
  const open = taskStatuses.filter((status) => !collapsed.includes(status));

  // A long press starts a drag on a touch screen, so that a swipe still scrolls.
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
  );

  const drop = (id: TaskId, next: Columns) => {
    setDraft(null);
    const task = byId.get(id);
    const place = findPlace(next, id);
    const before = findPlace(saved, id);
    if (!task || !place) return;
    if (place.status === before?.status && place.index === before.index) return;

    // Order only means something within a project.
    const beforeId =
      next[place.status]
        .slice(place.index + 1)
        .find((other) => byId.get(other)?.projectId === task.projectId) ?? null;
    void attempt(() => moveTask(id, { status: place.status, beforeId }));
  };

  // ---- Pointer

  const onDragOver = ({ active, over }: DragOverEvent) => {
    const status = over?.data.current?.status as TaskStatus | undefined;
    if (!over || !status) return;
    setDraft((current) => {
      if (!current) return current;
      const id = active.id as TaskId;
      // Within a column, the cards make room by themselves until the drop.
      if (findPlace(current.columns, id)?.status === status) return current;
      const overIndex = current.columns[status].indexOf(over.id as TaskId);
      const top = active.rect.current.translated?.top ?? 0;
      const isBelow = top > over.rect.top + over.rect.height / 2;
      const index =
        overIndex === -1 ? current.columns[status].length : overIndex + (isBelow ? 1 : 0);
      return { ...current, columns: moveCard(current.columns, id, { status, index }) };
    });
  };

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!draft) return;
    const id = active.id as TaskId;
    const place = findPlace(draft.columns, id);
    const overIndex = place && over ? draft.columns[place.status].indexOf(over.id as TaskId) : -1;
    drop(
      id,
      place && overIndex !== -1
        ? moveCard(draft.columns, id, { status: place.status, index: overIndex })
        : draft.columns,
    );
  };

  // ---- Keyboard

  const describe = (next: Columns, id: TaskId) => {
    const place = findPlace(next, id);
    if (!place) return "";
    const { label } = statusMeta[place.status];
    return `${label}, position ${place.index + 1} of ${next[place.status].length}.`;
  };

  const onGrip = (id: TaskId) => {
    const title = byId.get(id)?.title ?? "Task";
    if (draft?.id === id && draft.isKeyboard) {
      setAnnouncement(`${title} dropped. ${describe(draft.columns, id)}`);
      drop(id, draft.columns);
    } else {
      setDraft({ id, columns: saved, isKeyboard: true });
      setAnnouncement(
        `${title} picked up. ${describe(saved, id)} Use the arrow keys to move it, Enter to drop it, or Escape to cancel.`,
      );
    }
  };

  const onGripKeyDown = (id: TaskId, event: KeyboardEvent) => {
    if (draft?.id !== id || !draft.isKeyboard) return;
    if (event.key === "Escape" || event.key === "Tab") {
      if (event.key === "Escape") {
        event.preventDefault();
        // The card goes back to its column as a new element, so the focus has to follow it.
        requestAnimationFrame(() => focusGrip(id));
      }
      setDraft(null);
      setAnnouncement(`Move canceled. ${describe(saved, id)}`);
    } else if (event.key.startsWith("Arrow")) {
      event.preventDefault();
      const place = placeAfterKey(draft.columns, id, event.key, open);
      if (!place) return;
      const next = moveCard(draft.columns, id, place);
      setDraft({ ...draft, columns: next });
      setAnnouncement(describe(next, id));
    }
  };

  // Moving to another column makes a new element, so the focus has to follow it there.
  const heldId = draft?.isKeyboard ? draft.id : null;
  useEffect(() => {
    if (!heldId) return;
    const grip = focusGrip(heldId);
    grip?.closest("article")?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [heldId, columns]);

  const dragged = draft && !draft.isKeyboard ? byId.get(draft.id) : undefined;

  return (
    <>
      <p aria-live="assertive" className="sr-only">
        {announcement}
      </p>
      <p id="grip-help" className="sr-only">
        Press Enter to pick the task up, the arrow keys to move it, and Enter again to drop it.
      </p>

      <nav aria-label="Columns" className="mb-3 flex gap-1.5 overflow-x-auto pb-1 md:hidden">
        {taskStatuses.map((status) => (
          <button
            key={status}
            type="button"
            className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-full border border-border bg-surface-1 px-3 text-sm"
            onClick={() =>
              document
                .getElementById(`column-${status}`)
                ?.scrollIntoView({ inline: "start", block: "nearest", behavior: "smooth" })
            }
          >
            <StatusIcon status={status} />
            {statusMeta[status].label}
            <span className="text-fg-subtle tabular-nums">{columns[status].length}</span>
          </button>
        ))}
      </nav>

      <DndContext
        id="board"
        sensors={sensors}
        collisionDetection={findTarget}
        // The keyboard has its own way to move cards, which speaks for itself.
        accessibility={{
          announcements: {
            onDragStart: () => undefined,
            onDragOver: () => undefined,
            onDragEnd: () => undefined,
            onDragCancel: () => undefined,
          },
        }}
        onDragStart={({ active }) =>
          setDraft({ id: active.id as TaskId, columns: saved, isKeyboard: false })
        }
        onDragOver={onDragOver}
        onDragEnd={onDragEnd}
        onDragCancel={() => setDraft(null)}
      >
        <div
          className={cn(
            "relative -mx-4 flex gap-3 overflow-x-auto px-4 pb-3 md:-mx-1 md:px-1",
            !draft && "max-md:snap-x max-md:snap-mandatory max-md:scroll-px-4",
          )}
        >
          {taskStatuses.map((status) => (
            <BoardColumn
              key={status}
              status={status}
              tasks={columns[status].flatMap((id) => byId.get(id) ?? [])}
              project={project}
              isCollapsed={collapsed.includes(status)}
              onCollapse={(isCollapsed) =>
                updatePreferences({
                  collapsedColumns: isCollapsed
                    ? [...collapsed, status]
                    : collapsed.filter((item) => item !== status),
                })
              }
              heldId={heldId}
              onGrip={onGrip}
              onGripKeyDown={onGripKeyDown}
            />
          ))}
        </div>
        {createPortal(
          <DragOverlay dropAnimation={null}>
            {dragged ? (
              <div className="rotate-2 cursor-grabbing rounded-md border border-accent bg-surface-1 p-3 shadow-lg">
                <CardFace task={dragged} />
              </div>
            ) : null}
          </DragOverlay>,
          document.body,
        )}
      </DndContext>
    </>
  );
}
