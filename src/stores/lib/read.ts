import { ApiError } from "@/lib/api";
import type { CollectionName, Entities, Records } from "@/lib/schemas";
import { collectionStores } from "../collections";
import { useWorkspaceStore } from "../workspace";
import { selectRecords, type CollectionStore } from "./collection";

/** The records on screen right now, for use outside React. */
export function getRecords<C extends CollectionName>(collection: C): Records<Entities[C]> {
  const store = collectionStores[collection] as unknown as CollectionStore<Entities[C]>;
  return selectRecords(store.getState());
}

export function requireRecord<C extends CollectionName>(collection: C, id: string): Entities[C] {
  const record = getRecords(collection)[id];
  if (!record) throw new ApiError("not-found");
  return record;
}

/** The version the API last confirmed, for spotting edits made elsewhere. */
export function confirmedVersion(collection: "projects" | "tasks", id: string): number | undefined {
  return collectionStores[collection].getState().confirmed[id]?.version;
}

export function requireCurrentUserId() {
  const { currentUserId } = useWorkspaceStore.getState();
  if (!currentUserId) throw new ApiError("forbidden");
  return currentUserId;
}
