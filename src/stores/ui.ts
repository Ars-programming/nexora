import { create } from "zustand";

/** Which of the dialogs that can be opened from anywhere is open. */
export type OpenDialog = { type: "palette" } | { type: "shortcuts" } | { type: "reset" };

export const useUiStore = create<{ dialog: OpenDialog | null }>(() => ({ dialog: null }));

export function openDialog(dialog: OpenDialog): void {
  useUiStore.setState({ dialog });
}

export function closeDialog(): void {
  useUiStore.setState({ dialog: null });
}
