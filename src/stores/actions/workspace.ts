import { api, toApiError, type Deleted } from "@/lib/api";
import type { Workspace } from "@/lib/api/workspace";
import { collectionNames, type Records } from "@/lib/schemas";
import { collectionStores } from "../collections";
import type { CollectionStore } from "../lib/collection";
import { queue, runMutation } from "../lib/mutation";
import { useWorkspaceStore } from "../workspace";

let loading: Promise<void> | null = null;

/** Loads everything once. Safe to call again: later calls share the first one's result. */
export function loadWorkspace(): Promise<void> {
  if (useWorkspaceStore.getState().status === "ready") return Promise.resolve();
  loading ??= load().finally(() => {
    loading = null;
  });
  return loading;
}

async function load(): Promise<void> {
  useWorkspaceStore.setState({ status: "loading", error: null });
  try {
    // The data is already in this browser, so the first page shows without a pretend wait.
    showWorkspace(await api.workspace.load({ immediate: true }));
  } catch (error) {
    useWorkspaceStore.setState({ status: "error", error: toApiError(error) });
  }
}

/** Fetches again in the background. If that fails, what is on screen stays. */
export async function refreshWorkspace(): Promise<void> {
  if (useWorkspaceStore.getState().status !== "ready") return;
  try {
    showWorkspace(await api.workspace.load());
  } catch {
    // The next refresh or save will try again.
  }
}

/** Replaces everything with the demo data, after any saves in progress. */
export function resetDemoData(): Promise<void> {
  return queue.runAlone(async () => {
    try {
      showWorkspace(await api.workspace.reset());
      useWorkspaceStore.setState(({ generation }) => ({ generation: generation + 1 }));
    } catch (error) {
      throw toApiError(error);
    }
  });
}

/** Replaces everything with an exported file, after any saves in progress. */
export function importWorkspace(text: string): Promise<void> {
  return queue.runAlone(async () => {
    try {
      showWorkspace(await api.workspace.importData(text));
      useWorkspaceStore.setState(({ generation }) => ({ generation: generation + 1 }));
    } catch (error) {
      throw toApiError(error);
    }
  });
}

export async function exportWorkspace(): Promise<string> {
  return api.workspace.exportData();
}

/** Undoes a delete. */
export async function restoreDeleted(deleted: Deleted): Promise<void> {
  await runMutation({ key: "restore", request: () => api.workspace.restore(deleted) });
}

function showWorkspace({ database, notice }: Workspace): void {
  for (const name of collectionNames) {
    const store = collectionStores[name] as CollectionStore<unknown>;
    // Changes still in flight stay on screen, on top of the new data.
    store.setState({ confirmed: database[name] as Records<unknown> });
  }
  useWorkspaceStore.setState({
    status: "ready",
    error: null,
    notice,
    currentUserId: database.currentUserId,
  });
}
