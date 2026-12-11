"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { Avatar as AvatarPrimitive } from "radix-ui";
import { cn } from "@/lib/utils/cn";

const avatarVariants = cva(
  "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold select-none",
  {
    variants: {
      size: {
        xs: "size-5 text-[9px]",
        sm: "size-6 text-[10px]",
        md: "size-8 text-xs",
        lg: "size-11 text-base",
        xl: "size-16 text-lg",
      },
    },
    defaultVariants: { size: "md" },
  },
);

type AvatarSize = NonNullable<VariantProps<typeof avatarVariants>["size"]>;

const hues = [277, 245, 200, 160, 120, 70, 35, 5, 325];

/** First and last initials: "Maya Lindqvist" becomes "ML". */
export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const letters = [words[0], words.length > 1 ? words.at(-1) : undefined];
  return letters
    .map((word) => (word ? (Array.from(word)[0] ?? "") : ""))
    .join("")
    .toUpperCase();
}

/** The same name always gets the same hue. */
export function getAvatarHue(name: string): number {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + (char.codePointAt(0) ?? 0)) >>> 0;
  return hues[hash % hues.length] ?? 277;
}

type AvatarProps = { name: string; src?: string; size?: AvatarSize; className?: string };

export function Avatar({ name, src, size, className }: AvatarProps) {
  const hue = getAvatarHue(name);
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      role="img"
      aria-label={name}
      className={cn(avatarVariants({ size }), className)}
      style={{
        backgroundColor: `oklch(var(--avatar-bg-l) var(--avatar-bg-c) ${hue})`,
        color: `oklch(var(--avatar-fg-l) var(--avatar-fg-c) ${hue})`,
      }}
    >
      {src ? <AvatarPrimitive.Image src={src} alt="" className="size-full object-cover" /> : null}
      <AvatarPrimitive.Fallback aria-hidden="true">{getInitials(name)}</AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  );
}

type AvatarGroupProps = {
  label: string;
  people: Pick<AvatarProps, "name" | "src">[];
  /** How many avatars to show before collapsing the rest into "+N". */
  max?: number;
  size?: AvatarSize;
};

export function AvatarGroup({ label, people, max = 4, size }: AvatarGroupProps) {
  const visible = people.slice(0, max);
  const hidden = people.slice(max);
  return (
    <div
      data-slot="avatar-group"
      role="group"
      aria-label={label}
      className="flex -space-x-1 [&>*]:ring-2 [&>*]:ring-(--surface-1)"
    >
      {visible.map((person) => (
        <Avatar key={person.name} {...person} size={size} />
      ))}
      {hidden.length > 0 ? (
        <span
          role="img"
          aria-label={`${hidden.length} more: ${hidden.map(({ name }) => name).join(", ")}`}
          className={cn(avatarVariants({ size }), "bg-surface-3 text-fg-muted")}
        >
          +{hidden.length}
        </span>
      ) : null}
    </div>
  );
}
