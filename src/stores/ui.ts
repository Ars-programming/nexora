import { create } from "zustand";
import type { ProjectId } from "@/lib/schemas";

/** Which of the dialogs that can be opened from anywhere is open. */
export type OpenDialog =
  | { type: "palette" }
  /** Without an ID, this creates a project. */
  | { type: "project"; id?: ProjectId }
  | { type: "shortcuts" }
  | { type: "reset" };

export const useUiStore = create<{ dialog: OpenDialog | null }>(() => ({ dialog: null }));

export function openDialog(dialog: OpenDialog): void {
  useUiStore.setState({ dialog });
}

export function closeDialog(): void {
  useUiStore.setState({ dialog: null });
}
