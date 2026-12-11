"use client";

import { CrashActions } from "@/components/layout/crash-actions";

export default function WorkspaceError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div role="alert" className="grid justify-items-center glow px-6 py-24 text-center">
      <h1 className="text-xl font-semibold">This page stopped working</h1>
      <p className="mt-2 max-w-md text-fg-muted">
        Try again first. If it keeps happening, resetting the demo data usually fixes it.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <CrashActions onRetry={retry} />
      </div>
    </div>
  );
}
