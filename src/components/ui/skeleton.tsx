import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/** Decorative. Wrap a group of them in SkeletonRegion so the wait is announced once. */
export function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn(
        "animate-shimmer rounded-sm bg-surface-3 bg-[linear-gradient(100deg,transparent_35%,color-mix(in_oklch,var(--surface-1)_70%,transparent)_50%,transparent_65%)] bg-[length:200%_100%]",
        className,
      )}
      {...props}
    />
  );
}

export function SkeletonRegion({
  label = "Loading",
  className,
  children,
}: {
  label?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div role="status" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

export function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div className={cn("grid gap-2.5", className)}>
      {Array.from({ length: lines }, (_, line) => (
        <Skeleton key={line} className={cn("h-3", line === lines - 1 && lines > 1 && "w-3/5")} />
      ))}
    </div>
  );
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={cn("grid gap-5 rounded-md border border-border bg-surface-1 p-5", className)}>
      <div className="flex items-center gap-3">
        <Skeleton className="size-8 rounded-full" />
        <Skeleton className="h-3 w-32" />
      </div>
      <SkeletonText />
    </div>
  );
}

export function SkeletonRows({ rows = 4, className }: { rows?: number; className?: string }) {
  return (
    <div className={cn("rounded-md border border-border bg-surface-1 px-4", className)}>
      {Array.from({ length: rows }, (_, row) => (
        <div
          key={row}
          className="flex h-12 items-center gap-4 border-b border-border last:border-0"
        >
          <Skeleton className="h-3 w-10" />
          <Skeleton className="h-3 flex-1" />
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>
      ))}
    </div>
  );
}
