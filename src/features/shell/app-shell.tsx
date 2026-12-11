"use client";

import { MotionConfig } from "framer-motion";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useHotkeys } from "@/lib/hooks/use-hotkeys";
import { openDialog, usePreferencesStore } from "@/stores";
import { WorkspaceProvider } from "@/stores/workspace-provider";
import { Dialogs } from "./dialogs";
import { MobileNav } from "./mobile-nav";
import { navItems } from "./nav";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";

export function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const reduceMotion = usePreferencesStore((state) => state.reduceMotion);
  useHotkeys({
    "mod+k": () => openDialog({ type: "palette" }),
    c: () => openDialog({ type: "task" }),
    "?": () => openDialog({ type: "shortcuts" }),
    ...Object.fromEntries(
      navItems.map(({ href, hotkey }) => [`g ${hotkey}`, () => router.push(href)]),
    ),
  });

  return (
    <WorkspaceProvider>
      <MotionConfig reducedMotion={reduceMotion ? "always" : "user"}>
        <a
          href="#main"
          className="fixed top-3 left-3 z-50 -translate-y-20 rounded-sm bg-accent px-4 py-2 text-base font-medium text-fg-on-accent focus:translate-y-0"
        >
          Skip to content
        </a>
        <div className="flex min-h-dvh">
          <Sidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <Topbar />
            <main
              id="main"
              tabIndex={-1}
              className="mx-auto w-full max-w-[1440px] flex-1 gutter pt-6 pb-28 outline-none md:pb-10"
            >
              {children}
            </main>
          </div>
        </div>
        <MobileNav />
        <Dialogs />
      </MotionConfig>
    </WorkspaceProvider>
  );
}
