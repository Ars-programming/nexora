"use client";

import { PageHeader } from "@/components/layout/page-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Progress,
} from "@/components/ui";
import type { Project } from "@/lib/schemas";
import { useCurrentMember, useProjectProgress, useProjects } from "@/stores";

export function Dashboard() {
  const member = useCurrentMember();
  const projects = useProjects();
  return (
    <>
      <PageHeader
        title={`Welcome back, ${member?.name.split(" ")[0]}`}
        description="Here is where every project stands."
      />
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {projects.map((project) => (
          <li key={project.id}>
            <ProjectCard project={project} />
          </li>
        ))}
      </ul>
    </>
  );
}

function ProjectCard({ project }: { project: Project }) {
  const { done, total, percent } = useProjectProgress(project.id);
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>{project.name}</CardTitle>
        <CardDescription className="line-clamp-2">{project.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="mb-2 text-sm text-fg-muted tabular-nums">
          {done} of {total} tasks done
        </p>
        <Progress value={percent} aria-label={`${project.name} progress`} />
      </CardContent>
    </Card>
  );
}
