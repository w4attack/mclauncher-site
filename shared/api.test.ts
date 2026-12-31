import { describe, expect, it } from 'vitest';
import { handleApi, type AdminEnv, type ContentStore, type ApiResponse } from './api';
import { hashPassword, SESSION_COOKIE, readCookie } from './auth';
import { DEFAULT_CONTENT, type SiteContent } from './content';
import { readLocalContent } from './store-file';

const PASSWORD = 'test-password-1234';
const HASH = hashPassword(PASSWORD);
const SECRET = 'unit-test-secret';
const ENV: AdminEnv = { ADMIN_USER: 'admin', ADMIN_PASSWORD_HASH: HASH, ADMIN_SESSION_SECRET: SECRET };

class MemoryStore implements ContentStore {
  content: SiteContent | null = null;
  failGet = false;
  failSet = false;
  writes = 0;

  async get(): Promise<SiteContent | null> {
    if (this.failGet) throw new Error('get failed');
    return this.content;
  }

  async set(content: SiteContent): Promise<void> {
    if (this.failSet) throw new Error('set failed');
    this.writes += 1;
    this.content = content;
  }
}

const cookieFrom = (response: ApiResponse): string => {
  const header = response.headers?.['set-cookie'] ?? '';
  return header.split(';')[0] ?? '';
};

const tokenFrom = (response: ApiResponse): string => readCookie(cookieFrom(response)) ?? '';

describe('api auth flow', () => {
  it('logs in with the right credentials and sets an HttpOnly cookie', async () => {
    const result = await handleApi(
      { method: 'POST', path: '/api/login', body: { user: 'admin', password: PASSWORD }, secure: true },
      { store: new MemoryStore(), env: ENV },
    );
    expect(result.status).toBe(200);
    expect(result.body).toEqual({ ok: true, user: 'admin' });
    const cookie = result.headers?.['set-cookie'] ?? '';
    expect(cookie).toContain(`${SESSION_COOKIE}=`);
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('SameSite=Strict');
    expect(cookie).toContain('Secure');
    expect(cookie).not.toContain(PASSWORD);
  });

  it('rejects wrong password, unknown user and empty fields', async () => {
    for (const body of [
      { user: 'admin', password: 'wrong-password-1234' },
      { user: 'root', password: PASSWORD },
      { user: '', password: PASSWORD },
      { user: 'admin', password: '' },
    ]) {
      const result = await handleApi({ method: 'POST', path: '/api/login', body }, { store: new MemoryStore(), env: ENV });
      expect(result.status === 401 || result.status === 400).toBe(true);
      expect(result.headers?.['set-cookie']).toBeUndefined();
      const data = result.body as { error?: string };
      expect(typeof data.error).toBe('string');
      expect(data.error).toMatch(/[А-Яа-яЁё]/);
    }
  });

  it('returns 503 when admin env is missing', async () => {
    const result = await handleApi(
      { method: 'POST', path: '/api/login', body: { user: 'admin', password: PASSWORD } },
      { store: new MemoryStore(), env: {} },
    );
    expect(result.status).toBe(503);
    expect((result.body as { error: string }).error).toContain('не настроена');
  });

  it('reports /api/me state for anonymous, valid and tampered cookies', async () => {
    const store = new MemoryStore();
    const anonymous = await handleApi({ method: 'GET', path: '/api/me' }, { store, env: ENV });
    expect(anonymous.status).toBe(200);
    expect(anonymous.body).toEqual({ authenticated: false });

    const login = await handleApi(
      { method: 'POST', path: '/api/login', body: { user: 'admin', password: PASSWORD } },
      { store, env: ENV },
    );
    const token = tokenFrom(login);

    const me = await handleApi({ method: 'GET', path: '/api/me', cookieHeader: `${SESSION_COOKIE}=${token}` }, { store, env: ENV });
    expect(me.body).toEqual({ authenticated: true, user: 'admin' });

    const tampered = await handleApi({ method: 'GET', path: '/api/me', cookieHeader: `${SESSION_COOKIE}=${token}x` }, { store, env: ENV });
    expect(tampered.body).toEqual({ authenticated: false });
  });

  it('expires sessions after 8 hours', async () => {
    let now = 1_800_000_000_000;
    const store = new MemoryStore();
    const login = await handleApi(
      { method: 'POST', path: '/api/login', body: { user: 'admin', password: PASSWORD } },
      { store, env: ENV, now: () => now },
    );
    const token = tokenFrom(login);
    now += 8 * 60 * 60 * 1000 + 1;
    const me = await handleApi(
      { method: 'GET', path: '/api/me', cookieHeader: `${SESSION_COOKIE}=${token}` },
      { store, env: ENV, now: () => now },
    );
    expect(me.body).toEqual({ authenticated: false });
  });

  it('logout clears the cookie', async () => {
    const result = await handleApi({ method: 'POST', path: '/api/logout', secure: true }, { store: new MemoryStore(), env: ENV });
    expect(result.status).toBe(200);
    const cookie = result.headers?.['set-cookie'] ?? '';
    expect(cookie).toContain(`${SESSION_COOKIE}=;`);
    expect(cookie).toContain('Max-Age=0');
    expect(cookie).toContain('Secure');
  });
});

