import { z } from "zod";
import { taskStatuses } from "./enums";
import {
  activityIdSchema,
  memberIdSchema,
  projectIdSchema,
  taskIdSchema,
  timestampSchema,
} from "./primitives";

const base = z.object({
  id: activityIdSchema,
  actorId: memberIdSchema,
  projectId: projectIdSchema,
  createdAt: timestampSchema,
});

const aboutTask = base.extend({ taskId: taskIdSchema });

/** The history of a project. Records are added by the API and never edited. */
export const activitySchema = z.discriminatedUnion("type", [
  base.extend({ type: z.literal("project-created") }),
  base.extend({ type: z.literal("project-updated") }),
  aboutTask.extend({ type: z.literal("task-created") }),
  aboutTask.extend({ type: z.literal("task-commented") }),
  aboutTask.extend({
    type: z.literal("task-moved"),
    from: z.enum(taskStatuses),
    to: z.enum(taskStatuses),
  }),
  aboutTask.extend({ type: z.literal("task-assigned"), assigneeId: memberIdSchema.nullable() }),
  // The task is gone, so the record keeps its title.
  base.extend({ type: z.literal("task-deleted"), title: z.string() }),
]);
export type Activity = z.infer<typeof activitySchema>;
export type ActivityType = Activity["type"];
