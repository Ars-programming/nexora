import type { CollectionName, Entities } from "@/lib/schemas";
import { createCollectionStore, type CollectionStore } from "./lib/collection";

export const useProjectsStore = createCollectionStore<Entities["projects"]>();
export const useTasksStore = createCollectionStore<Entities["tasks"]>();
export const useTeamStore = createCollectionStore<Entities["members"]>();
export const useCommentsStore = createCollectionStore<Entities["comments"]>();
export const useNotificationsStore = createCollectionStore<Entities["notifications"]>();
export const useActivityStore = createCollectionStore<Entities["activity"]>();

/** The store for each collection the API knows about. */
export const collectionStores: { [C in CollectionName]: CollectionStore<Entities[C]> } = {
  projects: useProjectsStore,
  tasks: useTasksStore,
  members: useTeamStore,
  comments: useCommentsStore,
  notifications: useNotificationsStore,
  activity: useActivityStore,
};
