import type { Metadata } from "next";
import { SkeletonCard } from "@/components/ui";
import { ShortcutSettings } from "@/features/settings/shortcut-settings";
import { WorkspaceGate } from "@/features/shell/workspace-gate";

export const metadata: Metadata = { title: "Keyboard shortcuts" };

export default function Page() {
  return (
    <WorkspaceGate fallback={<SkeletonCard />}>
      <ShortcutSettings />
    </WorkspaceGate>
  );
}
