import { describe, expect, it } from 'vitest';
import {
  SESSION_COOKIE,
  SESSION_TTL_MS,
  clearSessionCookie,
  createSession,
  hashPassword,
  readCookie,
  sessionCookie,
  verifyPassword,
  verifySession,
} from './auth';

const PASSWORD = 'test-password-1234';
const SECRET = 'test-secret';

describe('password hashing', () => {
  it('hashes with scrypt, random salt, and verifies only the right password', () => {
    const first = hashPassword(PASSWORD);
    const second = hashPassword(PASSWORD);
    expect(first).toMatch(/^scrypt\$[0-9a-f]{32}\$[0-9a-f]{64}$/);
    expect(first).not.toBe(second);
    expect(first).not.toContain(PASSWORD);
    expect(verifyPassword(PASSWORD, first)).toBe(true);
    expect(verifyPassword(PASSWORD, second)).toBe(true);
    expect(verifyPassword('wrong-password-1234', first)).toBe(false);
  });

  it('rejects malformed stored hashes without throwing', () => {
    expect(verifyPassword(PASSWORD, '')).toBe(false);
    expect(verifyPassword(PASSWORD, 'bcrypt$aa$bb')).toBe(false);
    expect(verifyPassword(PASSWORD, 'scrypt$zz$bb')).toBe(false);
    expect(verifyPassword(PASSWORD, 'scrypt$aa')).toBe(false);
    expect(verifyPassword(PASSWORD, `scrypt$${'11'.repeat(16)}$${'22'.repeat(8)}`)).toBe(false);
  });
});

describe('sessions', () => {
  it('creates and verifies a signed session', () => {
    const now = 1_800_000_000_000;
    const token = createSession('admin', SECRET, now);
    expect(token.split('.')).toHaveLength(2);
    expect(verifySession(token, SECRET, now + 1000)).toEqual({ user: 'admin' });
  });

  it('rejects expired, tampered, wrong-secret and missing sessions', () => {
    const now = 1_800_000_000_000;
    const token = createSession('admin', SECRET, now);
    expect(verifySession(token, SECRET, now + SESSION_TTL_MS + 1)).toBeNull();
    expect(verifySession(token, 'other-secret', now)).toBeNull();
    expect(verifySession(`${token}x`, SECRET, now)).toBeNull();
    expect(verifySession(token.replace(/^./, token[0] === 'a' ? 'b' : 'a'), SECRET, now)).toBeNull();
    expect(verifySession('', SECRET, now)).toBeNull();
    expect(verifySession(undefined, SECRET, now)).toBeNull();
    expect(verifySession(token, '', now)).toBeNull();
    expect(verifySession('not-a-token', SECRET, now)).toBeNull();
    expect(verifySession('abc.def', SECRET, now)).toBeNull();
  });

  it('builds cookie headers with HttpOnly, SameSite=Strict and optional Secure', () => {
    const local = sessionCookie('tok', { secure: false });
    expect(local).toContain(`${SESSION_COOKIE}=tok`);
    expect(local).toContain('Path=/');
    expect(local).toContain('HttpOnly');
    expect(local).toContain('SameSite=Strict');
    expect(local).not.toContain('Secure');
    expect(local).toContain(`Max-Age=${SESSION_TTL_MS / 1000}`);

    expect(sessionCookie('tok', { secure: true })).toContain('Secure');
    const cleared = clearSessionCookie(true);
    expect(cleared).toContain(`${SESSION_COOKIE}=;`);
    expect(cleared).toContain('Max-Age=0');
    expect(cleared).toContain('Secure');
  });

  it('reads cookies from a header', () => {
    expect(readCookie(`${SESSION_COOKIE}=abc.def; other=1`)).toBe('abc.def');
    expect(readCookie('other=1')).toBeUndefined();
    expect(readCookie('')).toBeUndefined();
    expect(readCookie(undefined)).toBeUndefined();
    expect(readCookie(`${SESSION_COOKIE}=a%2Eb`)).toBe('a.b');
  });
});
