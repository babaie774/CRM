import { NextResponse, type NextRequest } from 'next/server';

const ACCESS_COOKIE = 'crm_access';
const NEXT_PARAM = 'next';
const LOGIN_PATH = '/login';

/**
 * Sends visitors without an access cookie to the login page. This is only a
 * convenience: the backend checks every request (panel-security.mdc). The
 * refresh cookie is scoped to /api/auth and never reaches this proxy, so the
 * login page first tries a silent refresh and returns to `next` on success.
 * The customer portal (`/portal`) has its own session and sign-in pages.
 * Public lead forms (`/f/{token}`), the website chat box (`/chat/{token}`)
 * pay links (`/pay/{token}`, `/p/{token}`), satisfaction surveys (`/s/{token}`)
 * and the public API docs
 * (`/developers`) need no session at all.
 */
export function proxy(request: NextRequest) {
  if (request.cookies.has(ACCESS_COOKIE)) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = LOGIN_PATH;
  url.search = '';
  url.searchParams.set(NEXT_PARAM, request.nextUrl.pathname);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    '/((?!login|portal|developers|f/|chat/|pay/|p/|s/|_next/|favicon.ico|fonts/|sw.js|icon.svg|manifest.webmanifest).*)',
  ],
};
