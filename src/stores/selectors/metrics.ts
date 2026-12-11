import { addDays, addWeeks, startOfWeek } from "date-fns";
import { isOverdue } from "@/lib/domain/task";
import {
  taskStatuses,
  type Member,
  type MemberId,
  type Task,
  type TaskStatus,
} from "@/lib/schemas";
import { toDateString } from "@/lib/utils/dates";

export type Week = {
  /** The Monday it starts on. */
  start: string;
  created: number;
  completed: number;
};

/** Tasks created and completed in each of the last few weeks. This week is last. */
export function weeklyTasks(tasks: Task[], now: Date, weeks = 8): Week[] {
  const thisWeek = startOfWeek(now, { weekStartsOn: 1 });
  return Array.from({ length: weeks }, (_, index) => {
    const start = addWeeks(thisWeek, index - weeks + 1);
    const end = addWeeks(start, 1);
    const isWithin = (timestamp: string | null) => {
      const time = timestamp ? Date.parse(timestamp) : NaN;
      return time >= start.getTime() && time < end.getTime();
    };
    return {
      start: toDateString(start),
      created: tasks.filter((task) => isWithin(task.createdAt)).length,
      completed: tasks.filter((task) => isWithin(task.completedAt)).length,
    };
  });
}

export function statusCounts(tasks: Task[]): { status: TaskStatus; count: number }[] {
  return taskStatuses.map((status) => ({
    status,
    count: tasks.filter((task) => task.status === status).length,
  }));
}

export type Workload = { member: Member; open: number; overdue: number };

/** Open tasks for each person, busiest first. */
export function workloads(tasks: Task[], members: Member[], today: string): Workload[] {
  const result = new Map<MemberId, Workload>(
    members.map((member) => [member.id, { member, open: 0, overdue: 0 }]),
  );
  for (const task of tasks) {
    const workload = task.assigneeId ? result.get(task.assigneeId) : undefined;
    if (!workload || task.status === "done") continue;
    workload.open += 1;
    if (isOverdue(task, today)) workload.overdue += 1;
  }
  return [...result.values()].sort(
    (a, b) => b.open - a.open || a.member.name.localeCompare(b.member.name),
  );
}

/** Open tasks due within some days, including any already overdue. Soonest first. */
export function dueWithin(tasks: Task[], today: string, days: number): Task[] {
  const limit = toDateString(addDays(new Date(`${today}T00:00`), days));
  return tasks
    .filter((task) => task.status !== "done" && task.dueDate !== null && task.dueDate <= limit)
    .sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? ""));
}
