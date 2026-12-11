/*
 * Task rules. The mock API and the optimistic updates both call these, so what the
 * screen predicts is what the API does.
 */
import type {
  MemberId,
  MoveTaskInput,
  Project,
  ProjectId,
  Task,
  TaskId,
  TaskStatus,
  UpdateTaskInput,
} from "@/lib/schemas";
import type { createTaskSchema } from "@/lib/schemas";
import type { z } from "zod";
import { definedOnly } from "./defined-only";

const POSITION_GAP = 1024;
/** Below this, repeated halving could run out of floating-point precision. */
const SMALLEST_GAP = 0.001;

export function byPosition(a: Task, b: Task): number {
  // The ID breaks ties, so the order never depends on how records were stored.
  return a.position - b.position || a.id.localeCompare(b.id);
}

export function getColumn(tasks: Iterable<Task>, projectId: ProjectId, status: TaskStatus): Task[] {
  return [...tasks]
    .filter((task) => task.projectId === projectId && task.status === status)
    .sort(byPosition);
}

export function endPosition(
  tasks: Iterable<Task>,
  projectId: ProjectId,
  status: TaskStatus,
): number {
  return (getColumn(tasks, projectId, status).at(-1)?.position ?? 0) + POSITION_GAP;
}

export function getTaskKey(task: Task, project: Project): string {
  return `${project.key}-${task.number}`;
}

export function isOverdue(task: Task, today: string): boolean {
  return task.status !== "done" && task.dueDate !== null && task.dueDate < today;
}

export function buildTask(
  input: z.output<typeof createTaskSchema>,
  context: {
    id: TaskId;
    number: number;
    reporterId: MemberId;
    tasks: Iterable<Task>;
    now: string;
  },
): Task {
  const { id, number, reporterId, tasks, now } = context;
  return {
    ...input,
    id,
    number,
    reporterId,
    position: endPosition(tasks, input.projectId, input.status),
    version: 1,
    createdAt: now,
    updatedAt: now,
    completedAt: input.status === "done" ? now : null,
  };
}

/** Applies an edit. A new status sends the task to the end of that column. */
export function patchTask(
  task: Task,
  patch: UpdateTaskInput,
  context: { tasks: Iterable<Task>; now: string },
): Task {
  const next = { ...task, ...definedOnly(patch) } as Task;
  if (next.status !== task.status) {
    next.position = endPosition(context.tasks, task.projectId, next.status);
  }
  return finish(task, next, context.now);
}

/** Moves a task on the board. Returns every task that changes, usually just the one. */
export function moveTask(
  task: Task,
  { status, beforeId }: MoveTaskInput,
  context: { tasks: Iterable<Task>; now: string },
): Task[] {
  if (beforeId === task.id) return [];

  const column = getColumn(context.tasks, task.projectId, status).filter(
    ({ id }) => id !== task.id,
  );
  const found = beforeId === null ? -1 : column.findIndex(({ id }) => id === beforeId);
  const index = found === -1 ? column.length : found;

  const below = column[index]?.position;
  const above = column[index - 1]?.position ?? (below === undefined ? 0 : below - POSITION_GAP * 2);
  const position = below === undefined ? above + POSITION_GAP : (above + below) / 2;

  if (below === undefined || below - above >= SMALLEST_GAP * 2) {
    return [finish(task, { ...task, status, position }, context.now)];
  }

  // No room left between the neighbors, so space the whole column out again.
  return column
    .toSpliced(index, 0, task)
    .map((item, order) =>
      finish(item, { ...item, status, position: (order + 1) * POSITION_GAP }, context.now),
    );
}

function finish(previous: Task, next: Task, now: string): Task {
  return {
    ...next,
    version: previous.version + 1,
    updatedAt: now,
    completedAt: next.status === "done" ? (previous.completedAt ?? now) : null,
  };
}
