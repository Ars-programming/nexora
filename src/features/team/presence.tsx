import { availabilityLabels } from "@/lib/domain/labels";
import type { Availability } from "@/lib/schemas";
import { cn } from "@/lib/utils/cn";

const colors: Record<Availability, string> = {
  online: "bg-success",
  away: "bg-warning",
  offline: "bg-border-strong",
};

export function Presence({ availability }: { availability: Availability }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-fg-muted">
      <span aria-hidden="true" className={cn("size-2 rounded-full", colors[availability])} />
      {availabilityLabels[availability]}
    </span>
  );
}
