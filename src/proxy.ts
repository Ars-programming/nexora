import { NextResponse, type NextRequest } from "next/server";
import { isMemberSlug, isProjectSlug } from "@/lib/routes";

/**
 * Answers 404 for project and team addresses that nothing could have. Projects and people live
 * in each visitor's browser, so addresses of the right shape are always served, and the page
 * explains when there's nothing there.
 */
export function proxy(request: NextRequest) {
  const [, section, slug, ...rest] = request.nextUrl.pathname.split("/");
  const isValid = section === "projects" ? isProjectSlug(slug ?? "") : isMemberSlug(slug ?? "");
  if (isValid && rest.length === 0) return NextResponse.next();
  return NextResponse.rewrite(new URL("/not-found", request.url), { status: 404 });
}

export const config = {
  matcher: ["/projects/:slug+", "/team/:slug+"],
};
