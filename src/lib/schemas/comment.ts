import { z } from "zod";
import { commentIdSchema, memberIdSchema, taskIdSchema, timestampSchema } from "./primitives";

const bodySchema = z.string().trim().min(1, "Write a comment.").max(4000);

export const commentSchema = z.object({
  id: commentIdSchema,
  taskId: taskIdSchema,
  authorId: memberIdSchema,
  body: bodySchema,
  createdAt: timestampSchema,
  editedAt: timestampSchema.nullable(),
});
export type Comment = z.infer<typeof commentSchema>;

export const createCommentSchema = z.strictObject({
  id: commentIdSchema.optional(),
  taskId: taskIdSchema,
  body: bodySchema,
});
export type CreateCommentInput = z.input<typeof createCommentSchema>;

export const updateCommentSchema = z.strictObject({ body: bodySchema });
export type UpdateCommentInput = z.input<typeof updateCommentSchema>;
