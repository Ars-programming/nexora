import { z } from "zod";
import {
  commentSchema,
  createCommentSchema,
  updateCommentSchema,
  type Comment,
  type CommentId,
  type CreateCommentInput,
  type TaskId,
  type UpdateCommentInput,
} from "@/lib/schemas";
import { nowTimestamp } from "@/lib/utils/dates";
import { createId } from "@/lib/utils/id";
import type { Transaction } from "./database";
import { ApiError, validate } from "./errors";
import { logActivity } from "./log";
import { mutate, query, type Mutation, type RequestOptions } from "./request";

/** Oldest first. */
export function list(taskId: TaskId, options?: RequestOptions): Promise<Comment[]> {
  return query(
    "comments.list",
    z.array(commentSchema),
    (db) =>
      Object.values(db.comments)
        .filter((comment) => comment.taskId === taskId)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    options,
  );
}

export function create(
  input: CreateCommentInput,
  options?: RequestOptions,
): Promise<Mutation<Comment>> {
  return mutate(
    "comments.create",
    (tx) => {
      const details = validate(createCommentSchema, input);
      if (details.id && tx.has("comments", details.id)) throw new ApiError("conflict");
      const task = tx.get("tasks", details.taskId);
      const comment = tx.put("comments", {
        ...details,
        id: details.id ?? createId<CommentId>(),
        authorId: tx.currentUserId,
        createdAt: nowTimestamp(),
        editedAt: null,
      });
      logActivity(tx, { type: "task-commented", projectId: task.projectId, taskId: task.id });
      return comment;
    },
    options,
  );
}

export function update(
  id: CommentId,
  input: UpdateCommentInput,
  options?: RequestOptions,
): Promise<Mutation<Comment>> {
  return mutate(
    "comments.update",
    (tx) => {
      const comment = getOwn(tx, id);
      const { body } = validate(updateCommentSchema, input);
      return tx.put("comments", { ...comment, body, editedAt: nowTimestamp() });
    },
    options,
  );
}

export function remove(id: CommentId, options?: RequestOptions): Promise<Mutation<null>> {
  return mutate(
    "comments.remove",
    (tx) => {
      tx.remove("comments", getOwn(tx, id).id);
      return null;
    },
    options,
  );
}

function getOwn(tx: Transaction, id: CommentId): Comment {
  const comment = tx.get("comments", id);
  if (comment.authorId !== tx.currentUserId) throw new ApiError("forbidden");
  return comment;
}
