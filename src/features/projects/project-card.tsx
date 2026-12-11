"use client";

import Link from "next/link";
import { AvatarGroup, Card, Progress } from "@/components/ui";
import { useToday } from "@/lib/hooks/use-now";
import { projectPath } from "@/lib/routes";
import type { Project } from "@/lib/schemas";
import { formatDay, plural } from "@/lib/utils/format";
import { useMemberRecords, useProjectProgress } from "@/stores";
import { ProjectActions } from "./project-actions";
import { ProjectDot, ProjectHealthLabel, ProjectStatusBadge } from "./project-badges";

export function ProjectCard({ project }: { project: Project }) {
  const today = useToday();
  const members = useMemberRecords();
  const { done, total, percent } = useProjectProgress(project.id);
  const people = project.memberIds.flatMap((id) => members[id] ?? []);

  return (
    <Card interactive className="flex h-full flex-col p-(--card-padding)">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 text-meta text-fg-subtle">
            <ProjectDot color={project.color} />
            {project.key}
          </p>
          <h2 className="mt-1.5 text-md font-semibold tracking-tight">
            <Link
              href={projectPath(project)}
              data-slot="card-link"
              className="outline-none after:absolute after:inset-0 after:rounded-md"
            >
              {project.name}
            </Link>
          </h2>
        </div>
        {/* Above the link that covers the card. */}
        <div className="relative z-10 -mt-1 -mr-1.5">
          <ProjectActions project={project} />
        </div>
      </div>

      <p className="mt-2 line-clamp-2 text-sm text-pretty text-fg-muted">{project.description}</p>

      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
        <ProjectStatusBadge status={project.status} />
        <ProjectHealthLabel project={project} />
      </div>

      <div className="mt-auto pt-5">
        <div className="mb-2 flex justify-between text-sm text-fg-muted tabular-nums">
          <span>
            {done} of {plural(total, "task")}
          </span>
          <span>{percent}%</span>
        </div>
        <Progress value={percent} aria-label={`${project.name} progress`} />
        <div className="mt-4 flex items-center justify-between">
          <AvatarGroup label="Members" people={people} size="sm" />
          <span className="text-sm text-fg-muted">
            Due <time dateTime={project.dueDate}>{formatDay(project.dueDate, today)}</time>
          </span>
        </div>
      </div>
    </Card>
  );
}
