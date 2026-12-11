"use client";

import { Tabs as TabsPrimitive } from "radix-ui";
import { createContext, use, type ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

type TabsVariant = "underline" | "pill";

const TabsVariantContext = createContext<TabsVariant>("underline");

export function Tabs({
  className,
  variant = "underline",
  ...props
}: ComponentProps<typeof TabsPrimitive.Root> & { variant?: TabsVariant }) {
  return (
    <TabsVariantContext value={variant}>
      <TabsPrimitive.Root data-slot="tabs" className={cn("min-w-0", className)} {...props} />
    </TabsVariantContext>
  );
}

export function TabsList({ className, ...props }: ComponentProps<typeof TabsPrimitive.List>) {
  const variant = use(TabsVariantContext);
  return (
    // Long tab lists scroll inside this box, so the page never does.
    <div className="max-w-full [scrollbar-width:none] overflow-x-auto">
      <TabsPrimitive.List
        data-slot="tabs-list"
        className={cn(
          "flex w-max",
          variant === "underline" && "min-w-full gap-1 border-b border-border",
          variant === "pill" && "gap-0.5 rounded-md border border-border bg-surface-2 p-1",
          className,
        )}
        {...props}
      />
    </div>
  );
}

export function TabsTrigger({ className, ...props }: ComponentProps<typeof TabsPrimitive.Trigger>) {
  const variant = use(TabsVariantContext);
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "relative inline-flex cursor-pointer items-center gap-2 text-base font-medium whitespace-nowrap text-fg-muted transition-colors hover:text-fg focus-visible:-outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 data-[state=active]:text-fg",
        variant === "underline" &&
          "h-10 rounded-sm px-3 after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full data-[state=active]:after:bg-accent",
        variant === "pill" &&
          "h-8 rounded-sm px-3 data-[state=active]:bg-surface-1 data-[state=active]:shadow-sm",
        className,
      )}
      {...props}
    />
  );
}

export function TabsContent({ className, ...props }: ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn("rounded-sm pt-4", className)}
      {...props}
    />
  );
}
