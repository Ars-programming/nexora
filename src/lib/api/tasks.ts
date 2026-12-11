import { z } from "zod";
import { buildTask, byPosition, moveTask, patchTask } from "@/lib/domain/task";
import {
  createTaskSchema,
  moveTaskSchema,
  taskSchema,
  updateTaskSchema,
  type CreateTaskInput,
  type MemberId,
  type MoveTaskInput,
  type Project,
  type ProjectId,
  type Task,
  type TaskId,
  type UpdateTaskInput,
} from "@/lib/schemas";
import { nowTimestamp } from "@/lib/utils/dates";
import { createId } from "@/lib/utils/id";
import { getRecord, type Deleted, type Transaction } from "./database";
import { ApiError, invalidField, validate } from "./errors";
import { logActivity } from "./log";
import { checkVersion, mutate, query, type Mutation, type RequestOptions } from "./request";

type TaskFilter = { projectId?: ProjectId; assigneeId?: MemberId };

export function list(filter: TaskFilter = {}, options?: RequestOptions): Promise<Task[]> {
  return query(
    "tasks.list",
    z.array(taskSchema),
    (db) =>
      Object.values(db.tasks)
        .filter(
          (task) =>
            (!filter.projectId || task.projectId === filter.projectId) &&
            (!filter.assigneeId || task.assigneeId === filter.assigneeId),
        )
        .sort(byPosition),
    options,
  );
}

export function get(id: TaskId, options?: RequestOptions): Promise<Task> {
  return query("tasks.get", taskSchema, (db) => getRecord(db.tasks, id), options);
}

export function create(input: CreateTaskInput, options?: RequestOptions): Promise<Mutation<Task>> {
  return mutate(
    "tasks.create",
    (tx) => {
      const details = validate(createTaskSchema, input);
      if (details.id && tx.has("tasks", details.id)) throw new ApiError("conflict");

      const project = tx.get("projects", details.projectId);
      checkAssignee(project, details.assigneeId);

      const number = project.taskCounter + 1;
      // The counter is bookkeeping, so it doesn't count as editing the project.
      tx.put("projects", { ...project, taskCounter: number });

      const task = tx.put(
        "tasks",
        buildTask(details, {
          id: details.id ?? createId<TaskId>(),
          number,
          reporterId: tx.currentUserId,
          tasks: tx.all("tasks"),
          now: nowTimestamp(),
        }),
      );
      logActivity(tx, { type: "task-created", projectId: project.id, taskId: task.id });
      return task;
    },
    options,
  );
}

type VersionedOptions = RequestOptions & {
  /** The version the edit is based on. Leave it out to skip the conflict check. */
  version?: number;
};

export function update(
  id: TaskId,
  input: UpdateTaskInput,
  { version, ...options }: VersionedOptions = {},
): Promise<Mutation<Task>> {
  return mutate(
    "tasks.update",
    (tx) => {
      const task = tx.get("tasks", id);
      checkVersion(task, version);
      const patch = validate(updateTaskSchema, input);
      if (patch.assigneeId !== undefined && patch.assigneeId !== task.assigneeId) {
        checkAssignee(tx.get("projects", task.projectId), patch.assigneeId);
      }
      const next = tx.put(
        "tasks",
        patchTask(task, patch, { tasks: tx.all("tasks"), now: nowTimestamp() }),
      );
      logTaskChange(tx, task, next);
      return next;
    },
    options,
  );
}

/** Moves a task to a place on the board. */
export function move(
  id: TaskId,
  input: MoveTaskInput,
  { version, ...options }: VersionedOptions = {},
): Promise<Mutation<Task>> {
  return mutate(
    "tasks.move",
    (tx) => {
      const task = tx.get("tasks", id);
      checkVersion(task, version);
      const target = validate(moveTaskSchema, input);
      const moved = moveTask(task, target, { tasks: tx.all("tasks"), now: nowTimestamp() });
      for (const changed of moved) tx.put("tasks", changed);
      const next = tx.get("tasks", id);
      logTaskChange(tx, task, next);
      return next;
    },
    options,
  );
}

export function remove(id: TaskId, options?: RequestOptions): Promise<Mutation<Deleted>> {
  return mutate(
    "tasks.remove",
    (tx) => {
      const { projectId, title } = tx.get("tasks", id);
      removeTask(tx, id);
      logActivity(tx, { type: "task-deleted", projectId, title });
      return tx.removed();
    },
    options,
  );
}

/** Removes several at once, so that they can all be brought back at once. */
export function removeMany(
  ids: readonly TaskId[],
  options?: RequestOptions,
): Promise<Mutation<Deleted>> {
  return mutate(
    "tasks.removeMany",
    (tx) => {
      for (const id of ids) {
        const { projectId, title } = tx.get("tasks", id);
        removeTask(tx, id);
        logActivity(tx, { type: "task-deleted", projectId, title });
      }
      return tx.removed();
    },
    options,
  );
}

/** Removes a task and everything that refers to it. */
export function removeTask(tx: Transaction, id: TaskId): void {
  for (const collection of ["comments", "notifications", "activity"] as const) {
    for (const record of tx.all(collection)) {
      if ("taskId" in record && record.taskId === id) tx.remove(collection, record.id);
    }
  }
  tx.remove("tasks", id);
}

function checkAssignee(project: Project, assigneeId: MemberId | null): void {
  if (assigneeId !== null && !project.memberIds.includes(assigneeId)) {
    throw invalidField("assigneeId", "Choose someone on the project.");
  }
}

function logTaskChange(tx: Transaction, before: Task, after: Task): void {
  const subject = { projectId: after.projectId, taskId: after.id };
  if (before.status !== after.status) {
    logActivity(tx, { type: "task-moved", ...subject, from: before.status, to: after.status });
  }
  if (before.assigneeId !== after.assigneeId) {
    logActivity(tx, { type: "task-assigned", ...subject, assigneeId: after.assigneeId });
  }
}
