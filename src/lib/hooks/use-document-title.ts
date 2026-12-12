"use client";

import { useEffect } from "react";

/** Names the browser tab after what the page shows, once the data is in. */
export function useDocumentTitle(title: string | undefined) {
  useEffect(() => {
    // The next page sets its own title as it opens, so this one isn't put back.
    if (title) document.title = `${title} — NEXORA`;
  }, [title]);
}
