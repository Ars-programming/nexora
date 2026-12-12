/**
 * The site's own address, which link previews need in full. Set NEXT_PUBLIC_SITE_URL to choose
 * it. On Vercel, its production address is used otherwise, so previews work without setup.
 */
export function getSiteUrl(env: Partial<Record<string, string>> = process.env): URL {
  const chosen = env.NEXT_PUBLIC_SITE_URL?.trim();
  if (chosen) return new URL(chosen);
  const vercel = env.VERCEL_PROJECT_PRODUCTION_URL || env.VERCEL_URL;
  if (vercel) return new URL(`https://${vercel}`);
  return new URL("http://localhost:3000");
}
