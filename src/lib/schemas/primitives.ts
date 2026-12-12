import { z } from "zod";
import "./zod-config";

const id = z.string().min(1).max(64);

// Branded, so passing a task's ID where a project's is expected does not compile.
export const memberIdSchema = id.brand<"MemberId">();
export const projectIdSchema = id.brand<"ProjectId">();
export const taskIdSchema = id.brand<"TaskId">();
export const commentIdSchema = id.brand<"CommentId">();
export const notificationIdSchema = id.brand<"NotificationId">();
export const activityIdSchema = id.brand<"ActivityId">();

export type MemberId = z.infer<typeof memberIdSchema>;
export type ProjectId = z.infer<typeof projectIdSchema>;
export type TaskId = z.infer<typeof taskIdSchema>;
export type CommentId = z.infer<typeof commentIdSchema>;
export type NotificationId = z.infer<typeof notificationIdSchema>;
export type ActivityId = z.infer<typeof activityIdSchema>;

/** A moment, in UTC: "2026-12-11T09:30:00.000Z". */
export const timestampSchema = z.iso.datetime();

/** A calendar day with no time zone: "2026-12-11". */
export const dateSchema = z.iso.date();

/** Goes up by one on every write, so a stale edit can be detected. */
export const versionSchema = z.int().positive();

/** Calendar days compare correctly as text. */
export function isDateOrderValid(value: {
  startDate?: string | null | undefined;
  dueDate?: string | null | undefined;
}): boolean {
  return !value.startDate || !value.dueDate || value.startDate <= value.dueDate;
}

export const dateOrderError = {
  message: "The due date can’t be before the start date.",
  path: ["dueDate"],
};
