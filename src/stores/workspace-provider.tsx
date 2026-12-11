"use client";

import { useEffect, type ReactNode } from "react";
import { toast } from "@/components/ui";
import { STORAGE_KEY } from "@/lib/api";
import type { Preferences } from "@/lib/schemas";
import { loadWorkspace, refreshWorkspace } from "./actions/workspace";
import { PREFERENCES_KEY, usePreferencesStore } from "./preferences";
import { useWorkspaceStore } from "./workspace";

/**
 * Loads saved data after the first render. The server can't see it, so reading it any sooner
 * would make the two disagree.
 */
export function WorkspaceProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    void usePreferencesStore.persist.rehydrate();
    applyPreferences(usePreferencesStore.getState());
    const stopApplying = usePreferencesStore.subscribe(applyPreferences);
    void loadWorkspace();

    const onStorage = ({ key }: StorageEvent) => {
      // A null key means another tab cleared everything.
      if (key === STORAGE_KEY || key === null) void refreshWorkspace();
      if (key === PREFERENCES_KEY || key === null) void usePreferencesStore.persist.rehydrate();
    };
    window.addEventListener("storage", onStorage);

    const stopWatching = useWorkspaceStore.subscribe(({ notice }, previous) => {
      if (notice !== previous.notice) showNotice(notice);
    });

    return () => {
      window.removeEventListener("storage", onStorage);
      stopWatching();
      stopApplying();
    };
  }, []);

  return children;
}

/** The accent and density are attributes, so CSS alone can respond to them. */
function applyPreferences({ accent, density }: Preferences): void {
  Object.assign(document.documentElement.dataset, { accent, density });
}

function showNotice(notice: ReturnType<typeof useWorkspaceStore.getState>["notice"]): void {
  if (notice === "recovered") {
    toast.warning("Your saved data couldn’t be read", {
      description: "We loaded the demo data instead and kept a backup in this browser.",
    });
  }
  if (notice === "not-saved") {
    toast.warning("Changes won’t be saved", {
      description: "This browser is blocking storage, or it’s full.",
    });
  }
}
