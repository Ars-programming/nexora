"use client";

import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

export type SortDirection = "ascending" | "descending" | "none";

type TableProps = ComponentProps<"table"> & {
  /** Names the scroll area for assistive technology. */
  label: string;
  /** Set a max height here to make the header stick. */
  containerClassName?: string;
};

/** Scrolls inside its own container. The container is focusable so the keyboard can scroll it. */
export function Table({ label, className, containerClassName, ...props }: TableProps) {
  return (
    <div
      data-slot="table-container"
      role="region"
      aria-label={label}
      tabIndex={0}
      className={cn(
        "relative w-full overflow-auto rounded-md border border-border bg-surface-1 shadow-sm",
        containerClassName,
      )}
    >
      <table
        data-slot="table"
        className={cn("w-full border-separate border-spacing-0 text-left text-base", className)}
        {...props}
      />
    </div>
  );
}

export function TableHeader(props: ComponentProps<"thead">) {
  return <thead data-slot="table-header" {...props} />;
}

export function TableBody({ className, ...props }: ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("[&>tr:last-child>*]:border-b-0", className)}
      {...props}
    />
  );
}

export function TableRow({ className, ...props }: ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "hover:[&>td]:bg-surface-2 data-[selected=true]:[&>td]:bg-accent-soft",
        className,
      )}
      {...props}
    />
  );
}

export function TableHead({ className, ...props }: ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      scope="col"
      className={cn(
        "sticky top-0 z-10 h-10 border-b border-border bg-surface-2 px-4 text-sm font-medium whitespace-nowrap text-fg-muted",
        className,
      )}
      {...props}
    />
  );
}

export function TableSortHead({
  direction,
  onSort,
  children,
  ...props
}: Omit<ComponentProps<"th">, "onClick"> & { direction: SortDirection; onSort: () => void }) {
  const Icon = { ascending: ArrowUp, descending: ArrowDown, none: ChevronsUpDown }[direction];
  return (
    <TableHead aria-sort={direction} {...props}>
      <button
        type="button"
        onClick={onSort}
        className="-mx-1.5 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-sm px-1.5 transition-colors hover:text-fg"
      >
        {children}
        <Icon
          aria-hidden="true"
          className={cn("size-3.5", direction !== "none" && "text-accent-fg")}
        />
      </button>
    </TableHead>
  );
}

export function TableCell({ className, ...props }: ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "h-(--row-height) border-b border-border px-4 whitespace-nowrap transition-colors",
        className,
      )}
      {...props}
    />
  );
}
