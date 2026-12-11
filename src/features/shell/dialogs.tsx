"use client";

import { Suspense, useState } from "react";
import {
  ConfirmDialog,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Kbd,
} from "@/components/ui";
import { attempt } from "@/lib/attempt";
import { closeDialog, resetDemoData, useUiStore } from "@/stores";
import { ProjectDialog } from "@/features/projects/project-dialog";
import { TaskDialog } from "@/features/tasks/task-dialog";
import { TaskDrawer } from "@/features/tasks/task-drawer";
import { MemberDialog } from "@/features/team/member-dialog";
import { CommandPalette } from "./command-palette";
import { navItems } from "./nav";

/** Every dialog that can be opened from anywhere. */
export function Dialogs() {
  return (
    <>
      <CommandPalette />
      <ProjectDialog />
      <TaskDialog />
      <MemberDialog />
      <Suspense>
        <TaskDrawer />
      </Suspense>
      <ResetDialog />
      <ShortcutsDialog />
    </>
  );
}

function ResetDialog() {
  const isOpen = useUiStore((state) => state.dialog?.type === "reset");
  const [isResetting, setIsResetting] = useState(false);

  const reset = async () => {
    setIsResetting(true);
    if (await attempt(resetDemoData, { success: "Demo data restored" })) closeDialog();
    setIsResetting(false);
  };

  return (
    <ConfirmDialog
      open={isOpen}
      onOpenChange={(open) => (open ? null : closeDialog())}
      title="Reset demo data?"
      description="Every project, task, and comment goes back to how it started. Your changes will be lost."
      action="Reset demo data"
      loading={isResetting}
      onConfirm={reset}
    />
  );
}

export const shortcutGroups: { title: string; shortcuts: [string, string][] }[] = [
  {
    title: "General",
    shortcuts: [
      ["Search and commands", "Ctrl K"],
      ["New task", "C"],
      ["Keyboard shortcuts", "?"],
    ],
  },
  {
    title: "Go to",
    shortcuts: navItems.map(({ label, hotkey }) => [label, `G ${hotkey.toUpperCase()}`]),
  },
];

export function ShortcutList() {
  return (
    <div className="grid gap-6">
      {shortcutGroups.map(({ title, shortcuts }) => (
        <section key={title}>
          <h3 className="text-sm font-medium text-fg-muted">{title}</h3>
          <dl className="mt-2 divide-y divide-border">
            {shortcuts.map(([label, keys]) => (
              <div key={label} className="flex items-center justify-between gap-4 py-2">
                <dt>{label}</dt>
                <dd className="flex gap-1">
                  {keys.split(" ").map((key) => (
                    <Kbd key={key}>{key}</Kbd>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}

function ShortcutsDialog() {
  const isOpen = useUiStore((state) => state.dialog?.type === "shortcuts");
  return (
    <Dialog open={isOpen} onOpenChange={(open) => (open ? null : closeDialog())}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Keyboard shortcuts</DialogTitle>
          <DialogDescription>On a Mac, use Command in place of Ctrl.</DialogDescription>
        </DialogHeader>
        <DialogBody tabIndex={0} role="region" aria-label="Shortcuts">
          <ShortcutList />
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
