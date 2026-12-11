import {
  CircleCheckBig,
  FolderKanban,
  LayoutDashboard,
  SquareKanban,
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
];

export function isCurrent(href: string, pathname: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}
