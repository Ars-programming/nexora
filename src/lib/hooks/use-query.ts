"use client";

import { useSearchParams } from "next/navigation";

/** Reads one value from the query string. */
export function useQuery(name: string): string {
  return useSearchParams().get(name) ?? "";
}

/**
 * Changes the query string. Filters replace the current entry, so Back leaves the page; things
 * that open on top of it, such as a task, push a new one, so Back closes them.
 */
export function setQuery(
  changes: Record<string, string | null>,
  history: "replace" | "push" = "replace",
): void {
  const url = new URL(window.location.href);
  for (const [name, value] of Object.entries(changes)) {
    if (value) url.searchParams.set(name, value);
    else url.searchParams.delete(name);
  }
  if (url.href === window.location.href) return;
  if (history === "push") window.history.pushState(null, "", url);
  else window.history.replaceState(null, "", url);
}
