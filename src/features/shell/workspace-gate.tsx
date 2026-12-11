"use client";

import { Suspense, type ReactNode } from "react";
import { ErrorState } from "@/components/ui";
import { loadWorkspace, useWorkspaceStore } from "@/stores";

/**
 * Holds a page back until its data is ready. The server always renders the fallback, so pages
 * inside can rely on having data, a query string, and today's date.
 */
export function WorkspaceGate({
  fallback,
  children,
}: {
  fallback: ReactNode;
  children: ReactNode;
}) {
  const status = useWorkspaceStore((state) => state.status);
  const error = useWorkspaceStore((state) => state.error);

  if (status === "error") {
    return (
      <ErrorState
        title="Your workspace didn’t load"
        description={error?.message}
        onRetry={() => void loadWorkspace()}
      />
    );
  }
  if (status !== "ready") return fallback;
  return (
    <Suspense fallback={fallback}>
      <div className="animate-rise">{children}</div>
    </Suspense>
  );
}
