import { addDays } from "date-fns";
import type { z } from "zod";
import {
  databaseSchema,
  type activitySchema,
  type commentSchema,
  type Database,
  type memberSchema,
  type projectSchema,
  type taskSchema,
  type TaskStatus,
} from "@/lib/schemas";
import { toDateString } from "@/lib/utils/dates";
import { commentSeeds, notificationSeeds } from "./conversations";
import { memberSeeds, type MemberKey, type MemberSeed } from "./members";
import { projectSeeds, type ProjectSeed, type TaskSeed } from "./projects";

// Plain IDs going in. Parsing the finished seed is what brands them.
type MemberDraft = z.input<typeof memberSchema>;
type ProjectDraft = z.input<typeof projectSchema>;
type TaskDraft = z.input<typeof taskSchema>;
type CommentDraft = z.input<typeof commentSchema>;
type ActivityDraft = z.input<typeof activitySchema>;

/** The person whose workspace this is. */
export const CURRENT_USER: MemberKey = "maya";

const RECENT_ACTIVITY = 80;
const HOUR = 60 * 60 * 1000;

/**
 * Builds the demo workspace. All dates are relative to `now`, so it never looks stale, and
 * the same `now` always gives the same data.
 */
export function createSeed(now: Date): Database {
  const members = (Object.keys(memberSeeds) as MemberKey[]).map((key) => buildMember(key, now));
  const projects = projectSeeds.map((seed) => buildProject(seed, now));
  const tasks = projectSeeds.flatMap((seed) => buildTasks(seed, now));

  const keyOf = (task: { id: string }) => task.id.replace("task-", "").toUpperCase();
  const tasksByKey = new Map(tasks.map((task) => [keyOf(task), task]));
  const findTask = (key: string) => {
    const task = tasksByKey.get(key);
    if (!task) throw new Error(`The seed refers to ${key}, which does not exist.`);
    return task;
  };

  const comments = commentSeeds.map(([key, author, when, body], index): CommentDraft => {
    const task = findTask(key);
    const start = Date.parse(task.createdAt);
    const end = task.completedAt ? Date.parse(task.completedAt) : now.getTime();
    return {
      id: `comment-${index + 1}`,
      taskId: task.id,
      authorId: memberId(author),
      body,
      createdAt: new Date(Math.round(start + (end - start) * when)).toISOString(),
      editedAt: null,
    };
  });

  const notifications = notificationSeeds.map(([type, actor, key, hoursAgo, read], index) => {
    const createdAt = now.getTime() - hoursAgo * HOUR;
    return {
      id: `notification-${index + 1}`,
      type,
      recipientId: memberId(CURRENT_USER),
      actorId: actor ? memberId(actor) : null,
      taskId: findTask(key).id,
      createdAt: new Date(createdAt).toISOString(),
      readAt: read ? new Date(createdAt + HOUR / 2).toISOString() : null,
    };
  });

  return databaseSchema.parse({
    currentUserId: memberId(CURRENT_USER),
    members: byId(members),
    projects: byId(projects),
    tasks: byId(tasks),
    comments: byId(comments),
    notifications: byId(notifications),
    activity: byId(buildActivity(projects, tasks, comments)),
  });
}

function buildMember(key: MemberKey, now: Date): MemberDraft {
  const { joined, name, ...seed }: MemberSeed = memberSeeds[key];
  return {
    accessRole: "member",
    ...seed,
    id: memberId(key),
    name,
    email: emailFor(name),
    joinedAt: timestamp(now, -joined, 0),
    deactivatedAt: null,
  };
}

/** "Noah Bergström" becomes "noah.bergstrom@nexora.example". */
function emailFor(name: string): string {
  const plain = name.normalize("NFD").replace(/[^a-zA-Z ]/g, "");
  return `${plain.toLowerCase().replace(/ /g, ".")}@nexora.example`;
}

function projectId(seed: ProjectSeed): string {
  return `project-${seed.key.toLowerCase()}`;
}

function buildProject(seed: ProjectSeed, now: Date): ProjectDraft {
  return {
    id: projectId(seed),
    key: seed.key,
    name: seed.name,
    description: seed.description,
    status: seed.status,
    health: seed.health,
    color: seed.color,
    leadId: memberId(seed.lead),
    memberIds: seed.members.map(memberId),
    startDate: day(now, seed.start),
    dueDate: day(now, seed.due),
    taskCounter: seed.tasks.length,
    version: 1,
    createdAt: timestamp(now, seed.created, 0),
    updatedAt: timestamp(now, seed.created, 0),
  };
}

