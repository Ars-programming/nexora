import { cn } from "@/lib/utils/cn";
import { Badge, type BadgeTone } from "./badge";

export const taskStatuses = ["backlog", "todo", "in-progress", "in-review", "done"] as const;
export type TaskStatus = (typeof taskStatuses)[number];

export const taskPriorities = ["urgent", "high", "medium", "low"] as const;
export type TaskPriority = (typeof taskPriorities)[number];

const statusMeta: Record<TaskStatus, { label: string; tone: BadgeTone }> = {
  backlog: { label: "Backlog", tone: "neutral" },
  todo: { label: "To do", tone: "neutral" },
  "in-progress": { label: "In progress", tone: "accent" },
  "in-review": { label: "In review", tone: "warning" },
  done: { label: "Done", tone: "success" },
};

const priorityMeta: Record<TaskPriority, { label: string; bars: number; className: string }> = {
  urgent: { label: "Urgent", bars: 4, className: "text-priority-urgent" },
  high: { label: "High", bars: 3, className: "text-priority-high" },
  medium: { label: "Medium", bars: 2, className: "text-priority-medium" },
  low: { label: "Low", bars: 1, className: "text-priority-low" },
};

const irisRings: Record<TaskStatus, { r: number; width: number; dash?: string }> = {
  backlog: { r: 6, width: 1.5, dash: "2 1.77" },
  todo: { r: 6, width: 1.5 },
  "in-progress": { r: 5, width: 3.5 },
  "in-review": { r: 4, width: 5.5 },
  done: { r: 3.375, width: 6.75 },
};

/**
 * Nexora's status mark: an iris that closes as work moves forward. The pupil shrinks from
 * an open ring (to do) to a solid disc (done), so status reads by shape as well as color.
 */
export function StatusIcon({ status, className }: { status: TaskStatus; className?: string }) {
  const { r, width, dash } = irisRings[status];
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={cn("size-3.5 shrink-0", className)}
    >
      <circle
        cx="8"
        cy="8"
        r={r}
        stroke="currentColor"
        strokeWidth={width}
        strokeDasharray={dash}
      />
      {status === "done" ? (
        <path
          d="m5.3 8.2 1.9 1.9 3.5-3.9"
          stroke="var(--success-soft)"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}
    </svg>
  );
}

/** Four slanted strokes that echo the diagonal of the N in the logo. */
export function PriorityIcon({
  priority,
  className,
}: {
  priority: TaskPriority;
  className?: string;
}) {
  const { bars, className: color } = priorityMeta[priority];
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={cn("size-4 shrink-0", color, className)}
    >
      {[0, 1, 2, 3].map((bar) => (
        <path
          key={bar}
          d={`M${1.5 + bar * 3.4} ${9.5 - bar * 2}L${3.5 + bar * 3.4} 14`}
          stroke="currentColor"
          strokeOpacity={bar < bars ? 1 : 0.25}
          strokeWidth="2"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}

export function StatusBadge({ status }: { status: TaskStatus }) {
  const { label, tone } = statusMeta[status];
  return (
    <Badge tone={tone}>
      <StatusIcon status={status} />
      {label}
    </Badge>
  );
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return (
    <span
      data-slot="priority"
      className="inline-flex items-center gap-1.5 align-middle text-sm text-fg"
    >
      <PriorityIcon priority={priority} />
      {priorityMeta[priority].label}
    </span>
  );
}
