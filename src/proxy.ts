import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

const ADMIN_COOKIE = "examitra_admin"

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Never interfere with API routes, Next.js internals or static files.
  if (
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next/") ||
    pathname.includes(".")
  ) {
    return NextResponse.next()
  }

  // Admin pages below /admin need a session cookie. If it is missing, send the
  // visitor to /admin, which renders the login card. The cookie value itself is
  // validated server-side by isAdmin(), so a stale cookie simply shows login.
  if (pathname.startsWith("/admin/") && !request.cookies.has(ADMIN_COOKIE)) {
    const url = request.nextUrl.clone()
    url.pathname = "/admin"
    url.search = ""
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
}
