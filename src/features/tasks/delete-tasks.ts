import { deleteWithUndo } from "@/lib/delete-with-undo";
import type { TaskId } from "@/lib/schemas";
import { plural } from "@/lib/utils/format";
import { deleteTasks } from "@/stores";

export function deleteTasksWithUndo(ids: TaskId[]): Promise<boolean> {
  return deleteWithUndo(() => deleteTasks(ids), `${plural(ids.length, "task")} deleted`);
}
