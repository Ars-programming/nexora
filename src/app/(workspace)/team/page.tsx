import type { Metadata } from "next";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { WorkspaceGate } from "@/features/shell/workspace-gate";
import { TeamPage } from "@/features/team/team-page";

export const metadata: Metadata = { title: "Team" };

export default function Page() {
  return (
    <WorkspaceGate fallback={<PageSkeleton title="Team" variant="cards" />}>
      <TeamPage />
    </WorkspaceGate>
  );
}
