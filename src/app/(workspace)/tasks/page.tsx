import type { Metadata } from "next";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { WorkspaceGate } from "@/features/shell/workspace-gate";
import { TasksPage } from "@/features/tasks/tasks-page";

export const metadata: Metadata = { title: "Tasks" };

export default function Page() {
  return (
    <WorkspaceGate fallback={<PageSkeleton title="Tasks" variant="rows" />}>
      <TasksPage />
    </WorkspaceGate>
  );
}
