"use client";

import { FolderX, Plus } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { Button, EmptyState, Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui";
import { ActivityFeed } from "@/features/activity/activity-feed";
import { setQuery, useQuery } from "@/lib/hooks/use-query";
import { useDocumentTitle } from "@/lib/hooks/use-document-title";
import type { Project } from "@/lib/schemas";
import { openDialog, useProjectByKey, useProjectTasks, useRecentActivity } from "@/stores";
import { Board, BoardFilters, useFilteredTasks } from "@/features/board/board";
import { TaskList } from "@/features/tasks/task-list";
import { ProjectActions } from "./project-actions";
import { ProjectDot, ProjectHealthLabel, ProjectStatusBadge } from "./project-badges";
import { ProjectOverview } from "./project-overview";

export function ProjectPage() {
  const { projectKey } = useParams<{ projectKey: string }>();
  const project = useProjectByKey(projectKey ?? "");
  useDocumentTitle(project?.name);

  if (!project) {
    return (
      <>
        {/* Every address of the right shape is served, so search engines are told here. */}
        <meta name="robots" content="noindex" />
        <h1 className="sr-only">Project not found</h1>
        <EmptyState
          icon={<FolderX />}
          title="This project doesn’t exist"
          description="It may have been deleted, or the address may have a typo."
          action={
            <Button asChild>
              <Link href="/projects">See all projects</Link>
            </Button>
          }
        />
      </>
    );
  }
  return <ProjectDetail project={project} />;
}

function ProjectDetail({ project }: { project: Project }) {
  const router = useRouter();
  const tabs: { value: string; label: string; content: ReactNode }[] = [
    { value: "overview", label: "Overview", content: <ProjectOverview project={project} /> },
    { value: "board", label: "Board", content: <ProjectBoard project={project} /> },
    { value: "list", label: "List", content: <ProjectList project={project} /> },
    { value: "activity", label: "Activity", content: <ProjectActivity project={project} /> },
  ];
  const view = useQuery("view");
  const current = tabs.find(({ value }) => value === view) ?? tabs[0];

  return (
    <>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-meta text-fg-subtle">
            <ProjectDot color={project.color} />
            {project.key}
          </p>
          <h1 className="mt-1 text-xl font-semibold text-balance">{project.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <ProjectStatusBadge status={project.status} />
            <ProjectHealthLabel project={project} />
            {project.archived ? <span className="text-sm text-fg-muted">Archived</span> : null}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => openDialog({ type: "task", projectId: project.id })}>
            <Plus aria-hidden="true" />
            New task
          </Button>
          <Button
            variant="secondary"
            onClick={() => openDialog({ type: "project", id: project.id })}
          >
            Edit project
          </Button>
          <ProjectActions project={project} onDelete={() => router.push("/projects")} />
        </div>
      </div>

      <Tabs
        value={current?.value}
        onValueChange={(value) => setQuery({ view: value === "overview" ? null : value })}
      >
        <TabsList aria-label="Project views">
          {tabs.map(({ value, label }) => (
            <TabsTrigger key={value} value={value}>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        {tabs.map(({ value, content }) => (
          <TabsContent key={value} value={value}>
            {content}
          </TabsContent>
        ))}
      </Tabs>
    </>
  );
}

function ProjectActivity({ project }: { project: Project }) {
  const records = useRecentActivity(project.id, 50);
  return (
    <div className="max-w-2xl pt-2">
      <ActivityFeed records={records} />
    </div>
  );
}

function ProjectBoard({ project }: { project: Project }) {
  const tasks = useFilteredTasks(useProjectTasks(project.id));
  return (
    <>
      <BoardFilters />
      <Board tasks={tasks} project={project} />
    </>
  );
}

function ProjectList({ project }: { project: Project }) {
  return <TaskList tasks={useProjectTasks(project.id)} hideProject />;
}
