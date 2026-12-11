"use client";

import { useState, type ReactNode } from "react";
import { Avatar, Button, Textarea } from "@/components/ui";
import { attempt } from "@/lib/attempt";
import { deleteWithUndo } from "@/lib/delete-with-undo";
import { useNow } from "@/lib/hooks/use-now";
import type { Comment, TaskId } from "@/lib/schemas";
import { formatAgo } from "@/lib/utils/format";
import {
  addComment,
  deleteComment,
  editComment,
  useCurrentMember,
  useMemberRecords,
} from "@/stores";

export function Comments({ taskId, comments }: { taskId: TaskId; comments: Comment[] }) {
  return (
    <div className="grid gap-5">
      {comments.length > 0 ? (
        <ol className="grid gap-5">
          {comments.map((comment) => (
            <CommentItem key={comment.id} comment={comment} />
          ))}
        </ol>
      ) : (
        <p className="text-fg-muted">No comments yet. Start the conversation.</p>
      )}
      <CommentForm
        label="Add a comment"
        action="Comment"
        onSave={(body) => attempt(() => addComment({ taskId, body }))}
      />
    </div>
  );
}

function CommentItem({ comment }: { comment: Comment }) {
  const now = useNow();
  const me = useCurrentMember();
  const author = useMemberRecords()[comment.authorId];
  const [isEditing, setIsEditing] = useState(false);

  return (
    <li className="flex gap-3">
      <Avatar name={author?.name ?? "Someone"} size="sm" className="mt-0.5" />
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className="font-medium">{author?.name ?? "Someone"}</span>
          <span className="text-sm text-fg-subtle">
            <time dateTime={comment.createdAt}>{formatAgo(comment.createdAt, now)}</time>
            {comment.editedAt ? " (edited)" : null}
          </span>
        </p>
        {isEditing ? (
          <div className="mt-2">
            <CommentForm
              label="Edit comment"
              action="Save"
              initial={comment.body}
              onSave={async (body) => {
                const isSaved = await attempt(() => editComment(comment.id, { body }));
                if (isSaved) setIsEditing(false);
                return isSaved;
              }}
            >
              <Button size="sm" variant="ghost" onClick={() => setIsEditing(false)}>
                Cancel
              </Button>
            </CommentForm>
          </div>
        ) : (
          <p className="mt-0.5 break-words whitespace-pre-line text-fg-muted">{comment.body}</p>
        )}
        {comment.authorId === me?.id && !isEditing ? (
          <div className="mt-1 -ml-2 flex">
            <Button size="sm" variant="ghost" onClick={() => setIsEditing(true)}>
              Edit<span className="sr-only"> comment</span>
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() =>
                void deleteWithUndo(async () => {
                  await deleteComment(comment.id);
                  return { comments: [comment] };
                }, "Comment deleted")
              }
            >
              Delete<span className="sr-only"> comment</span>
            </Button>
          </div>
        ) : null}
      </div>
    </li>
  );
}

function CommentForm({
  label,
  action,
  initial = "",
  onSave,
  children,
}: {
  label: string;
  action: string;
  initial?: string;
  onSave: (body: string) => Promise<boolean>;
  children?: ReactNode;
}) {
  const [body, setBody] = useState(initial);

  const save = async () => {
    if (!body.trim()) return;
    // The comment shows at once, so the box clears at once. It comes back if saving fails.
    setBody("");
    if (!(await onSave(body))) setBody(body);
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void save();
      }}
    >
      <Textarea
        aria-label={label}
        placeholder="Write a comment…"
        rows={2}
        maxLength={4000}
        value={body}
        onChange={(event) => setBody(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
            event.preventDefault();
            void save();
          }
        }}
      />
      <div className="mt-2 flex justify-end gap-2">
        {children}
        <Button type="submit" size="sm" disabled={!body.trim()}>
          {action}
        </Button>
      </div>
    </form>
  );
}
