import { z } from "zod";
import { taskLabels, taskPriorities, taskStatuses } from "./enums";
import {
  dateOrderError,
  dateSchema,
  isDateOrderValid,
  memberIdSchema,
  projectIdSchema,
  taskIdSchema,
  timestampSchema,
  versionSchema,
} from "./primitives";

export const subtaskSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1, "Enter a title.").max(160),
  done: z.boolean(),
});
export type Subtask = z.infer<typeof subtaskSchema>;

const editable = z.object({
  title: z.string().trim().min(1, "Enter a title.").max(160),
  description: z.string().trim().max(5000),
  status: z.enum(taskStatuses),
  priority: z.enum(taskPriorities),
  assigneeId: memberIdSchema.nullable(),
  labels: z.array(z.enum(taskLabels)).max(6),
  startDate: dateSchema.nullable(),
  dueDate: dateSchema.nullable(),
  /** Story points. */
  estimate: z.int().min(0).max(21).nullable(),
  subtasks: z.array(subtaskSchema).max(50),
});

const taskShape = editable.extend({
  id: taskIdSchema,
  projectId: projectIdSchema,
  /** Unique in its project. With the project's key it makes "CHK-12". */
  number: z.int().positive(),
  reporterId: memberIdSchema,
  /** Sorts a board column. Only the order matters, so gaps are normal. */
  position: z.number(),
  version: versionSchema,
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
  completedAt: timestampSchema.nullable(),
});

export const taskSchema = taskShape
  .refine(isDateOrderValid, dateOrderError)
  .refine((task) => (task.status === "done") === (task.completedAt !== null), {
    message: "A task has a completion time exactly when it is done.",
    path: ["completedAt"],
  });
export type Task = z.infer<typeof taskSchema>;

export const createTaskSchema = editable
  .extend({
    id: taskIdSchema.optional(),
    projectId: projectIdSchema,
    description: editable.shape.description.default(""),
    status: editable.shape.status.default("todo"),
    priority: editable.shape.priority.default("medium"),
    assigneeId: editable.shape.assigneeId.default(null),
    labels: editable.shape.labels.default([]),
    startDate: editable.shape.startDate.default(null),
    dueDate: editable.shape.dueDate.default(null),
    estimate: editable.shape.estimate.default(null),
    subtasks: editable.shape.subtasks.default([]),
  })
  .strict()
  .refine(isDateOrderValid, dateOrderError);
export type CreateTaskInput = z.input<typeof createTaskSchema>;

export const updateTaskSchema = editable.partial().strict();
export type UpdateTaskInput = z.input<typeof updateTaskSchema>;

export const moveTaskSchema = z.strictObject({
  status: z.enum(taskStatuses),
  /** Drop the task just above this one, or at the end of the column when null. */
  beforeId: taskIdSchema.nullable(),
});
export type MoveTaskInput = z.input<typeof moveTaskSchema>;
