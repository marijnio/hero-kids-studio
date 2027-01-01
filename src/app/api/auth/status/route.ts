import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {
  SESSION_COOKIE_NAME,
  isAuthEnabled,
  verifySessionToken,
} from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const authEnabled = isAuthEnabled();
  const authenticated = verifySessionToken(
    request.cookies.get(SESSION_COOKIE_NAME)?.value
  );
  return NextResponse.json(
    { authEnabled, authenticated },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
