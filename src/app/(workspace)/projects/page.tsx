import type { Metadata } from "next";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { ProjectsPage } from "@/features/projects/projects-page";
import { WorkspaceGate } from "@/features/shell/workspace-gate";

export const metadata: Metadata = { title: "Projects" };

export default function Page() {
  return (
    <WorkspaceGate fallback={<PageSkeleton title="Projects" />}>
      <ProjectsPage />
    </WorkspaceGate>
  );
}
