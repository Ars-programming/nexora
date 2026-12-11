"use client";

import Link from "next/link";
import {
  Avatar,
  Progress,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";
import { useToday } from "@/lib/hooks/use-now";
import { projectPath } from "@/lib/routes";
import type { Project } from "@/lib/schemas";
import { formatDay } from "@/lib/utils/format";
import { useMemberRecords, useProjectProgress } from "@/stores";
import { ProjectActions } from "./project-actions";
import { ProjectDot, ProjectHealthLabel, ProjectStatusBadge } from "./project-badges";

export function ProjectTable({ projects }: { projects: Project[] }) {
  return (
    <Table label="Projects">
      <TableHeader>
        <tr>
          <TableHead>Project</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Health</TableHead>
          <TableHead>Lead</TableHead>
          <TableHead className="min-w-40">Progress</TableHead>
          <TableHead>Due</TableHead>
          <TableHead>
            <span className="sr-only">Actions</span>
          </TableHead>
        </tr>
      </TableHeader>
      <TableBody>
        {projects.map((project) => (
          <ProjectTableRow key={project.id} project={project} />
        ))}
      </TableBody>
    </Table>
  );
}

function ProjectTableRow({ project }: { project: Project }) {
  const today = useToday();
  const lead = useMemberRecords()[project.leadId];
  const { percent } = useProjectProgress(project.id);
  return (
    <TableRow>
      <TableCell>
        <Link
          href={projectPath(project)}
          className="inline-flex items-center gap-2.5 rounded-sm font-medium hover:underline"
        >
          <ProjectDot color={project.color} />
          {project.name}
        </Link>
      </TableCell>
      <TableCell>
        <ProjectStatusBadge status={project.status} />
      </TableCell>
      <TableCell>
        <ProjectHealthLabel project={project} />
      </TableCell>
      <TableCell>
        {lead ? (
          <span className="inline-flex items-center gap-2">
            <Avatar name={lead.name} size="sm" />
            <span aria-hidden="true">{lead.name}</span>
          </span>
        ) : null}
      </TableCell>
      <TableCell>
        <span className="flex items-center gap-3">
          <Progress value={percent} aria-label={`${project.name} progress`} />
          <span className="w-9 text-right text-sm text-fg-muted tabular-nums">{percent}%</span>
        </span>
      </TableCell>
      <TableCell className="text-fg-muted">{formatDay(project.dueDate, today)}</TableCell>
      <TableCell className="text-right">
        <ProjectActions project={project} />
      </TableCell>
    </TableRow>
  );
}
