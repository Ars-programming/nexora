import type { MetadataRoute } from "next";
import { navItems } from "@/features/shell/nav";
import { getSiteUrl } from "@/lib/site-url";

/** The home page and every main section. Projects and people live in each visitor's browser. */
export default function sitemap(): MetadataRoute.Sitemap {
  const site = getSiteUrl();
  return [
    { url: new URL("/", site).href, priority: 1 },
    ...navItems.map(({ href }) => ({ url: new URL(href, site).href, priority: 0.7 })),
  ];
}
