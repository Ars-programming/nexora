"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isCurrent, navItems } from "./nav";

/** The section, and what is open within it. */
export function Breadcrumbs() {
  const pathname = usePathname();
  const section = navItems.find(({ href }) => isCurrent(href, pathname));
  if (!section) return null;

  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex min-w-0 items-center gap-2 text-base">
        <li className="truncate font-medium">
          <Link href={section.href} aria-current="page" className="rounded-sm">
            {section.label}
          </Link>
        </li>
      </ol>
    </nav>
  );
}
