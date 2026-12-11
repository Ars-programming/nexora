import { api, validate } from "@/lib/api";
import {
  createCommentSchema,
  updateCommentSchema,
  type Comment,
  type CommentId,
  type CreateCommentInput,
  type UpdateCommentInput,
} from "@/lib/schemas";
import { nowTimestamp } from "@/lib/utils/dates";
import { createId } from "@/lib/utils/id";
import { dropRecords, editRecord, putRecord } from "../lib/collection";
import { runMutation } from "../lib/mutation";
import { requireCurrentUserId, requireRecord } from "../lib/read";
import { projectQueue } from "./keys";

export async function addComment(input: CreateCommentInput): Promise<Comment> {
  const details = validate(createCommentSchema, input);
  const id = details.id ?? createId<CommentId>();

  return runMutation({
    key: queueFor(details.taskId),
    optimistic: [
      {
        collection: "comments",
        apply: putRecord<Comment>({
          ...details,
          id,
          authorId: requireCurrentUserId(),
          createdAt: nowTimestamp(),
          editedAt: null,
        }),
      },
    ],
    request: () => api.comments.create({ ...details, id }),
  });
}

export async function editComment(id: CommentId, input: UpdateCommentInput): Promise<Comment> {
  const comment = requireRecord("comments", id);
  const { body } = validate(updateCommentSchema, input);
  const editedAt = nowTimestamp();

  return runMutation({
    key: queueFor(comment.taskId),
    optimistic: [
      { collection: "comments", apply: editRecord(id, (item) => ({ ...item, body, editedAt })) },
    ],
    request: () => api.comments.update(id, { body }),
  });
}

export async function deleteComment(id: CommentId): Promise<void> {
  const comment = requireRecord("comments", id);
  await runMutation({
    key: queueFor(comment.taskId),
    optimistic: [{ collection: "comments", apply: dropRecords((item) => item.id === id) }],
    request: () => api.comments.remove(id),
  });
}

function queueFor(taskId: Comment["taskId"]): string {
  return projectQueue(requireRecord("tasks", taskId).projectId);
}
