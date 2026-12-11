"use client";

import { CalendarClock } from "lucide-react";
import { isOverdue } from "@/lib/domain/task";
import { useToday } from "@/lib/hooks/use-now";
import type { Task } from "@/lib/schemas";
import { cn } from "@/lib/utils/cn";
import { formatDue } from "@/lib/utils/format";

export function DueDate({ task, className }: { task: Task; className?: string }) {
  const today = useToday();
  if (!task.dueDate) return null;
  const isLate = isOverdue(task, today);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-sm whitespace-nowrap text-fg-muted tabular-nums",
        isLate && "font-medium text-danger-fg",
        className,
      )}
    >
      {isLate ? <CalendarClock aria-hidden="true" className="size-3.5" /> : null}
      <span className="sr-only">{isLate ? "Overdue: " : "Due "}</span>
      <time dateTime={task.dueDate}>{formatDue(task.dueDate, today)}</time>
    </span>
  );
}
