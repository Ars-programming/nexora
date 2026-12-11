"use client";

import { Search, SearchX } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { SearchFilter } from "@/components/layout/filters";
import { PageHeader } from "@/components/layout/page-header";
import { Avatar, Card, EmptyState, StatusBadge } from "@/components/ui";
import { ProjectDot, ProjectStatusBadge } from "@/features/projects/project-badges";
import { TaskLink } from "@/features/tasks/task-link";
import { getTaskKey } from "@/lib/domain/task";
import { useQuery } from "@/lib/hooks/use-query";
import { memberPath, projectPath } from "@/lib/routes";
import { plural } from "@/lib/utils/format";
import { useMemberRecords, useProjectRecords, useTaskRecords } from "@/stores";
import { splitMatches } from "./search";
import { useSearch } from "./use-search";

/** More than this, and a better search is quicker than reading on. */
const LIMIT = 20;

export function SearchPage() {
  const query = useQuery("q");
  const { projects, tasks, people, comments, total } = useSearch(query);
  const projectRecords = useProjectRecords();
  const taskRecords = useTaskRecords();
  const members = useMemberRecords();
  const hasQuery = query.trim() !== "";

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Search"
        description={hasQuery ? plural(total, "result") : "Projects, tasks, people, and comments"}
      />
      <div className="mb-6 [&>div]:sm:w-full">
        <SearchFilter label="Search everything" />
      </div>

      {!hasQuery ? (
        <EmptyState
          icon={<Search />}
          title="What are you looking for?"
          description="Try a name, a task number such as CHK-14, or a few words from a comment."
        />
      ) : total === 0 ? (
        <EmptyState
          icon={<SearchX />}
          title={`Nothing matches “${query.trim()}”`}
          description="Check the spelling, or try fewer words."
        />
      ) : (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
          <Group title="Projects" count={projects.length}>
            {projects.slice(0, LIMIT).map((project) => (
              <li key={project.id} className="flex items-center gap-3 px-4 py-3">
                <ProjectDot color={project.color} />
                <div className="min-w-0 flex-1">
                  <Link
                    href={projectPath(project)}
                    className="rounded-sm font-medium hover:underline"
                  >
                    <Highlight text={project.name} query={query} />
                  </Link>
                  <p className="truncate text-sm text-fg-muted">
                    <Highlight text={project.description} query={query} />
                  </p>
                </div>
                <ProjectStatusBadge status={project.status} />
              </li>
            ))}
          </Group>
          <Group title="Tasks" count={tasks.length}>
            {tasks.slice(0, LIMIT).map((task) => {
              const project = projectRecords[task.projectId];
              return project ? (
                <li key={task.id} className="flex items-center gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <TaskLink task={task} className="font-medium">
                      <Highlight text={task.title} query={query} />
                    </TaskLink>
                    <p className="text-sm text-fg-muted">
                      <Highlight text={getTaskKey(task, project)} query={query} />, {project.name}
                    </p>
                  </div>
                  <StatusBadge status={task.status} />
                </li>
              ) : null;
            })}
          </Group>
          <Group title="People" count={people.length}>
            {people.slice(0, LIMIT).map((person) => (
              <li key={person.id} className="flex items-center gap-3 px-4 py-3">
                <Avatar name={person.name} />
                <div className="min-w-0 flex-1">
                  <Link
                    href={memberPath(person)}
                    className="rounded-sm font-medium hover:underline"
                  >
                    <Highlight text={person.name} query={query} />
                  </Link>
                  <p className="text-sm text-fg-muted">
                    <Highlight text={person.title} query={query} />
                  </p>
                </div>
              </li>
            ))}
          </Group>
          <Group title="Comments" count={comments.length}>
            {comments.slice(0, LIMIT).map((comment) => {
              const task = taskRecords[comment.taskId];
              return task ? (
                <li key={comment.id} className="px-4 py-3">
                  <p className="text-pretty">
                    <Highlight text={comment.body} query={query} />
                  </p>
                  <p className="mt-0.5 text-sm text-fg-muted">
                    {members[comment.authorId]?.name ?? "Someone"}, on{" "}
                    <TaskLink
                      task={task}
                      className="underline decoration-border-strong underline-offset-4"
                    />
                  </p>
                </li>
              ) : null;
            })}
          </Group>
        </div>
      )}
    </div>
  );
}

function Group({ title, count, children }: { title: string; count: number; children: ReactNode }) {
  if (count === 0) return null;
  return (
    <section aria-label={title}>
      <h2 className="mb-2 flex items-baseline gap-2 font-medium">
        {title}
        <span className="text-sm font-normal text-fg-muted tabular-nums">
          {count > LIMIT ? `first ${LIMIT} of ${count}` : count}
        </span>
      </h2>
      <Card>
        <ul className="divide-y divide-border">{children}</ul>
      </Card>
    </section>
  );
}

function Highlight({ text, query }: { text: string; query: string }) {
  return splitMatches(text, query).map((part, index) =>
    part.isMatch ? (
      <mark key={index} className="rounded-[3px] bg-accent-soft text-accent-fg">
        {part.text}
      </mark>
    ) : (
      part.text
    ),
  );
}
