"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { settingsSections } from "./sections";

export function SettingsNav() {
  const pathname = usePathname();
  const list = useRef<HTMLUListElement>(null);

  // On small screens the list scrolls sideways, so keep the current page in view.
  useEffect(() => {
    const current = list.current?.querySelector<HTMLElement>("[aria-current]");
    const scroller = list.current?.parentElement;
    if (current && scroller) scroller.scrollLeft = current.offsetLeft - 16;
  }, [pathname]);

  return (
    <nav aria-label="Settings" className="relative -mx-1 overflow-x-auto px-1 py-1">
      <ul ref={list} className="flex gap-1 lg:grid">
        {settingsSections.map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={href === pathname ? "page" : undefined}
              className="flex h-9 items-center gap-2.5 rounded-sm px-3 font-medium whitespace-nowrap text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg aria-[current=page]:bg-accent-soft aria-[current=page]:text-accent-fg"
            >
              <Icon aria-hidden="true" className="size-4" />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
