import { taskLabelName } from "@/lib/domain/labels";
import type { TaskLabel as Label } from "@/lib/schemas";

export function TaskLabel({ label }: { label: Label }) {
  return (
    <span className="inline-flex h-5 items-center rounded-full border border-border px-2 text-xs text-fg-muted">
      {taskLabelName(label)}
    </span>
  );
}
