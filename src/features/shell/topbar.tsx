"use client";

import { CircleCheckBig, FolderKanban, Plus, Search } from "lucide-react";
import Link from "next/link";
import { LogoMark } from "@/components/layout/logo-mark";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
  IconButton,
  Kbd,
} from "@/components/ui";
import { openDialog } from "@/stores";
import { NotificationsPopover } from "@/features/notifications/notifications-popover";
import { Breadcrumbs } from "./breadcrumbs";
import { UserMenu } from "./user-menu";

export function Topbar() {
  const openPalette = () => openDialog({ type: "palette" });

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center gap-2 gutter">
        <Link href="/" aria-label="NEXORA home" className="mr-1 md:hidden">
          <LogoMark className="size-7" />
        </Link>
        <Breadcrumbs />

        <div className="ml-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={openPalette}
            className="hidden h-9 w-56 cursor-pointer items-center gap-2 rounded-sm border border-border bg-surface-1 px-3 text-base text-fg-subtle transition-colors hover:border-border-strong lg:flex"
          >
            <Search aria-hidden="true" className="size-4" />
            Search
            <Kbd className="ml-auto">Ctrl K</Kbd>
          </button>
          <IconButton aria-label="Search" className="lg:hidden" onClick={openPalette}>
            <Search aria-hidden="true" />
          </IconButton>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="sm" variant="secondary" className="max-sm:size-8 max-sm:px-0">
                <Plus aria-hidden="true" />
                <span className="max-sm:sr-only">New</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={() => openDialog({ type: "task" })}>
                <CircleCheckBig aria-hidden="true" />
                Task
                <DropdownMenuShortcut>C</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => openDialog({ type: "project" })}>
                <FolderKanban aria-hidden="true" />
                Project
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <NotificationsPopover />
          <ThemeToggle variant="ghost" />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
