import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {
  SESSION_COOKIE_NAME,
  buildExternalUrl,
  isAuthEnabled,
  sanitizeNextPath,
  verifySessionToken,
} from '@/lib/auth';

const PUBLIC_API_PATHS = new Set([
  '/api/health',
  '/api/auth/login',
  '/api/auth/logout',
  '/api/auth/status',
]);

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (PUBLIC_API_PATHS.has(pathname)) {
    return NextResponse.next();
  }

  if (!isAuthEnabled()) {
    if (pathname === '/login') {
      return NextResponse.redirect(buildExternalUrl(request, '/'));
    }
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const authenticated = verifySessionToken(token);

  if (pathname === '/login') {
    if (authenticated) {
      return NextResponse.redirect(buildExternalUrl(request, '/'));
    }
    return NextResponse.next();
  }

  if (authenticated) {
    return NextResponse.next();
  }

  if (pathname.startsWith('/api/')) {
    return NextResponse.json({ error: 'Niet ingelogd.' }, { status: 401 });
  }

  const nextPath = sanitizeNextPath(`${pathname}${search}`);
  const loginPath =
    nextPath === '/' ? '/login' : `/login?next=${encodeURIComponent(nextPath)}`;
  return NextResponse.redirect(buildExternalUrl(request, loginPath));
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon\\.ico|robots\\.txt|sitemap\\.xml).*)',
  ],
};
