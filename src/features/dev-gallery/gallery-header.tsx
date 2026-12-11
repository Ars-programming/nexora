"use client";

import { Check } from "lucide-react";
import { useEffect, useState } from "react";
import { LogoMark } from "@/components/layout/logo-mark";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { accents, type AccentName } from "@/lib/design/accents";
import { sections } from "./section";

function AccentSwitcher() {
  const [accent, setAccent] = useState<AccentName>("iris");

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.accent = accent;
    return () => {
      delete root.dataset.accent;
    };
  }, [accent]);

  return (
    <div role="group" aria-label="Accent color" className="flex gap-1">
      {accents.map(({ name, label, swatch }) => (
        <button
          key={name}
          type="button"
          aria-label={label}
          aria-pressed={accent === name}
          onClick={() => setAccent(name)}
          className="grid size-7 cursor-pointer place-items-center rounded-full"
        >
          <span
            className="grid size-5 place-items-center rounded-full"
            style={{ backgroundColor: swatch }}
          >
            {accent === name ? (
              <Check
                aria-hidden="true"
                strokeWidth={3.5}
                className="size-3 text-[oklch(0.16_0.02_277)]"
              />
            ) : null}
          </span>
        </button>
      ))}
    </div>
  );
}

export function GalleryHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 gutter">
        <div className="flex items-center gap-2.5">
          <LogoMark className="size-7" />
          <span className="text-base font-semibold">UI kit</span>
        </div>
        <div className="flex items-center gap-2">
          <AccentSwitcher />
          <ThemeToggle />
        </div>
      </div>
      <nav aria-label="Sections" className="mx-auto max-w-5xl">
        <ul className="flex [scrollbar-width:none] gap-1 overflow-x-auto gutter pb-2">
          {sections.map(({ id, title }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className="block rounded-sm px-2.5 py-1.5 text-sm whitespace-nowrap text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg focus-visible:-outline-offset-2"
              >
                {title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
