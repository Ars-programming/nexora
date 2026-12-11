import type { Metadata } from "next";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { WorkspaceGate } from "@/features/shell/workspace-gate";
import { CalendarPage } from "@/features/calendar/calendar-page";

export const metadata: Metadata = { title: "Calendar" };

export default function Page() {
  return (
    <WorkspaceGate fallback={<PageSkeleton title="Calendar" variant="rows" />}>
      <CalendarPage />
    </WorkspaceGate>
  );
}
