"use client";

import { Archive, FolderKanban, LayoutGrid, List, Plus, SearchX } from "lucide-react";
import { useState } from "react";
import { ClearFilters, SearchFilter, SelectFilter } from "@/components/layout/filters";
import { PageHeader } from "@/components/layout/page-header";
import { Button, EmptyState, IconButton, toOptions } from "@/components/ui";
import { projectHealthLabels, projectStatusLabels } from "@/lib/domain/labels";
import { setQuery, useQuery } from "@/lib/hooks/use-query";
import { projectHealths, projectStatuses } from "@/lib/schemas";
import { plural } from "@/lib/utils/format";
import { openDialog, useMemberRecords, useProjects } from "@/stores";
import { filterProjects, projectSorts } from "./filter-projects";
import { ProjectCard } from "./project-card";
import { ProjectTable } from "./project-table";

const params = ["q", "status", "health", "lead"];

export function ProjectsPage() {
  const projects = useProjects();
  const members = useMemberRecords();
  const isArchive = useQuery("archived") === "1";
  const isTable = useQuery("view") === "table";
  const filters = {
    search: useQuery("q"),
    status: useQuery("status"),
    health: useQuery("health"),
    lead: useQuery("lead"),
    sort: useQuery("sort"),
    archived: isArchive,
  };
  // Clearing the filters starts the search box again, since it keeps its own text.
  const [searchKey, setSearchKey] = useState(0);

  const shown = filterProjects(projects, filters);
  const leads = [...new Set(projects.map(({ leadId }) => leadId))].flatMap((id) => {
    const member = members[id];
    return member ? { value: member.id, label: member.name } : [];
  });
  const inView = projects.filter(({ archived }) => archived === isArchive);

  const newProject = (
    <Button onClick={() => openDialog({ type: "project" })}>
      <Plus aria-hidden="true" />
      New project
    </Button>
  );

  return (
    <>
      <PageHeader
        title={isArchive ? "Archived projects" : "Projects"}
        description={plural(inView.length, "project")}
        actions={
          <>
            <Button
              variant="secondary"
              aria-pressed={isArchive}
              className="aria-pressed:border-accent"
              onClick={() => setQuery({ archived: isArchive ? null : "1" })}
            >
              <Archive aria-hidden="true" />
              Archived
            </Button>
            {newProject}
          </>
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <SearchFilter key={searchKey} label="Search projects" />
        <SelectFilter
          label="Status"
          param="status"
          all="Any status"
          options={toOptions(projectStatuses, projectStatusLabels)}
        />
        <SelectFilter
          label="Health"
          param="health"
          all="Any health"
          options={toOptions(projectHealths, projectHealthLabels)}
        />
        <SelectFilter label="Lead" param="lead" all="Any lead" options={leads} />
        <ClearFilters params={params} onClear={() => setSearchKey((key) => key + 1)} />
        <div className="flex items-center gap-2 sm:ml-auto">
          <SelectFilter
            label="Sort by"
            param="sort"
            all="Sort by name"
            options={projectSorts.slice(1)}
          />
          <div role="group" aria-label="View" className="flex">
            <IconButton
              aria-label="Cards"
              aria-pressed={!isTable}
              className="aria-pressed:bg-surface-3 aria-pressed:text-fg"
              onClick={() => setQuery({ view: null })}
            >
              <LayoutGrid aria-hidden="true" />
            </IconButton>
            <IconButton
              aria-label="Table"
              aria-pressed={isTable}
              className="aria-pressed:bg-surface-3 aria-pressed:text-fg"
              onClick={() => setQuery({ view: "table" })}
            >
              <List aria-hidden="true" />
            </IconButton>
          </div>
        </div>
      </div>

      {shown.length > 0 ? (
        isTable ? (
          <ProjectTable projects={shown} />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {shown.map((project) => (
              <li key={project.id}>
                <ProjectCard project={project} />
              </li>
            ))}
          </ul>
        )
      ) : inView.length > 0 ? (
        <EmptyState
          icon={<SearchX />}
          title="No projects match"
          description="Try a different search, or clear the filters."
        />
      ) : isArchive ? (
        <EmptyState
          icon={<Archive />}
          title="Nothing is archived"
          description="Archive a project to get it out of the way without deleting it."
        />
      ) : (
        <EmptyState
          icon={<FolderKanban />}
          title="Start your first project"
          description="A project brings tasks, people, and dates together."
          action={newProject}
        />
      )}
    </>
  );
}
