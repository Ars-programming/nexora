import type { TaskStatus } from "@/lib/schemas";

export const weeklyColors = { completed: "var(--chart-1)", created: "var(--chart-2)" };

export const workloadColors = { onTime: "var(--chart-1)", overdue: "var(--chart-3)" };

export const statusColors: Record<TaskStatus, string> = {
  backlog: "var(--border-strong)",
  todo: "var(--chart-5)",
  "in-progress": "var(--chart-1)",
  "in-review": "var(--chart-3)",
  done: "var(--chart-6)",
};
