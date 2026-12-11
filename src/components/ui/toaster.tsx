"use client";

import { useTheme } from "next-themes";
import type { CSSProperties } from "react";
import { Toaster as SonnerToaster, type ToasterProps } from "sonner";

export { toast } from "sonner";

const tokens = {
  "--normal-bg": "var(--surface-1)",
  "--normal-text": "var(--fg)",
  "--normal-border": "var(--border)",
  "--border-radius": "10px",
} as CSSProperties;

export function Toaster() {
  const { theme } = useTheme();
  return (
    <SonnerToaster
      theme={(theme ?? "system") as ToasterProps["theme"]}
      position="bottom-right"
      // Clears the navigation bar at the bottom of small screens.
      mobileOffset={{ bottom: 88 }}
      style={tokens}
      toastOptions={{
        style: {
          fontFamily: "inherit",
          boxShadow: "var(--elevation-edge), var(--elevation-md)",
        },
        classNames: {
          description: "text-fg-muted!",
          actionButton: "bg-accent! text-fg-on-accent! font-medium!",
          success: "[&_[data-icon]]:text-success-fg",
          error: "[&_[data-icon]]:text-danger-fg",
          warning: "[&_[data-icon]]:text-warning-fg",
          info: "[&_[data-icon]]:text-info-fg",
        },
      }}
    />
  );
}