describe('api content flow', () => {
  const login = async (store: MemoryStore): Promise<string> => {
    const result = await handleApi(
      { method: 'POST', path: '/api/login', body: { user: 'admin', password: PASSWORD } },
      { store, env: ENV },
    );
    return tokenFrom(result);
  };

  it('returns default content when the store is empty', async () => {
    const result = await handleApi({ method: 'GET', path: '/api/content' }, { store: new MemoryStore(), env: ENV });
    expect(result.status).toBe(200);
    expect(result.body).toEqual(DEFAULT_CONTENT);
  });

  it('returns default content when the store fails (no crash)', async () => {
    const store = new MemoryStore();
    store.failGet = true;
    const result = await handleApi({ method: 'GET', path: '/api/content' }, { store, env: ENV });
    expect(result.status).toBe(200);
    expect(result.body).toEqual(DEFAULT_CONTENT);
  });

  it('requires a session for PUT and does not write for anonymous requests', async () => {
    const store = new MemoryStore();
    const updated = { ...DEFAULT_CONTENT, title: 'Без входа' };
    const result = await handleApi({ method: 'PUT', path: '/api/content', body: updated }, { store, env: ENV });
    expect(result.status).toBe(401);
    expect(store.writes).toBe(0);
    expect(store.content).toBeNull();
  });

  it('saves valid content for an authenticated admin and reads it back', async () => {
    const store = new MemoryStore();
    const token = await login(store);
    const updated = JSON.parse(JSON.stringify(DEFAULT_CONTENT)) as SiteContent;
    updated.title = 'Новый заголовок';
    updated.advantages[0].title = 'Быстрый';
    const result = await handleApi(
      { method: 'PUT', path: '/api/content', body: updated, cookieHeader: `${SESSION_COOKIE}=${token}` },
      { store, env: ENV },
    );
    expect(result.status).toBe(200);
    expect((result.body as { ok: boolean }).ok).toBe(true);
    expect(store.writes).toBe(1);

    const read = await handleApi({ method: 'GET', path: '/api/content' }, { store, env: ENV });
    expect((read.body as SiteContent).title).toBe('Новый заголовок');
    expect((read.body as SiteContent).advantages[0].title).toBe('Быстрый');
  });

  it('rejects invalid content with 422 and leaves the store unchanged', async () => {
    const store = new MemoryStore();
    const token = await login(store);
    const invalid = JSON.parse(JSON.stringify(DEFAULT_CONTENT)) as Record<string, unknown>;
    invalid.title = '';
    invalid.downloadUrl = 'javascript:alert(1)';
    invalid.advantages = [];
    const result = await handleApi(
      { method: 'PUT', path: '/api/content', body: invalid, cookieHeader: `${SESSION_COOKIE}=${token}` },
      { store, env: ENV },
    );
    expect(result.status).toBe(422);
    const data = result.body as { error: string; errors: string[] };
    expect(data.errors.length).toBeGreaterThanOrEqual(3);
    expect(data.error).toMatch(/Проверьте/);
    expect(store.writes).toBe(0);
    expect(store.content).toBeNull();
  });

  it('returns 500 with a Russian message when saving fails', async () => {
    const store = new MemoryStore();
    store.failSet = true;
    const token = await login(store);
    const result = await handleApi(
      { method: 'PUT', path: '/api/content', body: DEFAULT_CONTENT, cookieHeader: `${SESSION_COOKIE}=${token}` },
      { store, env: ENV },
    );
    expect(result.status).toBe(500);
    expect((result.body as { error: string }).error).toContain('Не удалось сохранить');
  });

  it('handles unknown routes, wrong methods, huge and empty bodies', async () => {
    const store = new MemoryStore();
    const notFound = await handleApi({ method: 'GET', path: '/api/nope' }, { store, env: ENV });
    expect(notFound.status).toBe(404);

    const wrongLogin = await handleApi({ method: 'GET', path: '/api/login' }, { store, env: ENV });
    expect(wrongLogin.status).toBe(405);

    const wrongContent = await handleApi({ method: 'DELETE', path: '/api/content' }, { store, env: ENV });
    expect(wrongContent.status).toBe(405);

    const huge = await handleApi(
      { method: 'POST', path: '/api/login', body: { user: 'admin', password: 'x'.repeat(110 * 1024) } },
      { store, env: ENV },
    );
    expect(huge.status).toBe(413);

    const missingBody = await handleApi({ method: 'POST', path: '/api/login', body: undefined }, { store, env: ENV });
    expect(missingBody.status).toBe(400);
  });
});

describe('readLocalContent', () => {
  it('returns defaults for a missing file', () => {
    expect(readLocalContent('C:/definitely/not/here/content.json')).toEqual(DEFAULT_CONTENT);
  });
});
