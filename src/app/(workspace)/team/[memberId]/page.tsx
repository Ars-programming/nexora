import type { Metadata } from "next";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { memberSeeds } from "@/data/seed/members";
import { WorkspaceGate } from "@/features/shell/workspace-gate";
import { MemberPage } from "@/features/team/member-page";

export const metadata: Metadata = { title: "Profile" };

/** The demo team is built ahead of time. Anyone else is built when first visited. */
export function generateStaticParams() {
  return Object.keys(memberSeeds).map((key) => ({ memberId: `member-${key}` }));
}

export default function Page() {
  return (
    <WorkspaceGate fallback={<PageSkeleton variant="cards" />}>
      <MemberPage />
    </WorkspaceGate>
  );
}
