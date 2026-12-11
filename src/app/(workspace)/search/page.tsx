import type { Metadata } from "next";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { WorkspaceGate } from "@/features/shell/workspace-gate";
import { SearchPage } from "@/features/search/search-page";

export const metadata: Metadata = { title: "Search" };

export default function Page() {
  return (
    <WorkspaceGate fallback={<PageSkeleton title="Search" variant="rows" />}>
      <SearchPage />
    </WorkspaceGate>
  );
}
