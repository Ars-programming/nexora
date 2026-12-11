"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import type { MemberId } from "@/lib/schemas";
import { useMember, useProjectByKey } from "@/stores";
import { settingsSections } from "@/features/settings/sections";
import { isCurrent, navItems } from "./nav";

/** Search has no link of its own in the navigation. */
const sections = [...navItems, { href: "/search", label: "Search" }];

/** The name of whatever the address points to within its section. */
function useChildName(pathname: string): string | undefined {
  const [, section, id = ""] = pathname.split("/");
  const project = useProjectByKey(id);
  const member = useMember(id as MemberId);
  if (section === "projects") return project?.name;
  if (section === "team") return member?.name;
  return settingsSections.find(({ href }) => href === pathname && id !== "")?.label;
}

/** The section, and what is open within it. */
export function Breadcrumbs() {
  const pathname = usePathname();
  const section = sections.find(({ href }) => isCurrent(href, pathname));
  const child = useChildName(pathname);
  if (!section) return null;

  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex min-w-0 items-center gap-2 text-base">
        <li className={cn("truncate font-medium", child && "text-fg-muted max-sm:hidden")}>
          <Link
            href={section.href}
            aria-current={child ? undefined : "page"}
            className="rounded-sm hover:text-fg"
          >
            {section.label}
          </Link>
        </li>
        {child ? (
          <li aria-current="page" className="flex min-w-0 items-center gap-2 font-medium">
            <ChevronRight
              aria-hidden="true"
              className="size-3.5 shrink-0 text-fg-subtle max-sm:hidden"
            />
            <span className="truncate">{child}</span>
          </li>
        ) : null}
      </ol>
    </nav>
  );
}
