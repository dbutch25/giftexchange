import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

/**
 * Fast, optimistic gate: bounce visitors with no session cookie to sign-in.
 * Real authorization (organizer / participant / admin) happens on the server
 * in src/lib/session.ts, since a cookie can exist but be expired.
 */
export function proxy(request: NextRequest) {
  if (!getSessionCookie(request)) {
    const url = new URL("/sign-in", request.url);
    url.searchParams.set("callbackURL", request.nextUrl.pathname + request.nextUrl.search);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/exchanges/:path*", "/admin/:path*"],
};
