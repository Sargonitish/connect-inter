import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

const PORTAL_PREFIXES = ["/portal", "/employee", "/admin"];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isPortal = PORTAL_PREFIXES.some((prefix) => pathname.startsWith(prefix));

  if (!isPortal) {
    return NextResponse.next();
  }

  const session = await auth();
  if (!session?.user) {
    const signInUrl = new URL("/signin", req.url);
    signInUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(signInUrl);
  }

  const role = session.user.role;
  if (pathname.startsWith("/admin") && role !== "SUPER_ADMIN" && role !== "MANAGER") {
    return NextResponse.redirect(new URL("/403", req.url));
  }
  if (pathname.startsWith("/employee") && !["EMPLOYEE", "MANAGER", "SUPER_ADMIN"].includes(role)) {
    return NextResponse.redirect(new URL("/403", req.url));
  }
  if (pathname.startsWith("/portal") && role !== "CLIENT") {
    return NextResponse.redirect(new URL("/403", req.url));
  }

  const response = NextResponse.next();
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config = {
  matcher: ["/portal/:path*", "/employee/:path*", "/admin/:path*"],
};
