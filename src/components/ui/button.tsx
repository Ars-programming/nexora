"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ComponentProps, MouseEvent } from "react";
import { cn } from "@/lib/utils/cn";
import { Spinner } from "./spinner";

export const buttonVariants = cva(
  [
    "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-sm font-medium whitespace-nowrap select-none",
    "transition-[background-color,border-color,color,transform] active:scale-[0.98]",
    "disabled:pointer-events-none disabled:opacity-50 aria-disabled:cursor-default aria-disabled:active:scale-100",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ],
  {
    variants: {
      variant: {
        primary:
          "bg-accent text-fg-on-accent shadow-[inset_0_1px_0_oklch(1_0_0/0.18),0_1px_2px_oklch(0.2_0.03_275/0.2)] hover:bg-accent-hover active:bg-accent-active",
        secondary:
          "border border-border bg-surface-1 text-fg shadow-sm hover:bg-surface-2 active:bg-surface-3",
        outline:
          "border border-border-strong bg-transparent text-fg hover:bg-surface-2 active:bg-surface-3",
        ghost:
          "text-fg-muted hover:bg-surface-2 hover:text-fg active:bg-surface-3 data-[state=open]:bg-surface-2 data-[state=open]:text-fg",
        danger: "bg-danger text-fg-on-danger hover:bg-danger-hover active:bg-danger-active",
        link: "h-auto! px-0! text-accent-fg underline-offset-4 hover:underline active:scale-100",
      },
      size: {
        sm: "h-8 px-3 text-sm",
        md: "h-9 px-4 text-base",
        lg: "h-11 px-5 text-md",
        icon: "size-9",
        "icon-sm": "size-8",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    /** Render the styles onto the single child element, such as a link. */
    asChild?: boolean;
    /** Shows a spinner and blocks clicks while keeping focus. Not for use with asChild. */
    loading?: boolean;
  };

export function Button({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  type = "button",
  onClick,
  children,
  ...props
}: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size }), className);

  if (asChild) {
    return (
      <Slot.Root data-slot="button" className={classes} onClick={onClick} {...props}>
        {children}
      </Slot.Root>
    );
  }

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (loading) {
      // Also stops a busy submit button from submitting its form again.
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  return (
    <button
      data-slot="button"
      type={type}
      className={classes}
      onClick={handleClick}
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      {...props}
    >
      {loading ? (
        <>
          <span className="absolute inset-0 grid place-items-center">
            <Spinner />
          </span>
          {/* Keeps the width and the accessible name. */}
          <span className="inline-flex items-center gap-2 opacity-0">{children}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}

type IconButtonProps = Omit<ButtonProps, "size" | "aria-label"> & {
  /** Required: an icon alone has no accessible name. */
  "aria-label": string;
  size?: "icon" | "icon-sm";
};

export function IconButton({ variant = "ghost", size = "icon", ...props }: IconButtonProps) {
  return <Button variant={variant} size={size} {...props} />;
}
