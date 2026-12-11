import {
  Bell,
  CalendarDays,
  CircleCheckBig,
  FolderKanban,
  LayoutDashboard,
  Settings,
  SquareKanban,
  Users,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Pressed after G. */
  hotkey: string;
  /** Has a place in the bar at the bottom of small screens. */
  primary?: boolean;
};

export const navItems: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, hotkey: "d", primary: true },
  { href: "/projects", label: "Projects", icon: FolderKanban, hotkey: "p", primary: true },
  { href: "/board", label: "Board", icon: SquareKanban, hotkey: "b", primary: true },
  { href: "/tasks", label: "Tasks", icon: CircleCheckBig, hotkey: "t", primary: true },
  { href: "/calendar", label: "Calendar", icon: CalendarDays, hotkey: "c" },
  { href: "/team", label: "Team", icon: Users, hotkey: "m" },
  { href: "/notifications", label: "Notifications", icon: Bell, hotkey: "n" },
  { href: "/settings", label: "Settings", icon: Settings, hotkey: "s" },
];

export function isCurrent(href: string, pathname: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}
