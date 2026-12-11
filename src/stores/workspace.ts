import { create } from "zustand";
import type { ApiError, StorageNotice } from "@/lib/api";
import type { MemberId } from "@/lib/schemas";

export type WorkspaceState = {
  /** The server always renders "idle", so the first client render matches it. */
  status: "idle" | "loading" | "ready" | "error";
  error: ApiError | null;
  notice: StorageNotice | null;
  currentUserId: MemberId | null;
};

export const useWorkspaceStore = create<WorkspaceState>(() => ({
  status: "idle",
  error: null,
  notice: null,
  currentUserId: null,
}));
