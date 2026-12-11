"use client";

import { Tooltip as TooltipPrimitive } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export function TooltipProvider({ children }: { children: ReactNode }) {
  return (
    <TooltipPrimitive.Provider delayDuration={400} skipDelayDuration={200}>
      {children}
    </TooltipPrimitive.Provider>
  );
}

type TooltipProps = {
  content: ReactNode;
  /** The focusable element the tooltip describes. */
  children: ReactNode;
} & Pick<ComponentProps<typeof TooltipPrimitive.Content>, "side" | "align" | "className">;

/** For short hints only. Touch users may never see it, so never put essential content here. */
export function Tooltip({ content, children, className, ...props }: TooltipProps) {
  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
          data-slot="tooltip"
          sideOffset={6}
          collisionPadding={12}
          className={cn(
            "z-50 max-w-64 animate-pop-in rounded-sm bg-fg px-2.5 py-1.5 text-sm text-pretty text-background shadow-md",
            className,
          )}
          {...props}
        >
          {content}
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}
