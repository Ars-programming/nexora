import { z } from "zod";
import { notificationTypes } from "./enums";
import { memberIdSchema, notificationIdSchema, taskIdSchema, timestampSchema } from "./primitives";

/** Holds no wording: the interface writes the sentence from the type and the task. */
export const notificationSchema = z.object({
  id: notificationIdSchema,
  type: z.enum(notificationTypes),
  recipientId: memberIdSchema,
  /** Null when the system sent it, such as a due date reminder. */
  actorId: memberIdSchema.nullable(),
  taskId: taskIdSchema,
  createdAt: timestampSchema,
  readAt: timestampSchema.nullable(),
});
export type Notification = z.infer<typeof notificationSchema>;
