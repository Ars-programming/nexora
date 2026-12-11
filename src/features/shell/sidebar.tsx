"use client";

import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps, ReactNode } from "react";
import { LogoMark } from "@/components/layout/logo-mark";
import { Tooltip } from "@/components/ui";
import { ProjectDot } from "@/features/projects/project-badges";
import { projectPath } from "@/lib/routes";
import { cn } from "@/lib/utils/cn";
import {
  updatePreferences,
  useActiveProjects,
  usePreferencesStore,
  useUnreadCount,
} from "@/stores";
import { isCurrent, navItems } from "./nav";

/** Hidden by sight alone in the narrow sidebar, so screen readers still hear it. */
const labelStyles =
  "sr-only xl:not-sr-only xl:group-data-[collapsed=true]/sidebar:sr-only xl:truncate";

const rowStyles =
  "flex h-9 w-full cursor-pointer items-center gap-3 rounded-sm px-2.5 text-base font-medium text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg max-xl:justify-center xl:group-data-[collapsed=true]/sidebar:justify-center [&_svg]:size-4.5 [&_svg]:shrink-0";

/** A rail of icons on tablets, and on wider screens when collapsed. */
export function Sidebar() {
  const pathname = usePathname();
  const isCollapsed = usePreferencesStore((state) => state.sidebarCollapsed);
  const projects = useActiveProjects();

  return (
    <aside
      data-collapsed={isCollapsed}
      className="group/sidebar sticky top-0 z-30 hidden h-dvh w-16 shrink-0 flex-col border-r border-border bg-surface-1 md:flex xl:w-60 xl:data-[collapsed=true]:w-16"
    >
      <Link
        href="/"
        aria-label="NEXORA home"
        className="flex h-14 shrink-0 items-center gap-3 px-4 max-xl:justify-center xl:group-data-[collapsed=true]/sidebar:justify-center"
      >
        <LogoMark className="size-7 shrink-0" />
        <span className={cn(labelStyles, "text-sm font-semibold tracking-[0.2em]")}>NEXORA</span>
      </Link>

      <nav aria-label="Main" className="min-h-0 flex-1 overflow-y-auto px-3 py-2">
        <ul className="grid gap-0.5">
          {navItems.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <SidebarLink
                href={href}
                label={label}
                isCurrent={isCurrent(href, pathname)}
                badge={href === "/notifications" ? <UnreadBadge /> : null}
              >
                <Icon aria-hidden="true" />
              </SidebarLink>
            </li>
          ))}
        </ul>
        {projects.length > 0 ? (
          <>
            <h2
              className={cn(
                labelStyles,
                "xl:px-2.5 xl:pt-6 xl:pb-2 xl:text-xs xl:font-medium xl:text-fg-subtle",
              )}
            >
              Projects
            </h2>
            <ul className="grid gap-0.5 max-xl:mt-4 max-xl:border-t max-xl:border-border max-xl:pt-4">
              {projects.map((project) => (
                <li key={project.id}>
                  <SidebarLink
                    href={projectPath(project)}
                    label={project.name}
                    isCurrent={isCurrent(projectPath(project), pathname)}
                  >
                    <span className="grid size-4.5 shrink-0 place-items-center">
                      <ProjectDot color={project.color} />
                    </span>
                  </SidebarLink>
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </nav>

      <div className="hidden border-t border-border p-3 xl:block">
        <RailTooltip label="Expand sidebar">
          <button
            type="button"
            aria-expanded={!isCollapsed}
            className={rowStyles}
            onClick={() => updatePreferences({ sidebarCollapsed: !isCollapsed })}
          >
            {isCollapsed ? (
              <PanelLeftOpen aria-hidden="true" />
            ) : (
              <PanelLeftClose aria-hidden="true" />
            )}
            <span className={labelStyles}>
              {isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            </span>
          </button>
        </RailTooltip>
      </div>
    </aside>
  );
}

function SidebarLink({
  label,
  isCurrent,
  badge,
  children,
  ...props
}: Omit<ComponentProps<typeof Link>, "children"> & {
  label: string;
  isCurrent: boolean;
  badge?: ReactNode;
  children: ReactNode;
}) {
  return (
    <RailTooltip label={label}>
      <Link
        aria-current={isCurrent ? "page" : undefined}
        className={cn(
          rowStyles,
          "relative aria-[current=page]:bg-accent-soft aria-[current=page]:text-accent-fg",
        )}
        {...props}
      >
        {children}
        <span className={labelStyles}>{label}</span>
        {badge}
      </Link>
    </RailTooltip>
  );
}

function UnreadBadge() {
  const count = useUnreadCount();
  if (count === 0) return null;
  return (
    <span className="rounded-full bg-accent text-xs font-semibold text-fg-on-accent tabular-nums max-xl:absolute max-xl:top-1 max-xl:right-1 max-xl:size-2 xl:ml-auto xl:px-1.5 xl:py-0.5 xl:group-data-[collapsed=true]/sidebar:absolute xl:group-data-[collapsed=true]/sidebar:top-1 xl:group-data-[collapsed=true]/sidebar:right-1 xl:group-data-[collapsed=true]/sidebar:size-2 xl:group-data-[collapsed=true]/sidebar:p-0">
      <span className={labelStyles}>
        {count}
        <span className="sr-only"> unread</span>
      </span>
    </span>
  );
}

/** Names an icon, but only where its label is hidden. */
function RailTooltip({ label, children }: { label: string; children: ReactNode }) {
  const isCollapsed = usePreferencesStore((state) => state.sidebarCollapsed);
  return (
    <Tooltip content={label} side="right" className={isCollapsed ? undefined : "xl:hidden"}>
      {children}
    </Tooltip>
  );
}
