import type { Metadata } from "next";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { Dashboard } from "@/features/dashboard/dashboard";
import { WorkspaceGate } from "@/features/shell/workspace-gate";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <WorkspaceGate fallback={<PageSkeleton />}>
      <Dashboard />
    </WorkspaceGate>
  );
}
