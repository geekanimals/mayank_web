import { NextResponse } from "next/server";

/*
  Guards the admin panel (and the visitor profile page, see below): without the login cookie every /admin page
  redirects to /admin/login. The backend still checks the session
  on every admin API call, so a fake cookie gets nothing.
*/
const COOKIE = "ma_admin";
const USER_COOKIE = "ma_user"; // website visitors (Google sign-in)

export function middleware(req) {
  const { pathname, search } = req.nextUrl;

  /* Profile page needs a signed-in visitor (the backend still checks the session) */
  if (pathname === "/profile" || pathname.startsWith("/profile/")) {
    if (req.cookies.get(USER_COOKIE)?.value) return NextResponse.next();
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?next=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(url);
  }

  const hasSession = Boolean(req.cookies.get(COOKIE)?.value);
  const isLogin = pathname === "/admin/login";

  if (!hasSession && !isLogin) {
    const url = req.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = pathname !== "/admin" ? `?next=${encodeURIComponent(pathname + search)}` : "";
    return NextResponse.redirect(url);
  }
  if (hasSession && isLogin) {
    const url = req.nextUrl.clone();
    url.pathname = "/admin";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/profile", "/profile/:path*"],
};
