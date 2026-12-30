// Runs before a page is rendered (Next.js 16 calls this file "proxy"; older versions called it "middleware").
// First line of defence: guests are sent to login. It does NOT check roles, because the role inside
// an old token can be out of date. Pages and API routes check the real role in the database.
import { NextResponse } from "next/server";
import { COOKIE_NAME, verifyToken } from "@/lib/token";

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(COOKIE_NAME)?.value;
  const session = token ? await verifyToken(token) : null;

  if (!session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname); // come back here after logging in
    return NextResponse.redirect(loginUrl);
  }
  return NextResponse.next();
}

// Only run on the protected pages (API routes protect themselves).
export const config = {
  matcher: ["/admin/:path*", "/dashboard/:path*", "/profile/:path*"],
};
