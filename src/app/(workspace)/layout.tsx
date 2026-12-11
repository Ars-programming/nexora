import { Suspense, type ReactNode } from "react";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { AppShell } from "@/features/shell/app-shell";

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  // The address of a project or person made in the browser isn't known when the app is built.
  return (
    <Suspense
      fallback={
        <div className="gutter py-20">
          <PageSkeleton />
        </div>
      }
    >
      <AppShell>{children}</AppShell>
    </Suspense>
  );
}
