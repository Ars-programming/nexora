/** Accent variants. Each name matches a `data-accent` rule in globals.css. */
export const accents = [
  { name: "iris", label: "Iris", swatch: "oklch(0.6 0.2 277)" },
  { name: "ocean", label: "Ocean", swatch: "oklch(0.6 0.14 245)" },
  { name: "emerald", label: "Emerald", swatch: "oklch(0.6 0.12 160)" },
  { name: "amber", label: "Amber", swatch: "oklch(0.75 0.15 70)" },
  { name: "rose", label: "Rose", swatch: "oklch(0.6 0.19 5)" },
] as const;

export type AccentName = (typeof accents)[number]["name"];
