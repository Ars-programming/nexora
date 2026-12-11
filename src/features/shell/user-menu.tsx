"use client";

import {
  Keyboard,
  Monitor,
  Moon,
  Palette,
  RotateCcw,
  Settings,
  Sun,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { useTheme } from "next-themes";
import {
  Avatar,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  Skeleton,
} from "@/components/ui";
import { accents } from "@/lib/design/accents";
import { memberPath } from "@/lib/routes";
import { openDialog, updatePreferences, useCurrentMember, usePreferencesStore } from "@/stores";

export const themes = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const;

export function UserMenu() {
  const member = useCurrentMember();
  const { theme, setTheme } = useTheme();
  const accent = usePreferencesStore((state) => state.accent);

  if (!member) return <Skeleton className="mx-0.5 size-8 rounded-full" />;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="grid size-9 cursor-pointer place-items-center rounded-full">
        <span className="sr-only">Account menu for </span>
        <Avatar name={member.name} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <div className="px-2 py-1.5">
          <p className="truncate text-base font-medium">{member.name}</p>
          <p className="truncate text-sm text-fg-muted">{member.email}</p>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href={memberPath(member)}>
            <UserRound aria-hidden="true" />
            Your profile
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/settings">
            <Settings aria-hidden="true" />
            Settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <Palette aria-hidden="true" />
            Appearance
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuLabel>Theme</DropdownMenuLabel>
            {themes.map(({ value, label }) => (
              <DropdownMenuCheckboxItem
                key={value}
                checked={theme === value}
                onCheckedChange={() => setTheme(value)}
              >
                {label}
              </DropdownMenuCheckboxItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuLabel>Accent</DropdownMenuLabel>
            {accents.map(({ name, label }) => (
              <DropdownMenuCheckboxItem
                key={name}
                checked={accent === name}
                onCheckedChange={() => updatePreferences({ accent: name })}
              >
                {label}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuItem onSelect={() => openDialog({ type: "shortcuts" })}>
          <Keyboard aria-hidden="true" />
          Keyboard shortcuts
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => openDialog({ type: "reset" })}>
          <RotateCcw aria-hidden="true" />
          Reset demo data
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
