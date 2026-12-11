"use client";

import { ShortcutList } from "@/features/shell/dialogs";
import { Section } from "./section";

export function ShortcutSettings() {
  return (
    <Section title="Keyboard shortcuts" description="On a Mac, use Command in place of Ctrl.">
      <ShortcutList />
    </Section>
  );
}