function buildTasks(seed: ProjectSeed, now: Date): TaskDraft[] {
  const columnSizes = new Map<TaskStatus, number>();

  return seed.tasks.map((task, index) => {
    const column = (columnSizes.get(task.status) ?? 0) + 1;
    columnSizes.set(task.status, column);

    const days = scheduleTask(task, index, seed);
    const reporter = seed.members[(index * 3) % seed.members.length] ?? seed.lead;

    return {
      id: `task-${seed.key.toLowerCase()}-${index + 1}`,
      projectId: projectId(seed),
      number: index + 1,
      title: task.title,
      description: task.description ?? "",
      status: task.status,
      priority: task.priority,
      assigneeId: task.assignee ? memberId(task.assignee) : null,
      reporterId: memberId(reporter),
      labels: task.labels,
      startDate: days.started === null ? null : day(now, days.started),
      dueDate: task.due === null ? null : day(now, task.due),
      estimate: task.estimate,
      subtasks: (task.subtasks ?? []).map((title, step) => ({
        id: `subtask-${step + 1}`,
        title: title.replace(/^x /, ""),
        done: title.startsWith("x "),
      })),
      position: column * 1024,
      version: 1,
      createdAt: timestamp(now, days.created, index),
      updatedAt: timestamp(now, days.updated, index),
      completedAt: days.completed === null ? null : timestamp(now, days.completed, index),
    };
  });
}

/** Works out a believable history, in days from today: created, then started, then finished. */
function scheduleTask(task: TaskSeed, index: number, project: ProjectSeed) {
  const completed = task.status === "done" ? Math.min((task.due ?? 0) - (index % 3), -1) : null;
  const latestStart = completed === null ? -2 : completed - 1;
  const lead = 10 + ((index * 7) % 11);
  const created = Math.max(
    project.created,
    Math.min((completed ?? task.due ?? 0) - lead, latestStart),
  );

  const isStarted = task.status !== "todo" && task.status !== "backlog";
  const started = isStarted ? created + 1 : null;
  const updated = completed ?? (isStarted ? Math.min(Math.round(created * 0.4), -1) : created);
  return { created, started, updated, completed };
}

function buildActivity(
  projects: ProjectDraft[],
  tasks: TaskDraft[],
  comments: CommentDraft[],
): ActivityDraft[] {
  const projectOf = new Map(tasks.map((task) => [task.id, task.projectId]));

  const records: Omit<ActivityDraft, "id">[] = [
    ...projects.map((project) => ({
      type: "project-created" as const,
      actorId: project.leadId,
      projectId: project.id,
      createdAt: project.createdAt,
    })),
    ...tasks.map((task) => ({
      type: "task-created" as const,
      actorId: task.reporterId,
      projectId: task.projectId,
      taskId: task.id,
      createdAt: task.createdAt,
    })),
    ...tasks.flatMap((task) => {
      const move = seedMoves[task.status];
      if (!move) return [];
      return {
        type: "task-moved" as const,
        ...move,
        actorId: task.assigneeId ?? task.reporterId,
        projectId: task.projectId,
        taskId: task.id,
        createdAt: task.updatedAt,
      };
    }),
    ...comments.map((comment) => ({
      type: "task-commented" as const,
      actorId: comment.authorId,
      projectId: projectOf.get(comment.taskId) ?? "",
      taskId: comment.taskId,
      createdAt: comment.createdAt,
    })),
  ];

  return records
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, RECENT_ACTIVITY)
    .map((record, index) => ({ ...record, id: `activity-${index + 1}` }) as ActivityDraft);
}

/** The last move that put a task in each column. */
const seedMoves: Partial<Record<TaskStatus, { from: TaskStatus; to: TaskStatus }>> = {
  "in-progress": { from: "todo", to: "in-progress" },
  "in-review": { from: "in-progress", to: "in-review" },
  done: { from: "in-review", to: "done" },
};

function day(now: Date, offset: number): string {
  return toDateString(addDays(now, offset));
}

/** A time during the working day, varied so records don't all share one minute. */
function timestamp(now: Date, offset: number, variant: number): string {
  return new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate() + offset,
      8 + ((variant * 5) % 9),
      (variant * 17) % 60,
    ),
  ).toISOString();
}

function memberId(key: MemberKey): string {
  return `member-${key}`;
}

function byId<T extends { id: string }>(records: T[]): Record<string, T> {
  return Object.fromEntries(records.map((record) => [record.id, record]));
}
