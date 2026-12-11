"use client";

import { useState } from "react";
import { cn } from "@/lib/utils/cn";

type InlineTextProps = {
  label: string;
  value: string;
  placeholder?: string;
  maxLength?: number;
  /** Enter adds a line, rather than finishing. An empty value is allowed. */
  multiline?: boolean;
  className?: string;
  onSave: (value: string) => void;
};

/** Text that can be edited where it stands. Leaving it saves; Escape puts it back. */
export function InlineText({
  label,
  value,
  placeholder,
  maxLength,
  multiline = false,
  className,
  onSave,
}: InlineTextProps) {
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <textarea
      // The drawer looks for this, so that Escape doesn't close it as well.
      data-inline-edit=""
      aria-label={label}
      rows={1}
      value={draft ?? value}
      placeholder={placeholder}
      maxLength={maxLength}
      className={cn(
        "-mx-2 field-sizing-content w-[calc(100%+1rem)] resize-none rounded-sm border border-transparent bg-transparent px-2 py-1.5 transition-colors outline-none placeholder:text-fg-subtle hover:bg-surface-2 focus:border-accent focus:bg-surface-1",
        className,
      )}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={() => {
        const next = draft?.trim();
        setDraft(null);
        if (next === undefined || next === value || (!next && !multiline)) return;
        onSave(next);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setDraft(null);
          // After the old text is back, so that leaving doesn't save the new one.
          const field = event.currentTarget;
          requestAnimationFrame(() => field.blur());
        }
        const isDone = event.key === "Enter" && (!multiline || event.ctrlKey || event.metaKey);
        if (isDone && !event.nativeEvent.isComposing) {
          event.preventDefault();
          event.currentTarget.blur();
        }
      }}
    />
  );
}
