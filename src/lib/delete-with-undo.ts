import { toast } from "sonner";
import { toApiError, type Deleted } from "@/lib/api";
import { restoreDeleted } from "@/stores/actions/workspace";
import { attempt } from "./attempt";

/** Deletes something, then offers to bring it back. */
export async function deleteWithUndo(
  remove: () => Promise<Deleted>,
  message: string,
): Promise<boolean> {
  try {
    const deleted = await remove();
    toast.success(message, {
      duration: 8000,
      action: {
        label: "Undo",
        onClick: () => void attempt(() => restoreDeleted(deleted), { success: "Restored" }),
      },
    });
    return true;
  } catch (error) {
    toast.error(toApiError(error).message);
    return false;
  }
}
