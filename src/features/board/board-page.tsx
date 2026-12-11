"use client";

import { Plus, SquareKanban } from "lucide-react";
import { useMemo } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Button, EmptyState, OptionSelect } from "@/components/ui";
import { byPosition } from "@/lib/domain/task";
import { setQuery, useQuery } from "@/lib/hooks/use-query";
import { openDialog, useActiveProjects, useActiveTasks } from "@/stores";
import { Board, BoardFilters, useFilteredTasks } from "./board";

const ALL = "all";

export function BoardPage() {
  const projects = useActiveProjects();
  const tasks = useActiveTasks();
  const param = useQuery("project");

  const first = projects.find(({ status }) => status === "active") ?? projects[0];
  const chosen = projects.find(({ key }) => key.toLowerCase() === param) ?? first;
  const project = param === ALL ? null : (chosen ?? null);

  const inView = useMemo(() => {
    const order = new Map(projects.map(({ id }, index) => [id, index]));
    return (
      tasks
        .filter((task) => !project || task.projectId === project.id)
        // With every project in view, each keeps its own cards together.
        .sort(
          (a, b) =>
            (order.get(a.projectId) ?? 0) - (order.get(b.projectId) ?? 0) || byPosition(a, b),
        )
    );
  }, [tasks, project, projects]);
  const shown = useFilteredTasks(inView);

  if (projects.length === 0) {
    return (
      <>
        <h1 className="sr-only">Board</h1>
        <EmptyState
          icon={<SquareKanban />}
          title="There’s no project to show"
          description="The board shows a project’s tasks by status."
          action={<Button onClick={() => openDialog({ type: "project" })}>New project</Button>}
        />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Board"
        actions={
          <>
            <OptionSelect
              aria-label="Project"
              className="w-52"
              value={project ? project.key.toLowerCase() : ALL}
              options={[
                { value: ALL, label: "All projects" },
                ...projects.map(({ key, name }) => ({ value: key.toLowerCase(), label: name })),
              ]}
              onChange={(value) => setQuery({ project: value })}
            />
            <Button onClick={() => openDialog({ type: "task", projectId: project?.id })}>
              <Plus aria-hidden="true" />
              New task
            </Button>
          </>
        }
      />
      <BoardFilters />
      <Board tasks={shown} project={project} />
    </>
  );
}
