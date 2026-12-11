import type { ProjectId } from "@/lib/schemas";

/** A project and everything in it share one queue, because board moves affect many tasks. */
export function projectQueue(id: ProjectId): string {
  return `project:${id}`;
}
