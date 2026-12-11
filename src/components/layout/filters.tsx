"use client";

import { Search, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button, Input, OptionSelect, type Option } from "@/components/ui";
import { setQuery, useQuery } from "@/lib/hooks/use-query";
import { cn } from "@/lib/utils/cn";

/** A search box that keeps the query string up to date. */
export function SearchFilter({ label, param = "q" }: { label: string; param?: string }) {
  const query = useQuery(param);
  // Typing shows at once, and the query string catches up a moment later. The rest of the time
  // the box follows the query string, which other things can change.
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <div className="relative w-full sm:w-60">
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-subtle"
      />
      <Input
        type="search"
        aria-label={label}
        placeholder={label}
        value={draft ?? query}
        className="pl-9"
        onBlur={() => setDraft(null)}
        onChange={(event) => {
          setDraft(event.target.value);
          setQuery({ [param]: event.target.value });
        }}
      />
    </div>
  );
}

/** A select that keeps the query string up to date. */
export function SelectFilter<T extends string>({
  label,
  param,
  options,
  all,
  className,
}: {
  label: string;
  param: string;
  options: readonly Option<T>[];
  /** What choosing nothing in particular is called, such as "Any status". */
  all: string;
  className?: string;
}) {
  const value = useQuery(param);
  const isKnown = options.some((option) => option.value === value);
  return (
    <OptionSelect
      aria-label={label}
      value={isKnown ? value : "all"}
      options={[{ value: "all", label: all }, ...options]}
      onChange={(next) => setQuery({ [param]: next === "all" ? null : next })}
      className={cn("w-auto min-w-34 max-sm:flex-1", isKnown && "border-accent", className)}
    />
  );
}

/** Appears once a filter is on. */
export function ClearFilters({ params }: { params: string[] }) {
  const query = useSearchParams();
  if (!params.some((param) => query.get(param))) return null;
  return (
    <Button
      variant="ghost"
      onClick={() => setQuery(Object.fromEntries(params.map((param) => [param, null])))}
    >
      <X aria-hidden="true" />
      Clear
    </Button>
  );
}
