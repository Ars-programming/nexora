import type { Metadata } from "next";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { WorkspaceGate } from "@/features/shell/workspace-gate";
import { NotificationsPage } from "@/features/notifications/notifications-page";

export const metadata: Metadata = { title: "Notifications" };

export default function Page() {
  return (
    <WorkspaceGate fallback={<PageSkeleton title="Notifications" variant="rows" />}>
      <NotificationsPage />
    </WorkspaceGate>
  );
}
