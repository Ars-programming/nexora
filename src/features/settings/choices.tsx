"use client";

import { useId, type ReactNode } from "react";

type ChoicesProps<T extends string> = {
  legend: string;
  value: T | undefined;
  options: readonly { value: T; label: string; icon?: ReactNode }[];
  onChange: (value: T) => void;
};

/** A few options side by side, one of which is on. */
export function Choices<T extends string>({ legend, value, options, onChange }: ChoicesProps<T>) {
  const name = useId();
  return (
    <fieldset>
      <legend className="text-sm font-medium">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((option) => (
          <label key={option.value} className="relative cursor-pointer">
            <input
              type="radio"
              name={name}
              className="peer sr-only"
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            <span className="flex h-10 items-center gap-2.5 rounded-sm border border-border bg-surface-1 px-4 font-medium text-fg-muted transition-colors peer-checked:border-accent peer-checked:bg-accent-soft peer-checked:text-accent-fg peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring hover:border-border-strong [&_svg]:size-4">
              {option.icon}
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
