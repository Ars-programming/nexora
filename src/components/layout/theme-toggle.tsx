"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { IconButton } from "@/components/ui";
import { useMounted } from "@/lib/hooks/use-mounted";

export function ThemeToggle({ variant = "secondary" }: { variant?: "secondary" | "ghost" }) {
  const mounted = useMounted();
  const { resolvedTheme, setTheme } = useTheme();

  // The theme is unknown until mount, so the label stays generic to match the server HTML.
  const isDark = mounted && resolvedTheme === "dark";
  const label = !mounted
    ? "Toggle theme"
    : isDark
      ? "Switch to light theme"
      : "Switch to dark theme";
  const Icon = isDark ? Sun : Moon;

  return (
    <IconButton
      variant={variant}
      aria-label={label}
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      {mounted ? <Icon aria-hidden="true" /> : null}
    </IconButton>
  );
}
