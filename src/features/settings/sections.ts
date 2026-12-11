import { Bell, Database, Keyboard, Palette, UserRound, type LucideIcon } from "lucide-react";

export const settingsSections: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/settings", label: "Profile", icon: UserRound },
  { href: "/settings/appearance", label: "Appearance", icon: Palette },
  { href: "/settings/notifications", label: "Notifications", icon: Bell },
  { href: "/settings/data", label: "Data", icon: Database },
  { href: "/settings/shortcuts", label: "Shortcuts", icon: Keyboard },
];
