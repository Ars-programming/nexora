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
import { commentsOnTask, recentActivity, sortedNotifications, unreadCount } from "./selectors/feed";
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

export function useNotifications() {
  const notifications = useNotificationsStore(selectRecords);
  return useMemo(() => sortedNotifications(notifications), [notifications]);
}

export function useUnreadCount(): number {
  return useNotificationsStore((state) => unreadCount(selectRecords(state)));
}

export function useRecentActivity(projectId?: ProjectId, limit?: number) {
  const activity = useActivityStore(selectRecords);
  return useMemo(
    () => recentActivity(activity, { projectId, limit }),
    [activity, projectId, limit],
  );
}
