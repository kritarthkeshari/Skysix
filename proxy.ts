import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Must match SESSION_COOKIE in lib/server/auth.ts. Duplicated (not imported) so this
// file stays a tiny, dependency-free early check — the real enforcement lives in
// requireUser()/requireAdmin(), called by every protected server component and API route.
const SESSION_COOKIE = "skyxis_session";

/**
 * Early bounce for logged-out visits to protected areas — redirects before the page
 * even renders. Not the sole security boundary: every protected server component and
 * API route independently calls requireUser()/requireAdmin(), which is what actually
 * enforces auth/role (a session cookie can be present but stale, expired, or demoted).
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSession = request.cookies.has(SESSION_COOKIE);

  if (
    !hasSession &&
    (pathname.startsWith("/account") || pathname.startsWith("/checkout") || pathname.startsWith("/admin"))
  ) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/account/:path*", "/checkout/:path*", "/admin/:path*"],
};
