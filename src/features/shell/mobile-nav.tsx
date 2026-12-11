"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui";
import { isCurrent, navItems } from "./nav";

const itemStyles =
  "flex h-16 w-full cursor-pointer flex-col items-center justify-center gap-1 text-xs font-medium text-fg-muted aria-[current=page]:text-accent-fg [&_svg]:size-5";

/** Along the bottom of small screens, within reach of a thumb. */
export function MobileNav() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const primary = navItems.filter((item) => item.primary);

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface-1 pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid auto-cols-fr grid-flow-col">
        {primary.map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={isCurrent(href, pathname) ? "page" : undefined}
              className={itemStyles}
            >
              <Icon aria-hidden="true" />
              {label}
            </Link>
          </li>
        ))}
        <li>
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger className={itemStyles}>
              <Menu aria-hidden="true" />
              Menu
            </SheetTrigger>
            <SheetContent aria-describedby={undefined}>
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>
              <SheetBody>
                <ul className="grid grid-cols-2 gap-2">
                  {navItems.map(({ href, label, icon: Icon }) => (
                    <li key={href}>
                      <Link
                        href={href}
                        aria-current={isCurrent(href, pathname) ? "page" : undefined}
                        onClick={() => setIsOpen(false)}
                        className="flex h-12 items-center gap-3 rounded-sm border border-border px-3 text-base font-medium aria-[current=page]:border-accent aria-[current=page]:bg-accent-soft aria-[current=page]:text-accent-fg [&_svg]:size-4.5"
                      >
                        <Icon aria-hidden="true" />
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </SheetBody>
            </SheetContent>
          </Sheet>
        </li>
      </ul>
    </nav>
  );
}
