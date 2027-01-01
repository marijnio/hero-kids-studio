import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  buildExternalUrl,
  checkLoginRateLimit,
  clearLoginFailures,
  createSessionToken,
  isAuthEnabled,
  recordLoginFailure,
  resetLoginRateLimiter,
  sanitizeNextPath,
  shouldUseSecureCookie,
  verifyPassword,
  verifySessionToken,
} from '@/lib/auth';

const prevPassword = process.env.STUDIO_PASSWORD;
const prevSecret = process.env.STUDIO_AUTH_SECRET;
const prevCookieSecure = process.env.AUTH_COOKIE_SECURE;

beforeEach(() => {
  delete process.env.STUDIO_PASSWORD;
  delete process.env.STUDIO_AUTH_SECRET;
  delete process.env.AUTH_COOKIE_SECURE;
  resetLoginRateLimiter();
});

afterEach(() => {
  if (prevPassword === undefined) delete process.env.STUDIO_PASSWORD;
  else process.env.STUDIO_PASSWORD = prevPassword;

  if (prevSecret === undefined) delete process.env.STUDIO_AUTH_SECRET;
  else process.env.STUDIO_AUTH_SECRET = prevSecret;

  if (prevCookieSecure === undefined) delete process.env.AUTH_COOKIE_SECURE;
  else process.env.AUTH_COOKIE_SECURE = prevCookieSecure;

  resetLoginRateLimiter();
});

describe('Auth configuration and password verification', () => {
  it('stays open when STUDIO_PASSWORD is unset or blank', () => {
    expect(isAuthEnabled()).toBe(false);
    expect(verifyPassword('anything')).toBe(true);
    expect(verifySessionToken(undefined)).toBe(true);

    process.env.STUDIO_PASSWORD = '   ';
    expect(isAuthEnabled()).toBe(false);
  });

  it('verifies passwords accurately across matching, mismatching, and differing lengths', () => {
    process.env.STUDIO_PASSWORD = 'correct-horse-battery-staple';
    expect(isAuthEnabled()).toBe(true);
    expect(verifyPassword('correct-horse-battery-staple')).toBe(true);
    expect(verifyPassword('correct-horse-battery-staplE')).toBe(false);
    expect(verifyPassword('short')).toBe(false);
    expect(verifyPassword('correct-horse-battery-staple-extra-long')).toBe(false);
  });
});

describe('Signed session tokens', () => {
  it('round-trips a valid token and rejects tampering, expiry, and secret changes', () => {
    process.env.STUDIO_PASSWORD = 'initial-password';
    const now = 1_700_000_000;
    const token = createSessionToken(now);

    expect(verifySessionToken(token, now)).toBe(true);
    expect(verifySessionToken(token, now + 60)).toBe(true);

    // Tampered signature
    const [payload, sig] = token.split('.');
    const badSig = sig.slice(0, -1) + (sig.endsWith('a') ? 'b' : 'a');
    expect(verifySessionToken(`${payload}.${badSig}`, now)).toBe(false);

    // Tampered payload
    const badPayload = Buffer.from(JSON.stringify({ v: 1, exp: now + 999999 })).toString(
      'base64url'
    );
    expect(verifySessionToken(`${badPayload}.${sig}`, now)).toBe(false);

    // Malformed strings
    expect(verifySessionToken('', now)).toBe(false);
    expect(verifySessionToken('not-a-token', now)).toBe(false);
    expect(verifySessionToken('a.b.c', now)).toBe(false);

    // Expired
    expect(verifySessionToken(token, now + 15 * 24 * 60 * 60)).toBe(false);

    // Password change invalidates existing token when STUDIO_AUTH_SECRET is unset
    process.env.STUDIO_PASSWORD = 'rotated-password';
    expect(verifySessionToken(token, now)).toBe(false);
  });
});

describe('Redirect sanitization and reverse-proxy helpers', () => {
  it('sanitizes next paths to prevent open redirects', () => {
    expect(sanitizeNextPath('/vault/heroes')).toBe('/vault/heroes');
    expect(sanitizeNextPath('/maps/sunken-ruins?pin=1')).toBe('/maps/sunken-ruins?pin=1');
    expect(sanitizeNextPath('//evil.com')).toBe('/');
    expect(sanitizeNextPath('https://evil.com/phish')).toBe('/');
    expect(sanitizeNextPath('/\\evil.com')).toBe('/');
    expect(sanitizeNextPath('/login')).toBe('/');
    expect(sanitizeNextPath('/login?next=/foo')).toBe('/');
    expect(sanitizeNextPath(null)).toBe('/');
    expect(sanitizeNextPath('')).toBe('/');
  });

  it('determines cookie Secure flag from AUTH_COOKIE_SECURE or forwarded proto', () => {
    const httpReq = new Request('http://127.0.0.1:3000/api/auth/login');
    const proxiedHttpsReq = new Request('http://127.0.0.1:3000/api/auth/login', {
      headers: { 'x-forwarded-proto': 'https' },
    });

    expect(shouldUseSecureCookie(httpReq)).toBe(false);
    expect(shouldUseSecureCookie(proxiedHttpsReq)).toBe(true);

    process.env.AUTH_COOKIE_SECURE = 'true';
    expect(shouldUseSecureCookie(httpReq)).toBe(true);

    process.env.AUTH_COOKIE_SECURE = 'false';
    expect(shouldUseSecureCookie(proxiedHttpsReq)).toBe(false);
  });

  it('builds external redirect URLs from forwarded proxy headers or Host header', () => {
    const proxiedReq = new Request('http://0.0.0.0:3000/vault/heroes', {
      headers: {
        'x-forwarded-proto': 'https, http',
        'x-forwarded-host': 'herokids.example.com, internal.local',
      },
    });
    expect(buildExternalUrl(proxiedReq, '/login?next=%2F').toString()).toBe(
      'https://herokids.example.com/login?next=%2F'
    );

    const directReq = new Request('http://0.0.0.0:3000/', {
      headers: { host: 'nas.local:3000' },
    });
    expect(buildExternalUrl(directReq, '/login').toString()).toBe('http://nas.local:3000/login');
  });
});

describe('Login rate limiter', () => {
  it('blocks after 10 failures within the window and clears on success', () => {
    const ip = '203.0.113.10';
    const start = 1_700_000_000_000;

    for (let i = 0; i < 10; i++) {
      expect(checkLoginRateLimit(ip, start + i * 1000).allowed).toBe(true);
      recordLoginFailure(ip, start + i * 1000);
    }

    const blocked = checkLoginRateLimit(ip, start + 15_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);

    // Allowed again after window passes
    expect(checkLoginRateLimit(ip, start + 16 * 60 * 1000).allowed).toBe(true);

    // Clear removes active block immediately
    recordLoginFailure(ip, start + 20_000);
    clearLoginFailures(ip);
    expect(checkLoginRateLimit(ip, start + 21_000).allowed).toBe(true);
  });
});
