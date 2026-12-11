import { CircleCheck, CirclePause, OctagonAlert, TriangleAlert } from "lucide-react";
import { Badge, type BadgeTone } from "@/components/ui";
import { colorOf, projectHealthLabels, projectStatusLabels } from "@/lib/domain/labels";
import type { Project, ProjectColor, ProjectHealth, ProjectStatus } from "@/lib/schemas";
import { cn } from "@/lib/utils/cn";

const statusTones: Record<ProjectStatus, BadgeTone> = {
  planning: "info",
  active: "accent",
  "on-hold": "neutral",
  completed: "success",
};

const healthMeta: Record<ProjectHealth, { icon: typeof CircleCheck; className: string }> = {
  "on-track": { icon: CircleCheck, className: "text-success-fg" },
  "at-risk": { icon: TriangleAlert, className: "text-warning-fg" },
  "off-track": { icon: OctagonAlert, className: "text-danger-fg" },
};

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  return <Badge tone={statusTones[status]}>{projectStatusLabels[status]}</Badge>;
}

/** Health only means something while there is work left to do. */
export function ProjectHealthLabel({ project }: { project: Project }) {
  if (project.status === "completed" || project.archived) return null;
  if (project.status === "on-hold") {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm text-fg-muted">
        <CirclePause aria-hidden="true" className="size-4" />
        Paused
      </span>
    );
  }
  const { icon: Icon, className } = healthMeta[project.health];
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-sm", className)}>
      <Icon aria-hidden="true" className="size-4" />
      {projectHealthLabels[project.health]}
    </span>
  );
}

export function ProjectDot({ color, className }: { color: ProjectColor; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("size-2.5 shrink-0 rounded-full", className)}
      style={{ backgroundColor: colorOf({ color }) }}
    />
  );
}
