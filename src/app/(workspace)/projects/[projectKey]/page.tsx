import type { Metadata } from "next";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { projectSeeds } from "@/data/seed/projects";
import { ProjectPage } from "@/features/projects/project-page";
import { WorkspaceGate } from "@/features/shell/workspace-gate";

export const metadata: Metadata = { title: "Project" };

/** The demo projects are built ahead of time. Any others are built when first visited. */
export function generateStaticParams() {
  return projectSeeds.map(({ key }) => ({ projectKey: key.toLowerCase() }));
}

export default function Page() {
  return (
    <WorkspaceGate fallback={<PageSkeleton />}>
      <ProjectPage />
    </WorkspaceGate>
  );
}
