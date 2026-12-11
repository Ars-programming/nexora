import type { Metadata } from "next";
import { SkeletonCard } from "@/components/ui";
import { AppearanceSettings } from "@/features/settings/appearance-settings";
import { WorkspaceGate } from "@/features/shell/workspace-gate";

export const metadata: Metadata = { title: "Appearance settings" };

export default function Page() {
  return (
    <WorkspaceGate fallback={<SkeletonCard />}>
      <AppearanceSettings />
    </WorkspaceGate>
  );
}
