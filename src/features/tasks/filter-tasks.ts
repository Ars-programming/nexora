import { addDays, parseISO } from "date-fns";
import { getTaskKey, isOverdue } from "@/lib/domain/task";
import {
  taskPriorities,
  taskStatuses,
  type Member,
  type Project,
  type Records,
  type Task,
} from "@/lib/schemas";
import { toDateString } from "@/lib/utils/dates";

/** A filter left empty matches everything. */
export type TaskFilters = {
  search?: string;
  status?: string;
  priority?: string;
  project?: string;
  /** Someone's ID, or "none". */
  assignee?: string;
  due?: string;
};

export const dueFilters = [
  { value: "overdue", label: "Overdue" },
  { value: "week", label: "Due this week" },
  { value: "none", label: "No due date" },
] as const;

export function filterTasks(
  tasks: Task[],
  filters: TaskFilters,
  { projects, today }: { projects: Records<Project>; today: string },
): Task[] {
  const search = filters.search?.trim().toLowerCase() ?? "";
  const weekEnd = toDateString(addDays(parseISO(today), 7));

  return tasks.filter((task) => {
    const project = projects[task.projectId];
    if (!project) return false;
    if (filters.status && task.status !== filters.status) return false;
    if (filters.priority && task.priority !== filters.priority) return false;
    if (filters.project && project.key.toLowerCase() !== filters.project) return false;
    if (filters.assignee && (task.assigneeId ?? "none") !== filters.assignee) return false;
    if (filters.due === "overdue" && !isOverdue(task, today)) return false;
    if (filters.due === "none" && task.dueDate !== null) return false;
    if (filters.due === "week") {
      const isSoon = task.dueDate !== null && task.dueDate >= today && task.dueDate <= weekEnd;
      if (!isSoon || task.status === "done") return false;
    }
    return `${getTaskKey(task, project)} ${task.title}`.toLowerCase().includes(search);
  });
}

export const taskSorts = ["title", "status", "priority", "project", "assignee", "due"] as const;
export type TaskSort = (typeof taskSorts)[number];

/** Reads "due", or "-due" for the other way round. */
export function parseSort(text: string): { sort: TaskSort; isDescending: boolean } {
  const isDescending = text.startsWith("-");
  const name = isDescending ? text.slice(1) : text;
  const sort = taskSorts.find((item) => item === name);
  return sort ? { sort, isDescending } : { sort: "due", isDescending: false };
}

export function sortTasks(
  tasks: Task[],
  text: string,
  { projects, members }: { projects: Records<Project>; members: Records<Member> },
): Task[] {
  const { sort, isDescending } = parseSort(text);
  const valueOf = (task: Task): string | number | null => {
    switch (sort) {
      case "title":
        return task.title;
      case "status":
        return taskStatuses.indexOf(task.status);
      case "priority":
        return taskPriorities.indexOf(task.priority);
      case "project":
        return projects[task.projectId]?.name ?? null;
      case "assignee":
        return task.assigneeId ? (members[task.assigneeId]?.name ?? null) : null;
      case "due":
        // Finished work is no longer due.
        return task.status === "done" ? null : task.dueDate;
    }
  };
  return tasks
    .map((task) => ({ task, value: valueOf(task) }))
    .sort((a, b) => {
      // Whatever has no value goes last, whichever way round.
      if (a.value === null || b.value === null) {
        return Number(a.value === null) - Number(b.value === null);
      }
      const order =
        typeof a.value === "number" && typeof b.value === "number"
          ? a.value - b.value
          : String(a.value).localeCompare(String(b.value));
      return isDescending ? -order : order;
    })
    .map(({ task }) => task);
}
