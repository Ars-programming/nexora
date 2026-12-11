import { z } from "zod";
import { buildProject, patchProject } from "@/lib/domain/project";
import {
  createProjectSchema,
  projectSchema,
  updateProjectSchema,
  type CreateProjectInput,
  type Project,
  type ProjectId,
  type UpdateProjectInput,
} from "@/lib/schemas";
import { nowTimestamp } from "@/lib/utils/dates";
import { createId } from "@/lib/utils/id";
import { getRecord, type Deleted, type Transaction } from "./database";
import { ApiError, invalidField, validate } from "./errors";
import { logActivity } from "./log";
import { checkVersion, mutate, query, type Mutation, type RequestOptions } from "./request";
import { removeTask } from "./tasks";

export function list(options?: RequestOptions): Promise<Project[]> {
  return query(
    "projects.list",
    z.array(projectSchema),
    (db) => Object.values(db.projects).sort((a, b) => a.name.localeCompare(b.name)),
    options,
  );
}

export function get(id: ProjectId, options?: RequestOptions): Promise<Project> {
  return query("projects.get", projectSchema, (db) => getRecord(db.projects, id), options);
}

export function create(
  input: CreateProjectInput,
  options?: RequestOptions,
): Promise<Mutation<Project>> {
  return mutate(
    "projects.create",
    (tx) => {
      const details = validate(createProjectSchema, input);
      if (details.id && tx.has("projects", details.id)) throw new ApiError("conflict");
      if (tx.all("projects").some(({ key }) => key === details.key)) {
        throw invalidField("key", `Another project already uses ${details.key}.`);
      }
      checkPeople(tx, details.memberIds);

      const project = tx.put(
        "projects",
        buildProject(details, { id: details.id ?? createId<ProjectId>(), now: nowTimestamp() }),
      );
      logActivity(tx, { type: "project-created", projectId: project.id });
      return project;
    },
    options,
  );
}

export function update(
  id: ProjectId,
  input: UpdateProjectInput,
  { version, ...options }: RequestOptions & { version?: number } = {},
): Promise<Mutation<Project>> {
  return mutate(
    "projects.update",
    (tx) => {
      const project = tx.get("projects", id);
      checkVersion(project, version);
      const patch = validate(updateProjectSchema, input);
      if (patch.memberIds) {
        checkPeople(
          tx,
          patch.memberIds.filter((memberId) => !project.memberIds.includes(memberId)),
        );
      }

      const now = nowTimestamp();
      const next = tx.put("projects", patchProject(project, patch, now));

      // Open work can't stay with someone who has left the project.
      for (const task of tx.all("tasks")) {
        if (task.projectId !== id || task.status === "done" || !task.assigneeId) continue;
        if (next.memberIds.includes(task.assigneeId)) continue;
        tx.put("tasks", { ...task, assigneeId: null, version: task.version + 1, updatedAt: now });
      }
      logActivity(tx, { type: "project-updated", projectId: id });
      return next;
    },
    options,
  );
}

/** Deletes a project with its tasks, comments, and history. */
export function remove(id: ProjectId, options?: RequestOptions): Promise<Mutation<Deleted>> {
  return mutate(
    "projects.remove",
    (tx) => {
      tx.get("projects", id);
      for (const task of tx.all("tasks")) {
        if (task.projectId === id) removeTask(tx, task.id);
      }
      for (const record of tx.all("activity")) {
        if (record.projectId === id) tx.remove("activity", record.id);
      }
      tx.remove("projects", id);
      return tx.removed();
    },
    options,
  );
}

function checkPeople(tx: Transaction, ids: string[]): void {
  for (const id of ids) {
    if (!tx.has("members", id)) throw invalidField("memberIds", "Choose people on the team.");
    if (tx.get("members", id as Project["leadId"]).deactivatedAt) {
      throw invalidField("memberIds", "Someone you chose has left the team.");
    }
  }
}
