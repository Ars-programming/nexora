import { create } from "zustand";
import type { MemberId, ProjectId, TaskStatus } from "@/lib/schemas";

/** Which of the dialogs that can be opened from anywhere is open. */
export type OpenDialog =
  | { type: "palette" }
  /** Without an ID, this creates a project. */
  | { type: "project"; id?: ProjectId }
  /** Creates a task, with some of it filled in. */
  | { type: "task"; projectId?: ProjectId; status?: TaskStatus; dueDate?: string }
  /** Without an ID, this adds someone to the team. */
  | { type: "member"; id?: MemberId }
  | { type: "shortcuts" }
  | { type: "reset" };

export const useUiStore = create<{ dialog: OpenDialog | null }>(() => ({ dialog: null }));

export function openDialog(dialog: OpenDialog): void {
  useUiStore.setState({ dialog });
}

export function closeDialog(): void {
  useUiStore.setState({ dialog: null });
}
