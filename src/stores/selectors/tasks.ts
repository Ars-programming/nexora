import { byPosition, getColumn, isOverdue } from "@/lib/domain/task";
import {
  taskStatuses,
  type MemberId,
  type ProjectId,
  type Records,
  type Task,
  type TaskStatus,
} from "@/lib/schemas";

export function tasksInProject(tasks: Records<Task>, projectId: ProjectId): Task[] {
  return Object.values(tasks)
    .filter((task) => task.projectId === projectId)
    .sort(byPosition);
}

/** A project's board: every column, each in order. */
export function boardColumns(
  tasks: Records<Task>,
  projectId: ProjectId,
): Record<TaskStatus, Task[]> {
  const all = Object.values(tasks);
  return Object.fromEntries(
    taskStatuses.map((status) => [status, getColumn(all, projectId, status)]),
  ) as Record<TaskStatus, Task[]>;
}

/** Soonest first. */
export function tasksAssignedTo(tasks: Records<Task>, memberId: MemberId): Task[] {
  return Object.values(tasks)
    .filter((task) => task.assigneeId === memberId && task.status !== "done")
    .sort((a, b) => (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999"));
}

/** Most overdue first. */
export function overdueTasks(tasks: Records<Task>, today: string): Task[] {
  return Object.values(tasks)
    .filter((task) => isOverdue(task, today))
    .sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? ""));
}

export type Progress = { done: number; total: number; percent: number };

export function projectProgress(tasks: Records<Task>, projectId: ProjectId): Progress {
  const all = Object.values(tasks).filter((task) => task.projectId === projectId);
  const done = all.filter((task) => task.status === "done").length;
  return {
    done,
    total: all.length,
    percent: all.length === 0 ? 0 : Math.round((done / all.length) * 100),
  };
}

/** How many open tasks each person has. */
export function openTaskCounts(tasks: Records<Task>): ReadonlyMap<MemberId, number> {
  const counts = new Map<MemberId, number>();
  for (const task of Object.values(tasks)) {
    if (!task.assigneeId || task.status === "done") continue;
    counts.set(task.assigneeId, (counts.get(task.assigneeId) ?? 0) + 1);
  }
  return counts;
}
