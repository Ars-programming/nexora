"use client";

import { Popover as PopoverPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";
import { panelStyles } from "./panel-styles";

export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;
export const PopoverClose = PopoverPrimitive.Close;

/** Give it an aria-label or aria-labelledby: the panel is announced as a dialog. */
export function PopoverContent({
  className,
  ...props
}: ComponentProps<typeof PopoverPrimitive.Content>) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        data-slot="popover"
        sideOffset={6}
        collisionPadding={12}
        className={cn(panelStyles, "w-72 max-w-[calc(100vw-1.5rem)] p-4", className)}
        {...props}
      />
    </PopoverPrimitive.Portal>
  );
}
