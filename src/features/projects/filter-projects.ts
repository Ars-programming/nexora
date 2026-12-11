import type { Project } from "@/lib/schemas";

export type ProjectFilters = {
  search: string;
  status: string;
  health: string;
  lead: string;
  sort: string;
  archived: boolean;
};

export const projectSorts = [
  { value: "name", label: "Name" },
  { value: "due", label: "Due date" },
  { value: "newest", label: "Newest" },
] as const;

const compare: Record<string, (a: Project, b: Project) => number> = {
  name: (a, b) => a.name.localeCompare(b.name),
  due: (a, b) => a.dueDate.localeCompare(b.dueDate),
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
};

/** A filter left empty, or set to something unknown, matches everything. */
export function filterProjects(projects: Project[], filters: ProjectFilters): Project[] {
  const search = filters.search.trim().toLowerCase();
  return projects
    .filter(
      (project) =>
        project.archived === filters.archived &&
        (!filters.status || project.status === filters.status) &&
        (!filters.health || project.health === filters.health) &&
        (!filters.lead || project.leadId === filters.lead) &&
        `${project.name} ${project.key} ${project.description}`.toLowerCase().includes(search),
    )
    .sort(compare[filters.sort] ?? compare.name);
}
