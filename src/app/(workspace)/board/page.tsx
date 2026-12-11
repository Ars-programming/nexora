import type { Metadata } from "next";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { WorkspaceGate } from "@/features/shell/workspace-gate";
import { BoardPage } from "@/features/board/board-page";

export const metadata: Metadata = { title: "Board" };

export default function Page() {
  return (
    <WorkspaceGate fallback={<PageSkeleton title="Board" variant="cards" />}>
      <BoardPage />
    </WorkspaceGate>
  );
}
