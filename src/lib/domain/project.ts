import type { z } from "zod";
import type { createProjectSchema, Project, ProjectId, UpdateProjectInput } from "@/lib/schemas";
import { definedOnly } from "./defined-only";

export function buildProject(
  input: z.output<typeof createProjectSchema>,
  { id, now }: { id: ProjectId; now: string },
): Project {
  return {
    ...input,
    id,
    archived: false,
    taskCounter: 0,
    version: 1,
    createdAt: now,
    updatedAt: now,
  };
}

export function patchProject(project: Project, patch: UpdateProjectInput, now: string): Project {
  const next = { ...project, ...definedOnly(patch) } as Project;
  return { ...next, version: project.version + 1, updatedAt: now };
}
