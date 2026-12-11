"use client";

import { useState } from "react";
import { Button, ConfirmDialog } from "@/components/ui";
import { STORAGE_KEY } from "@/lib/api";

/** Ways out of a crash. Clearing the data helps when the data is what caused it. */
export function CrashActions({ onRetry }: { onRetry: () => void }) {
  const [isConfirming, setIsConfirming] = useState(false);
  return (
    <>
      <Button onClick={onRetry}>Try again</Button>
      <Button variant="secondary" onClick={() => setIsConfirming(true)}>
        Reset demo data
      </Button>
      <ConfirmDialog
        open={isConfirming}
        onOpenChange={setIsConfirming}
        title="Reset demo data?"
        description="Your changes will be lost, and the page will reload."
        action="Reset demo data"
        onConfirm={() => {
          try {
            window.localStorage.removeItem(STORAGE_KEY);
          } finally {
            window.location.reload();
          }
        }}
      />
    </>
  );
}
