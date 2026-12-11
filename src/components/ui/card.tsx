import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

const cardVariants = cva("relative rounded-md border border-border bg-surface-1 shadow-sm", {
  variants: {
    interactive: {
      // Put a CardLink inside: it stretches over the card, so the whole card is one target.
      true: "transition-[border-color,transform] hover:-translate-y-px hover:border-border-strong has-[[data-slot=card-link]:focus-visible]:outline-2 has-[[data-slot=card-link]:focus-visible]:outline-offset-2 has-[[data-slot=card-link]:focus-visible]:outline-ring",
    },
  },
});

export function Card({
  className,
  interactive,
  ...props
}: ComponentProps<"div"> & VariantProps<typeof cardVariants>) {
  return (
    <div data-slot="card" className={cn(cardVariants({ interactive }), className)} {...props} />
  );
}

export function CardHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn("grid gap-1 p-(--card-padding) pb-0", className)}
      {...props}
    />
  );
}

export function CardTitle({ className, ...props }: ComponentProps<"h3">) {
  return (
    <h3
      data-slot="card-title"
      className={cn("text-md font-semibold tracking-tight", className)}
      {...props}
    />
  );
}

export function CardDescription({ className, ...props }: ComponentProps<"p">) {
  return (
    <p data-slot="card-description" className={cn("text-sm text-fg-muted", className)} {...props} />
  );
}

export function CardContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div data-slot="card-content" className={cn("p-(--card-padding)", className)} {...props} />
  );
}

export function CardFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "flex items-center gap-3 border-t border-border px-(--card-padding) py-3",
        className,
      )}
      {...props}
    />
  );
}

/** The single action of an interactive card. */
export function CardLink({ className, ...props }: ComponentProps<"button">) {
  return (
    <button
      data-slot="card-link"
      type="button"
      className={cn(
        "cursor-pointer text-left outline-none after:absolute after:inset-0 after:rounded-md",
        className,
      )}
      {...props}
    />
  );
}
