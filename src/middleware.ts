import { NextResponse, type NextRequest } from "next/server";

// Lightweight middleware — only checks cookie presence for routing.
// Full session validation (DB lookup) happens in the app layout.
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtected = pathname.startsWith("/dashboard") ||
                      pathname.startsWith("/checkin")   ||
                      pathname.startsWith("/vent")      ||
                      pathname.startsWith("/goals");

  const isAuthRoute = pathname === "/login" || pathname === "/signup";

  const hasSession = request.cookies.has("aura_session");

  if (isProtected && !hasSession) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (isAuthRoute && hasSession) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
