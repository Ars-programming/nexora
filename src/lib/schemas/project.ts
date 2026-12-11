import { z } from "zod";
import { projectColors, projectHealths, projectStatuses } from "./enums";
import {
  dateOrderError,
  dateSchema,
  isDateOrderValid,
  memberIdSchema,
  projectIdSchema,
  timestampSchema,
  versionSchema,
} from "./primitives";

const editable = z.object({
  name: z.string().trim().min(1, "Enter a project name.").max(80),
  description: z.string().trim().max(1000),
  status: z.enum(projectStatuses),
  health: z.enum(projectHealths),
  color: z.enum(projectColors),
  leadId: memberIdSchema,
  memberIds: z.array(memberIdSchema).min(1, "Add at least one person."),
  startDate: dateSchema,
  dueDate: dateSchema,
  /** Out of the way, but not deleted. */
  archived: z.boolean(),
});

/** Prefixes every task key: "CHK" gives "CHK-12". */
const keySchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z]{2,5}$/, "Use 2 to 5 letters.");

const projectShape = editable.extend({
  id: projectIdSchema,
  key: keySchema,
  // Data saved before projects could be archived has no value here.
  archived: editable.shape.archived.default(false),
  /** The highest task number used so far. Numbers are never reused. */
  taskCounter: z.int().nonnegative(),
  version: versionSchema,
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
});

export const projectSchema = projectShape
  .refine(isDateOrderValid, dateOrderError)
  .refine((project) => project.memberIds.includes(project.leadId), {
    message: "The lead has to be a member of the project.",
    path: ["leadId"],
  })
  .refine((project) => new Set(project.memberIds).size === project.memberIds.length, {
    message: "Each person can only be added once.",
    path: ["memberIds"],
  });
export type Project = z.infer<typeof projectSchema>;

export const createProjectSchema = editable
  .omit({ archived: true })
  .extend({
    id: projectIdSchema.optional(),
    key: keySchema,
    description: editable.shape.description.default(""),
    status: editable.shape.status.default("planning"),
    health: editable.shape.health.default("on-track"),
    color: editable.shape.color.default("chart-1"),
  })
  .strict()
  .refine(isDateOrderValid, dateOrderError);
export type CreateProjectInput = z.input<typeof createProjectSchema>;

export const updateProjectSchema = editable.partial().strict();
export type UpdateProjectInput = z.input<typeof updateProjectSchema>;
