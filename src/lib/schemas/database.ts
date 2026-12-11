import { z } from "zod";
import { activitySchema, type Activity } from "./activity";
import { commentSchema, type Comment } from "./comment";
import { memberSchema, type Member } from "./member";
import { notificationSchema, type Notification } from "./notification";
import { memberIdSchema } from "./primitives";
import { projectSchema, type Project } from "./project";
import { taskSchema, type Task } from "./task";

/** Every kind of record, by the name of its collection. */
export type Entities = {
  projects: Project;
  tasks: Task;
  members: Member;
  comments: Comment;
  notifications: Notification;
  activity: Activity;
};
export type CollectionName = keyof Entities;
export type Entity<C extends CollectionName = CollectionName> = Entities[C];

/** Records by ID. */
export type Records<T> = Readonly<Record<string, T>>;

export const entitySchemas: { [C in CollectionName]: z.ZodType<Entities[C]> } = {
  projects: projectSchema,
  tasks: taskSchema,
  members: memberSchema,
  comments: commentSchema,
  notifications: notificationSchema,
  activity: activitySchema,
};

export const collectionNames = Object.keys(entitySchemas) as CollectionName[];

export type Database = { [C in CollectionName]: Records<Entities[C]> } & {
  currentUserId: Member["id"];
};

export const databaseSchema = z.object({
  currentUserId: memberIdSchema,
  projects: z.record(z.string(), projectSchema),
  tasks: z.record(z.string(), taskSchema),
  members: z.record(z.string(), memberSchema),
  comments: z.record(z.string(), commentSchema),
  notifications: z.record(z.string(), notificationSchema),
  activity: z.record(z.string(), activitySchema),
});

/** Every reference that points at a record that does not exist. Empty when the data is sound. */
export function findBrokenReferences(db: Database): string[] {
  const broken: string[] = [];
  const check = (from: string, collection: CollectionName, id: string | null) => {
    if (id !== null && !db[collection][id]) broken.push(`${from} -> ${collection}/${id}`);
  };

  check("currentUser", "members", db.currentUserId);
  for (const project of Object.values(db.projects)) {
    check(`projects/${project.id}`, "members", project.leadId);
    for (const id of project.memberIds) check(`projects/${project.id}`, "members", id);
  }
  for (const task of Object.values(db.tasks)) {
    check(`tasks/${task.id}`, "projects", task.projectId);
    check(`tasks/${task.id}`, "members", task.assigneeId);
    check(`tasks/${task.id}`, "members", task.reporterId);
  }
  for (const comment of Object.values(db.comments)) {
    check(`comments/${comment.id}`, "tasks", comment.taskId);
    check(`comments/${comment.id}`, "members", comment.authorId);
  }
  for (const notification of Object.values(db.notifications)) {
    check(`notifications/${notification.id}`, "tasks", notification.taskId);
    check(`notifications/${notification.id}`, "members", notification.recipientId);
    check(`notifications/${notification.id}`, "members", notification.actorId);
  }
  for (const record of Object.values(db.activity)) {
    check(`activity/${record.id}`, "projects", record.projectId);
    check(`activity/${record.id}`, "members", record.actorId);
    if ("taskId" in record) check(`activity/${record.id}`, "tasks", record.taskId);
    if ("assigneeId" in record) check(`activity/${record.id}`, "members", record.assigneeId);
  }
  return broken;
}
