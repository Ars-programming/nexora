import type { Metadata } from "next";
import { SkeletonCard } from "@/components/ui";
import { NotificationSettings } from "@/features/settings/notification-settings";
import { WorkspaceGate } from "@/features/shell/workspace-gate";

export const metadata: Metadata = { title: "Notification settings" };

export default function Page() {
  return (
    <WorkspaceGate fallback={<SkeletonCard />}>
      <NotificationSettings />
    </WorkspaceGate>
  );
}
