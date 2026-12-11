import { z } from "zod";
import { activitySchema, type Activity, type ProjectId } from "@/lib/schemas";
import { query, type RequestOptions } from "./request";

type ActivityFilter = { projectId?: ProjectId; limit?: number };

/** Newest first. History is written by the other calls, so there is nothing to create here. */
export function list(filter: ActivityFilter = {}, options?: RequestOptions): Promise<Activity[]> {
  return query(
    "activity.list",
    z.array(activitySchema),
    (db) =>
      Object.values(db.activity)
        .filter(({ projectId }) => !filter.projectId || projectId === filter.projectId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, filter.limit),
    options,
  );
}
