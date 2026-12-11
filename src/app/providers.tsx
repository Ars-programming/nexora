"use client";

import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";
import { Toaster, TooltipProvider } from "@/components/ui";
import { WorkspaceProvider } from "@/stores/workspace-provider";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <WorkspaceProvider>
        <TooltipProvider>{children}</TooltipProvider>
      </WorkspaceProvider>
      <Toaster />
    </ThemeProvider>
  );
}
