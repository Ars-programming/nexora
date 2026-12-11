"use client";

import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";
import { useFieldControl } from "./field";

/** Shared look for text-entry controls. 16px text on mobile stops iOS from zooming on focus. */
export const controlStyles =
  "border-border-strong bg-surface-1 text-fg placeholder:text-fg-subtle hover:border-fg-subtle aria-invalid:border-danger aria-invalid:focus-visible:outline-danger disabled:bg-surface-2 w-full min-w-0 rounded-sm border text-md transition-colors disabled:cursor-not-allowed disabled:opacity-60 md:text-base";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      data-slot="input"
      className={cn(controlStyles, "h-9 px-3", className)}
      {...useFieldControl(props)}
    />
  );
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(controlStyles, "field-sizing-content min-h-20 px-3 py-2", className)}
      {...useFieldControl(props)}
    />
  );
}
