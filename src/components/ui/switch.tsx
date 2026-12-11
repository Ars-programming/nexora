"use client";

import { Switch as SwitchPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";
import { useFieldControl } from "./field";

export function Switch({ className, ...props }: ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "inline-flex h-6 w-10 shrink-0 cursor-pointer items-center rounded-full border border-border-strong bg-surface-3 px-[3px] transition-colors disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-accent data-[state=checked]:bg-accent",
        className,
      )}
      {...useFieldControl(props)}
    >
      <SwitchPrimitive.Thumb className="size-4 rounded-full bg-fg-muted transition-transform duration-(--duration-base) data-[state=checked]:translate-x-4 data-[state=checked]:bg-fg-on-accent" />
    </SwitchPrimitive.Root>
  );
}
