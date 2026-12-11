"use client";

import { useMemo } from "react";
import type { MemberId, ProjectId, TaskId } from "@/lib/schemas";
import {
  useActivityStore,
  useCommentsStore,
  useNotificationsStore,
  useProjectsStore,
  useTasksStore,
  useTeamStore,
} from "./collections";
import { selectRecord, selectRecords } from "./lib/collection";
import { usePreferencesStore } from "./preferences";
import { commentsOnTask, recentActivity, sortedNotifications } from "./selectors/feed";
import { boardColumns, projectProgress, tasksInProject } from "./selectors/tasks";
import { activeMembers, sortedProjects } from "./selectors/team";
import { useWorkspaceStore } from "./workspace";

// Each hook reads from its store and derives the rest, so nothing is stored twice.

/** False on the server and until the data has loaded. Show a skeleton meanwhile. */
export function useHydrated(): boolean {
  return useWorkspaceStore((state) => state.status === "ready");
}

export function useProjects() {
  const records = useProjectsStore(selectRecords);
  return useMemo(() => sortedProjects(records), [records]);
}

/** Projects that aren't archived. */
export function useActiveProjects() {
  const projects = useProjects();
  return useMemo(() => projects.filter(({ archived }) => !archived), [projects]);
}

/** Looks a project up by the key in its address. Capital letters don't matter. */
export function useProjectByKey(key: string) {
  const projects = useProjects();
  return projects.find((project) => project.key === key.toUpperCase());
}

/** Tasks in projects that aren't archived. */
export function useActiveTasks() {
  const tasks = useTasksStore(selectRecords);
  const projects = useProjectsStore(selectRecords);
  return useMemo(
    () => Object.values(tasks).filter((task) => projects[task.projectId]?.archived === false),
    [tasks, projects],
  );
}

/** Every record of a kind, for looking things up by ID. */
export const useProjectRecords = () => useProjectsStore(selectRecords);
export const useTaskRecords = () => useTasksStore(selectRecords);
export const useMemberRecords = () => useTeamStore(selectRecords);

export function useProject(id: ProjectId) {
  return useProjectsStore(selectRecord(id));
}

export function useProjectProgress(id: ProjectId) {
  const tasks = useTasksStore(selectRecords);
  return useMemo(() => projectProgress(tasks, id), [tasks, id]);
}

export function useTask(id: TaskId) {
  return useTasksStore(selectRecord(id));
}

/** Finds a task by its key, such as "CHK-17". */
export function useTaskByKey(key: string) {
  const tasks = useTasksStore(selectRecords);
  const [projectKey = "", number] = key.split("-");
  const project = useProjectByKey(projectKey);
  return Object.values(tasks).find(
    (task) => task.projectId === project?.id && task.number === Number(number),
  );
}

/** What has happened to a task, newest first. */
export function useTaskActivity(id: TaskId) {
  const activity = useActivityStore(selectRecords);
  return useMemo(
    () =>
      Object.values(activity)
        .filter((record) => "taskId" in record && record.taskId === id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [activity, id],
  );
}

/** How many comments each task has. */
export function useCommentCounts(): ReadonlyMap<TaskId, number> {
  const comments = useCommentsStore(selectRecords);
  return useMemo(() => {
    const counts = new Map<TaskId, number>();
    for (const { taskId } of Object.values(comments)) {
      counts.set(taskId, (counts.get(taskId) ?? 0) + 1);
    }
    return counts;
  }, [comments]);
}

export function useProjectTasks(id: ProjectId) {
  const tasks = useTasksStore(selectRecords);
  return useMemo(() => tasksInProject(tasks, id), [tasks, id]);
}

export function useBoard(id: ProjectId) {
  const tasks = useTasksStore(selectRecords);
  return useMemo(() => boardColumns(tasks, id), [tasks, id]);
}

export function useTeam() {
  const members = useTeamStore(selectRecords);
  return useMemo(() => activeMembers(members), [members]);
}

export function useMember(id: MemberId | null) {
  return useTeamStore(selectRecord(id));
}

export function useCurrentMember() {
  return useMember(useWorkspaceStore((state) => state.currentUserId));
}

export function useComments(taskId: TaskId) {
  const comments = useCommentsStore(selectRecords);
  return useMemo(() => commentsOnTask(comments, taskId), [comments, taskId]);
}

/** Leaves out the kinds that are switched off in settings. */
export function useNotifications() {
  const notifications = useNotificationsStore(selectRecords);
  const wanted = usePreferencesStore((state) => state.notifications);
  return useMemo(
    () => sortedNotifications(notifications).filter(({ type }) => wanted[type]),
    [notifications, wanted],
  );
}

export function useUnreadCount(): number {
  return useNotifications().filter(({ readAt }) => readAt === null).length;
}

/** What someone has been doing, newest first. */
export function useMemberActivity(id: MemberId, limit: number) {
  const activity = useActivityStore(selectRecords);
  return useMemo(
    () =>
      Object.values(activity)
        .filter(({ actorId }) => actorId === id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, limit),
    [activity, id, limit],
  );
}

export const useCommentRecords = () => useCommentsStore(selectRecords);

export function useRecentActivity(projectId?: ProjectId, limit?: number) {
  const activity = useActivityStore(selectRecords);
  return useMemo(
    () => recentActivity(activity, { projectId, limit }),
    [activity, projectId, limit],
  );
}
