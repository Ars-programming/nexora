"use client";

import { useEffect } from "react";

/**
 * Names the browser tab after what the page shows, once the data is in. It edits the text of the
 * title Next.js renders, rather than replacing it, so Next.js can still set the next page's title.
 */
export function useDocumentTitle(title: string | undefined) {
  useEffect(() => {
    const text = document.querySelector("head > title")?.firstChild;
    if (!title || !text) return;
    const previous = text.nodeValue;
    const ours = `${title} — NEXORA`;
    text.nodeValue = ours;
    return () => {
      // Unless the next page has already named itself.
      if (text.nodeValue === ours) text.nodeValue = previous;
    };
  }, [title]);
}
