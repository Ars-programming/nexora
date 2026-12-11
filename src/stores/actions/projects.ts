import { api, validate, type Deleted } from "@/lib/api";
import { buildProject, patchProject } from "@/lib/domain/project";
import {
  createProjectSchema,
  updateProjectSchema,
  type CreateProjectInput,
  type Project,
  type ProjectId,
  type UpdateProjectInput,
} from "@/lib/schemas";
import { nowTimestamp } from "@/lib/utils/dates";
import { createId } from "@/lib/utils/id";
import { dropRecords, editRecord, putRecord } from "../lib/collection";
import { runMutation } from "../lib/mutation";
import { confirmedVersion, requireRecord } from "../lib/read";
import { projectQueue } from "./keys";
import { refreshWorkspace } from "./workspace";

export async function createProject(input: CreateProjectInput): Promise<Project> {
  const details = validate(createProjectSchema, input);
  const id = details.id ?? createId<ProjectId>();

  return runMutation({
    key: projectQueue(id),
    optimistic: [
      {
        collection: "projects",
        apply: putRecord(buildProject(details, { id, now: nowTimestamp() })),
      },
    ],
    request: () => api.projects.create({ ...details, id }),
  });
}

export async function updateProject(id: ProjectId, input: UpdateProjectInput): Promise<Project> {
  requireRecord("projects", id);
  const patch = validate(updateProjectSchema, input);
  const now = nowTimestamp();

  return runMutation({
    key: projectQueue(id),
    optimistic: [
      { collection: "projects", apply: editRecord(id, (item) => patchProject(item, patch, now)) },
    ],
    request: () => {
      const version = confirmedVersion("projects", id);
      return api.projects.update(id, patch, version === undefined ? {} : { version });
    },
    onConflict: refreshWorkspace,
  });
}

/** Deletes the project and everything in it. */
export async function deleteProject(id: ProjectId): Promise<Deleted> {
  requireRecord("projects", id);
  return runMutation({
    key: projectQueue(id),
    optimistic: [
      { collection: "projects", apply: dropRecords((project) => project.id === id) },
      { collection: "tasks", apply: dropRecords((task) => task.projectId === id) },
    ],
    request: () => api.projects.remove(id),
  });
}
