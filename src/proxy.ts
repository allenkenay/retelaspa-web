import { NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  if (process.env.NODE_ENV !== "production") {
    const hostname = request.nextUrl.hostname;
    if (hostname !== "localhost" && hostname !== "127.0.0.1") {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.hostname = "localhost";
      return NextResponse.redirect(redirectUrl);
    }
  }

  if (!request.nextUrl.pathname.startsWith("/admin")) {
    return NextResponse.next();
  }

  const session =
    request.cookies.get("admin_token") ??
    request.cookies.get("retela_session");

  if (!session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/login/:path*", "/admin/:path*"],
};
