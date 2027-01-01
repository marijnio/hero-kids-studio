import { NextResponse } from 'next/server';
import {
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  checkLoginRateLimit,
  clearLoginFailures,
  createSessionToken,
  getClientIp,
  isAuthEnabled,
  recordLoginFailure,
  shouldUseSecureCookie,
  verifyPassword,
} from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(request: Request) {
  if (!isAuthEnabled()) {
    return NextResponse.json({ ok: true, authEnabled: false });
  }

  const ip = getClientIp(request);
  const limit = checkLoginRateLimit(ip);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Te veel inlogpogingen. Probeer het later opnieuw.' },
      {
        status: 429,
        headers: { 'Retry-After': String(limit.retryAfterSeconds) },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Ongeldig verzoek.' }, { status: 400 });
  }

  const password =
    body && typeof body === 'object' && 'password' in body
      ? (body as { password?: unknown }).password
      : undefined;

  if (typeof password !== 'string') {
    return NextResponse.json({ error: 'Vul een wachtwoord in.' }, { status: 400 });
  }

  if (!verifyPassword(password)) {
    recordLoginFailure(ip);
    return NextResponse.json({ error: 'Onjuist wachtwoord.' }, { status: 401 });
  }

  clearLoginFailures(ip);
  const token = createSessionToken();
  const response = NextResponse.json({ ok: true });
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: 'lax',
    secure: shouldUseSecureCookie(request),
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  });
  return response;
}
