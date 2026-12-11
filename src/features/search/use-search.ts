"use client";

import { useMemo } from "react";
import {
  useActiveProjects,
  useActiveTasks,
  useCommentRecords,
  useProjectRecords,
  useTeam,
} from "@/stores";
import { searchWorkspace } from "./search";

export function useSearch(query: string) {
  const projects = useActiveProjects();
  const tasks = useActiveTasks();
  const people = useTeam();
  const comments = useCommentRecords();
  const projectRecords = useProjectRecords();
  return useMemo(() => {
    const ids = new Set(tasks.map(({ id }) => id));
    return searchWorkspace(query, {
      projects,
      tasks,
      people,
      comments: Object.values(comments).filter(({ taskId }) => ids.has(taskId)),
      projectRecords,
    });
  }, [query, projects, tasks, people, comments, projectRecords]);
}
