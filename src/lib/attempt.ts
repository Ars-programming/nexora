import { toast } from "sonner";
import { toApiError } from "@/lib/api";

/**
 * Runs a save. If it fails, the change has already been undone on screen, so this says why and,
 * when trying again might work, offers to. Returns whether it worked.
 */
export async function attempt(
  save: () => Promise<unknown>,
  { success }: { success?: string } = {},
): Promise<boolean> {
  try {
    await save();
    if (success) toast.success(success);
    return true;
  } catch (cause) {
    const error = toApiError(cause);
    // Field problems say more than the general message does.
    const [field] = Object.values(error.fields);
    toast.error(field ?? error.message, {
      action: error.retryable
        ? { label: "Try again", onClick: () => void attempt(save, { success }) }
        : undefined,
    });
    return false;
  }
}
