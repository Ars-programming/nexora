import type { Metadata } from "next";
import { SkeletonCard } from "@/components/ui";
import { DataSettings } from "@/features/settings/data-settings";
import { WorkspaceGate } from "@/features/shell/workspace-gate";

export const metadata: Metadata = { title: "Data settings" };

export default function Page() {
  return (
    <WorkspaceGate fallback={<SkeletonCard />}>
      <DataSettings />
    </WorkspaceGate>
  );
}
