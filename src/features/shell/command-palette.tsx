"use client";

import { Command } from "cmdk";
import { Keyboard, Palette, RotateCcw, Search, type LucideIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui";
import { accents } from "@/lib/design/accents";
import { closeDialog, openDialog, updatePreferences, useUiStore } from "@/stores";
import { navItems } from "./nav";
import { themes } from "./user-menu";

export function CommandPalette() {
  const isOpen = useUiStore((state) => state.dialog?.type === "palette");
  return (
    <Dialog open={isOpen} onOpenChange={(open) => (open ? null : closeDialog())}>
      <DialogContent className="overflow-hidden max-sm:mt-4 sm:mt-[12vh]">
        <DialogTitle className="sr-only">Command palette</DialogTitle>
        <DialogDescription className="sr-only">
          Type to search, then use the arrow keys and Enter to choose.
        </DialogDescription>
        <PaletteContent />
      </DialogContent>
    </Dialog>
  );
}

const groupStyles =
  "[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-fg-subtle";

function PaletteContent() {
  const router = useRouter();
  const { setTheme } = useTheme();

  return (
    <Command label="Command palette" loop className="flex min-h-0 flex-col">
      <div className="flex items-center gap-3 border-b border-border px-4 pr-14">
        <Search aria-hidden="true" className="size-4 shrink-0 text-fg-subtle" />
        <Command.Input
          placeholder="Search or jump to…"
          className="h-14 w-full bg-transparent text-md outline-none placeholder:text-fg-subtle"
        />
      </div>
      <Command.List className="max-h-[min(24rem,60dvh)] scroll-py-2 overflow-y-auto p-2">
        <Command.Empty className="px-2 py-10 text-center text-base text-fg-muted">
          Nothing matches that.
        </Command.Empty>

        <Command.Group heading="Go to" className={groupStyles}>
          {navItems.map(({ href, label, icon, hotkey }) => (
            <PaletteItem
              key={href}
              icon={icon}
              value={`Go to ${label}`}
              hint={`G ${hotkey.toUpperCase()}`}
              onSelect={() => router.push(href)}
            >
              {label}
            </PaletteItem>
          ))}
        </Command.Group>

        <Command.Group heading="Preferences" className={groupStyles}>
          {themes.map(({ value, label, icon }) => (
            <PaletteItem
              key={value}
              icon={icon}
              value={`Theme ${label}`}
              onSelect={() => setTheme(value)}
            >
              {label} theme
            </PaletteItem>
          ))}
          {accents.map(({ name, label }) => (
            <PaletteItem
              key={name}
              icon={Palette}
              value={`Accent color ${label}`}
              onSelect={() => updatePreferences({ accent: name })}
            >
              {label} accent
            </PaletteItem>
          ))}
          <PaletteItem
            icon={Keyboard}
            value="Keyboard shortcuts"
            hint="?"
            onSelect={() => openDialog({ type: "shortcuts" })}
          >
            Keyboard shortcuts
          </PaletteItem>
          <PaletteItem
            icon={RotateCcw}
            value="Reset demo data"
            onSelect={() => openDialog({ type: "reset" })}
          >
            Reset demo data
          </PaletteItem>
        </Command.Group>
      </Command.List>
    </Command>
  );
}

function PaletteItem({
  icon: Icon,
  hint,
  onSelect,
  children,
  ...props
}: {
  icon: LucideIcon;
  value: string;
  hint?: string;
  onSelect: () => void;
  children: React.ReactNode;
}) {
  return (
    <Command.Item
      onSelect={() => {
        // Close first: the command may open something else.
        closeDialog();
        onSelect();
      }}
      className="flex min-h-10 cursor-pointer items-center gap-3 rounded-sm px-2 text-base select-none data-[selected=true]:bg-accent-soft data-[selected=true]:text-accent-fg [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-fg-subtle"
      {...props}
    >
      <Icon aria-hidden="true" />
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {hint ? <span className="shrink-0 text-meta text-fg-subtle">{hint}</span> : null}
    </Command.Item>
  );
}
