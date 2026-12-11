import type { Metadata } from "next";
import { SkeletonCard } from "@/components/ui";
import { ProfileSettings } from "@/features/settings/profile-settings";
import { WorkspaceGate } from "@/features/shell/workspace-gate";

export const metadata: Metadata = { title: "Profile settings" };

export default function Page() {
  return (
    <WorkspaceGate fallback={<SkeletonCard />}>
      <ProfileSettings />
    </WorkspaceGate>
  );
}
