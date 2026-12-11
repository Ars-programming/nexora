import { api, validate, type Deleted } from "@/lib/api";
import { buildTask, moveTask as planMove, patchTask } from "@/lib/domain/task";
import {
  createTaskSchema,
  moveTaskSchema,
  updateTaskSchema,
  type CreateTaskInput,
  type MoveTaskInput,
  type Task,
  type TaskId,
  type UpdateTaskInput,
} from "@/lib/schemas";
import { nowTimestamp } from "@/lib/utils/dates";
import { createId } from "@/lib/utils/id";
import { dropRecords, editRecord, putRecord } from "../lib/collection";
import { runMutation } from "../lib/mutation";
import { confirmedVersion, getRecords, requireCurrentUserId, requireRecord } from "../lib/read";
import { projectQueue } from "./keys";
import { refreshWorkspace } from "./workspace";

// Each is async, so bad input rejects like any other failure. The optimistic change still
// shows at once, because an async function runs straight through to its first await.

export async function createTask(input: CreateTaskInput): Promise<Task> {
  const details = validate(createTaskSchema, input);
  const project = requireRecord("projects", details.projectId);
  const id = details.id ?? createId<TaskId>();

  // Counts tasks that are still being saved, so two quick ones don't show the same number.
  const numbers = Object.values(getRecords("tasks"))
    .filter((task) => task.projectId === project.id)
    .map((task) => task.number);
  const task = buildTask(details, {
    id,
    number: Math.max(project.taskCounter, ...numbers) + 1,
    reporterId: requireCurrentUserId(),
    tasks: Object.values(getRecords("tasks")),
    now: nowTimestamp(),
  });

  return runMutation({
    key: projectQueue(project.id),
    optimistic: [{ collection: "tasks", apply: putRecord(task) }],
    request: () => api.tasks.create({ ...details, id }),
  });
}

export async function updateTask(id: TaskId, input: UpdateTaskInput): Promise<Task> {
  const task = requireRecord("tasks", id);
  const patch = validate(updateTaskSchema, input);
  const now = nowTimestamp();

  return runMutation({
    key: projectQueue(task.projectId),
    optimistic: [
      {
        collection: "tasks",
        apply: editRecord(id, (current, records) =>
          patchTask(current, patch, { tasks: Object.values(records), now }),
        ),
      },
    ],
    request: () => api.tasks.update(id, patch, versionOf(id)),
    onConflict: refreshWorkspace,
  });
}

export async function moveTask(id: TaskId, input: MoveTaskInput): Promise<Task> {
  const task = requireRecord("tasks", id);
  const target = validate(moveTaskSchema, input);
  const now = nowTimestamp();

  return runMutation({
    key: projectQueue(task.projectId),
    optimistic: [
      {
        collection: "tasks",
        apply: (records) => {
          const current = records[id];
          if (!current) return records;
          const moved = planMove(current, target, { tasks: Object.values(records), now });
          return { ...records, ...Object.fromEntries(moved.map((item) => [item.id, item])) };
        },
      },
    ],
    request: () => api.tasks.move(id, target, versionOf(id)),
    onConflict: refreshWorkspace,
  });
}

export async function deleteTask(id: TaskId): Promise<Deleted> {
  const task = requireRecord("tasks", id);
  return runMutation({
    key: projectQueue(task.projectId),
    optimistic: [{ collection: "tasks", apply: dropRecords((item) => item.id === id) }],
    request: () => api.tasks.remove(id),
  });
}

export async function deleteTasks(ids: readonly TaskId[]): Promise<Deleted> {
  const removing = new Set(ids);
  return runMutation({
    key: "bulk",
    optimistic: [{ collection: "tasks", apply: dropRecords((item) => removing.has(item.id)) }],
    request: () => api.tasks.removeMany(ids),
  });
}

/** Read when the request is sent, since an earlier edit in the queue may have raised it. */
function versionOf(id: TaskId): { version?: number } {
  const version = confirmedVersion("tasks", id);
  return version === undefined ? {} : { version };
}
