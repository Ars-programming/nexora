"use client";

import { CircleAlert } from "lucide-react";
import { createContext, use, useId, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { Label } from "./label";

type FieldControl = {
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean | "true" | "false" | "grammar" | "spelling";
};

const FieldContext = createContext<FieldControl | null>(null);

/** Connects a form control to its Field. Props passed to the control win. */
export function useFieldControl<T extends FieldControl>(props: T): T {
  const field = use(FieldContext);
  return field ? { ...field, ...props } : props;
}

type FieldProps = {
  label: ReactNode;
  description?: ReactNode;
  /** When set, the control is marked invalid and described by this message. */
  error?: ReactNode;
  /** Use "inline" for a checkbox or switch. */
  layout?: "stacked" | "inline";
  className?: string;
  children: ReactNode;
};

export function Field({
  label,
  description,
  error,
  layout = "stacked",
  className,
  children,
}: FieldProps) {
  const id = useId();
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;
  const describedBy = [description && descriptionId, error && errorId].filter(Boolean).join(" ");

  const control: FieldControl = { id };
  if (describedBy) control["aria-describedby"] = describedBy;
  if (error) control["aria-invalid"] = true;

  const text = (
    <>
      {description ? (
        <p id={descriptionId} className="text-sm text-fg-muted">
          {description}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="flex items-start gap-1.5 text-sm text-danger-fg">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      ) : null}
    </>
  );

  return (
    <FieldContext value={control}>
      {layout === "inline" ? (
        <div data-slot="field" className={cn("flex items-start gap-3", className)}>
          {children}
          <div className="grid gap-0.5">
            <Label htmlFor={id}>{label}</Label>
            {text}
          </div>
        </div>
      ) : (
        <div data-slot="field" className={cn("grid content-start gap-1.5", className)}>
          <Label htmlFor={id}>{label}</Label>
          {children}
          {text}
        </div>
      )}
    </FieldContext>
  );
}
