"use client";

import type { ReactNode } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger } from "./select";

export type Option<T extends string = string> = { value: T; label: string; icon?: ReactNode };

type OptionSelectProps<T extends string> = {
  value: T;
  options: readonly Option<T>[];
  onChange: (value: T) => void;
  /** Names the control where there is no visible label. */
  "aria-label"?: string;
  placeholder?: string;
  className?: string;
};

/** A select for a plain list of options. */
export function OptionSelect<T extends string>({
  value,
  options,
  onChange,
  placeholder,
  className,
  ...props
}: OptionSelectProps<T>) {
  return (
    <Select value={value} onValueChange={(next) => onChange(next as T)}>
      <SelectTrigger className={className} placeholder={placeholder} {...props} />
      <SelectContent>
        {options.map(({ value, label, icon }) => (
          <SelectItem key={value} value={value}>
            <span className="inline-flex items-center gap-2">
              {icon}
              {label}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** Turns a table of labels into options, in the order of the values. */
export function toOptions<T extends string>(
  values: readonly T[],
  labels: Record<T, string>,
): Option<T>[] {
  return values.map((value) => ({ value, label: labels[value] }));
}
