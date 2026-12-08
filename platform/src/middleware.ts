import { NextRequest, NextResponse } from "next/server";

const PORTAL_PREFIXES = ["/portal", "/employee", "/admin"];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isPortal = PORTAL_PREFIXES.some((prefix) => pathname.startsWith(prefix));

  if (!isPortal) {
    return NextResponse.next();
  }

  const hasSessionCookie =
    req.cookies.has("__Secure-authjs.session-token") ||
    req.cookies.has("authjs.session-token");

  if (!hasSessionCookie) {
    const signInUrl = new URL("/signin", req.url);
    signInUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(signInUrl);
  }

  const response = NextResponse.next();
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config = {
  matcher: ["/portal/:path*", "/employee/:path*", "/admin/:path*"],
};
