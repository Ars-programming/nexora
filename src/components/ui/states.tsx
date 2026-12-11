"use client";

import { RotateCw, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { Button } from "./button";

type StateProps = {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
};

function StateFrame({
  mark,
  title,
  description,
  action,
  className,
  role,
}: StateProps & { mark: ReactNode; role?: "alert" }) {
  return (
    <div
      role={role}
      className={cn(
        "flex flex-col items-center justify-center rounded-md border border-dashed border-border px-6 py-12 text-center",
        className,
      )}
    >
      {mark}
      <p className="mt-5 text-md font-semibold tracking-tight">{title}</p>
      {description ? (
        <p className="mt-1.5 max-w-sm text-base text-pretty text-fg-muted">{description}</p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

/** The icon sits in an open iris: the same mark that stands for work not yet started. */
export function EmptyState({ icon, className, ...props }: StateProps & { icon: ReactNode }) {
  return (
    <StateFrame
      className={cn("glow", className)}
      mark={
        <span
          aria-hidden="true"
          className="grid size-20 place-items-center rounded-full border border-dashed border-accent/40"
        >
          <span className="grid size-13 place-items-center rounded-full border border-accent/50 bg-surface-1 text-accent-fg [&_svg]:size-5">
            {icon}
          </span>
        </span>
      }
      {...props}
    />
  );
}

export function ErrorState({
  title = "Something went wrong",
  onRetry,
  ...props
}: Omit<StateProps, "title" | "action"> & { title?: string; onRetry: () => void }) {
  return (
    <StateFrame
      role="alert"
      mark={
        <span
          aria-hidden="true"
          className="grid size-13 place-items-center rounded-full bg-danger-soft text-danger-fg"
        >
          <TriangleAlert className="size-5" />
        </span>
      }
      title={title}
      action={
        <Button variant="secondary" onClick={onRetry}>
          <RotateCw aria-hidden="true" />
          Try again
        </Button>
      }
      {...props}
    />
  );
}
