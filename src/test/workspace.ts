import { configureSimulation, resetSimulation } from "@/lib/api";
import { closeDatabase } from "@/lib/api/database";
import type { MemberId, ProjectId, TaskId } from "@/lib/schemas";
import { collectionStores, resetPreferences, useWorkspaceStore } from "@/stores";
import type { CollectionStore } from "@/stores/lib/collection";

/** Puts everything back to how it is on a first visit, with no waiting on the API. */
export function startFresh(): void {
  closeDatabase();
  resetSimulation();
  configureSimulation({ latency: [0, 0] });
  for (const store of Object.values(collectionStores) as CollectionStore<unknown>[]) {
    store.setState(store.getInitialState(), true);
  }
  useWorkspaceStore.setState(useWorkspaceStore.getInitialState(), true);
  resetPreferences();
  window.localStorage.clear();
}

export const projectId = (key: string) => `project-${key.toLowerCase()}` as ProjectId;
export const taskId = (key: string) => `task-${key.toLowerCase()}` as TaskId;
export const memberId = (key: string) => `member-${key}` as MemberId;
