import crypto from 'node:crypto';

export const SESSION_COOKIE_NAME = 'hks_session';
export const SESSION_TTL_SECONDS = 14 * 24 * 60 * 60;

const RATE_LIMIT_MAX_ATTEMPTS = 10;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_PRUNE_THRESHOLD = 500;

interface RateLimitEntry {
  timestamps: number[];
}

const loginFailures = new Map<string, RateLimitEntry>();

export function getConfiguredPassword(): string | null {
  const value = process.env.STUDIO_PASSWORD?.trim();
  return value ? value : null;
}

export function isAuthEnabled(): boolean {
  return Boolean(getConfiguredPassword());
}

export function getSigningSecret(): Buffer {
  const explicitSecret = process.env.STUDIO_AUTH_SECRET?.trim();
  if (explicitSecret) {
    return crypto.createHash('sha256').update(explicitSecret).digest();
  }
  const password = getConfiguredPassword() ?? '';
  return crypto
    .createHmac('sha256', 'hero-kids-studio-session-v1')
    .update(password)
    .digest();
}

export function verifyPassword(candidate: string): boolean {
  const configured = getConfiguredPassword();
  if (!configured) {
    return true;
  }
  const candidateDigest = crypto.createHash('sha256').update(candidate).digest();
  const expectedDigest = crypto.createHash('sha256').update(configured).digest();
  return crypto.timingSafeEqual(candidateDigest, expectedDigest);
}

export function createSessionToken(nowSeconds?: number): string {
  const now = nowSeconds ?? Math.floor(Date.now() / 1000);
  const payload = { v: 1, exp: now + SESSION_TTL_SECONDS };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sigB64 = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payloadB64)
    .digest('base64url');
  return `${payloadB64}.${sigB64}`;
}

export function verifySessionToken(
  token: string | undefined,
  nowSeconds?: number
): boolean {
  if (!isAuthEnabled()) {
    return true;
  }
  if (!token || typeof token !== 'string') {
    return false;
  }
  const parts = token.split('.');
  if (parts.length !== 2) {
    return false;
  }
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) {
    return false;
  }

  let actualSig: Buffer;
  let expectedSig: Buffer;
  try {
    actualSig = Buffer.from(sigB64, 'base64url');
    expectedSig = crypto
      .createHmac('sha256', getSigningSecret())
      .update(payloadB64)
      .digest();
  } catch {
    return false;
  }

  if (actualSig.length !== expectedSig.length) {
    return false;
  }
  if (!crypto.timingSafeEqual(actualSig, expectedSig)) {
    return false;
  }

  try {
    const raw = Buffer.from(payloadB64, 'base64url').toString('utf-8');
    const parsed = JSON.parse(raw) as { v?: unknown; exp?: unknown };
    const now = nowSeconds ?? Math.floor(Date.now() / 1000);
    return (
      parsed !== null &&
      typeof parsed === 'object' &&
      parsed.v === 1 &&
      typeof parsed.exp === 'number' &&
      Number.isFinite(parsed.exp) &&
      parsed.exp > now
    );
  } catch {
    return false;
  }
}

export function sanitizeNextPath(nextParam: string | null | undefined): string {
  if (!nextParam || typeof nextParam !== 'string') {
    return '/';
  }
  if (!nextParam.startsWith('/') || nextParam.startsWith('//')) {
    return '/';
  }
  if (nextParam.includes('\\')) {
    return '/';
  }
  if (nextParam === '/login' || nextParam.startsWith('/login?')) {
    return '/';
  }
  return nextParam;
}

export function shouldUseSecureCookie(request: Request): boolean {
  const override = process.env.AUTH_COOKIE_SECURE?.trim().toLowerCase();
  if (override === 'true') {
    return true;
  }
  if (override === 'false') {
    return false;
  }
  const forwardedProto = request.headers
    .get('x-forwarded-proto')
    ?.split(',')[0]
    ?.trim()
    .toLowerCase();
  if (forwardedProto === 'https') {
    return true;
  }
  try {
    return new URL(request.url).protocol === 'https:';
  } catch {
    return false;
  }
}

export function buildExternalUrl(request: Request, targetPath: string): URL {
  const forwardedProto = request.headers
    .get('x-forwarded-proto')
    ?.split(',')[0]
    ?.trim()
    .toLowerCase();
  const forwardedHost = request.headers
    .get('x-forwarded-host')
    ?.split(',')[0]
    ?.trim();
  const host = forwardedHost || request.headers.get('host')?.trim();

  let requestProto = 'http:';
  try {
    requestProto = new URL(request.url).protocol;
  } catch {
    // Fallback to http:
  }

  const proto =
    forwardedProto === 'https' || forwardedProto === 'http'
      ? `${forwardedProto}:`
      : requestProto;

  if (host) {
    return new URL(targetPath, `${proto}//${host}`);
  }
  return new URL(targetPath, request.url);
}

export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  if (forwardedFor) {
    return forwardedFor;
  }
  const realIp = request.headers.get('x-real-ip')?.trim();
  if (realIp) {
    return realIp;
  }
  return 'unknown';
}

function pruneExpiredFailures(nowMs: number): void {
  if (loginFailures.size <= RATE_LIMIT_PRUNE_THRESHOLD) {
    return;
  }
  const cutoff = nowMs - RATE_LIMIT_WINDOW_MS;
  for (const [key, entry] of loginFailures.entries()) {
    const active = entry.timestamps.filter((t) => t > cutoff);
    if (active.length === 0) {
      loginFailures.delete(key);
    } else {
      entry.timestamps = active;
    }
  }
}

export function checkLoginRateLimit(
  ip: string,
  nowMs?: number
): { allowed: boolean; retryAfterSeconds: number } {
  const now = nowMs ?? Date.now();
  const entry = loginFailures.get(ip);
  if (!entry) {
    return { allowed: true, retryAfterSeconds: 0 };
  }
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  const active = entry.timestamps.filter((t) => t > cutoff);
  if (active.length === 0) {
    loginFailures.delete(ip);
    return { allowed: true, retryAfterSeconds: 0 };
  }
  entry.timestamps = active;
  if (active.length >= RATE_LIMIT_MAX_ATTEMPTS) {
    const oldest = active[0];
    const retryAfterMs = Math.max(0, oldest + RATE_LIMIT_WINDOW_MS - now);
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil(retryAfterMs / 1000)),
    };
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordLoginFailure(ip: string, nowMs?: number): void {
  const now = nowMs ?? Date.now();
  pruneExpiredFailures(now);
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  const existing = loginFailures.get(ip);
  const active = existing ? existing.timestamps.filter((t) => t > cutoff) : [];
  active.push(now);
  loginFailures.set(ip, { timestamps: active });
}

export function clearLoginFailures(ip: string): void {
  loginFailures.delete(ip);
}

export function resetLoginRateLimiter(): void {
  loginFailures.clear();
}
