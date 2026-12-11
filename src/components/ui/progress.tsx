"use client";

import { Progress as ProgressPrimitive } from "radix-ui";
import { cn } from "@/lib/utils/cn";

type ProgressProps = {
  /** From 0 to 100. */
  value: number;
  "aria-label": string;
  className?: string;
};

export function Progress({ value, className, ...props }: ProgressProps) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={clamped}
      className={cn("h-1.5 w-full overflow-hidden rounded-full bg-surface-3", className)}
      {...props}
    >
      <ProgressPrimitive.Indicator
        className="h-full rounded-full bg-accent transition-[width] duration-(--duration-slow)"
        style={{ width: `${clamped}%` }}
      />
    </ProgressPrimitive.Root>
  );
}
