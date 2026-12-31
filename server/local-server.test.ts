import { mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { DEFAULT_CONTENT, type SiteContent } from '../shared/content';
import { hashPassword } from '../shared/auth';
import { createFileStore } from '../shared/store-file';
import { createLocalServer, resolvePort } from './local-server';

const PASSWORD = 'test-password-1234';
const SECRET = 'local-test-secret';

describe('local admin server', () => {
  let server: Server;
  let base = '';
  let tempDir = '';
  let contentFile = '';

  beforeAll(async () => {
    tempDir = mkdtempSync(join(tmpdir(), 'mclauncher-admin-'));
    contentFile = join(tempDir, 'content', 'site.json');
    const distDir = join(tempDir, 'dist');
    mkdirSync(distDir, { recursive: true });
    const adminDir = fileURLToPath(new URL('../public/admin', import.meta.url));
    server = createLocalServer({
      adminDir,
      distDir,
      store: createFileStore(contentFile),
      env: {
        ADMIN_USER: 'admin',
        ADMIN_PASSWORD_HASH: hashPassword(PASSWORD),
        ADMIN_SESSION_SECRET: SECRET,
      },
      runBuild: async () => ({ ok: true }),
    });
    await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
    const address = server.address() as AddressInfo;
    base = `http://127.0.0.1:${address.port}`;
  });

  afterAll(async () => {
    await new Promise<void>((done) => server.close(() => done()));
    rmSync(tempDir, { recursive: true, force: true });
  });

  const post = (path: string, body: unknown, cookie?: string): Promise<Response> =>
    fetch(base + path, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(cookie ? { cookie } : {}),
      },
      body: JSON.stringify(body),
    });

  let cookie = '';

  it('serves the admin UI and its assets', async () => {
    const page = await fetch(`${base}/admin/`);
    expect(page.status).toBe(200);
    expect(page.headers.get('content-type')).toContain('text/html');
    expect(await page.text()).toContain('Вход в админку');

    const script = await fetch(`${base}/admin/admin.js`);
    expect(script.status).toBe(200);
    expect(script.headers.get('content-type')).toContain('text/javascript');
  });

  it('redirects /admin to /admin/ so relative assets resolve', async () => {
    const response = await fetch(`${base}/admin`, { redirect: 'manual' });
    expect(response.status).toBe(308);
    expect(response.headers.get('location')).toBe('/admin/');
  });

  it('falls back to the default admin port when ADMIN_PORT is empty or invalid', () => {
    expect(resolvePort(undefined)).toBe(8791);
    expect(resolvePort('')).toBe(8791);
    expect(resolvePort('  ')).toBe(8791);
    expect(resolvePort('abc')).toBe(8791);
    expect(resolvePort('70000')).toBe(8791);
    expect(resolvePort('8791')).toBe(8791);
    expect(resolvePort(' 8792 ')).toBe(8792);
  });

  it('gives a clear hint when the site is not built yet', async () => {
    const response = await fetch(`${base}/`);
    expect(response.status).toBe(404);
    expect(await response.text()).toContain('npm run build');
  });

  it('rejects path traversal attempts', async () => {
    const encoded = await fetch(`${base}/admin/..%2f..%2fpackage.json`);
    expect(encoded.status).toBe(400);
    const outside = await fetch(`${base}/..%2fpackage.json`);
    expect(outside.status).toBe(400);
  });

  it('starts logged out and rejects a wrong password', async () => {
    const me = await fetch(`${base}/api/me`);
    expect(me.status).toBe(200);
    expect(await me.json()).toEqual({ authenticated: false });

    const wrong = await post('/api/login', { user: 'admin', password: 'wrong-password-1234' });
    expect(wrong.status).toBe(401);
    expect(wrong.headers.get('set-cookie')).toBeNull();
  });

  it('logs in, reports the session and returns default content', async () => {
    const login = await post('/api/login', { user: 'admin', password: PASSWORD });
    expect(login.status).toBe(200);
    const setCookie = login.headers.get('set-cookie') ?? '';
    expect(setCookie).toContain('HttpOnly');
    expect(setCookie).toContain('SameSite=Strict');
    expect(setCookie).not.toContain('Secure');
    cookie = setCookie.split(';')[0] ?? '';
    expect(cookie).toContain('mcl_admin=');

    const me = await fetch(`${base}/api/me`, { headers: { cookie } });
    expect(await me.json()).toEqual({ authenticated: true, user: 'admin' });

    const content = await (await fetch(`${base}/api/content`)).json();
    expect(content).toEqual(DEFAULT_CONTENT);
  });

  it('refuses PUT without a session', async () => {
    const response = await fetch(`${base}/api/content`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(DEFAULT_CONTENT),
    });
    expect(response.status).toBe(401);
  });

  it('saves valid content, rebuilds, writes the file and serves it back', async () => {
    const updated = JSON.parse(JSON.stringify(DEFAULT_CONTENT)) as SiteContent;
    updated.title = 'Заголовок из локальной админки';
    const response = await fetch(`${base}/api/content`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json', cookie },
      body: JSON.stringify(updated),
    });
    expect(response.status).toBe(200);
    const data = (await response.json()) as { ok: boolean; rebuilt: boolean; content: SiteContent };
    expect(data.ok).toBe(true);
    expect(data.rebuilt).toBe(true);
    expect(data.content.title).toBe(updated.title);

    const onDisk = JSON.parse(readFileSync(contentFile, 'utf8')) as SiteContent;
    expect(onDisk.title).toBe(updated.title);

    const read = (await (await fetch(`${base}/api/content`)).json()) as SiteContent;
    expect(read.title).toBe(updated.title);
  });

  it('rejects invalid content with 422 and keeps the saved file', async () => {
    const invalid = JSON.parse(JSON.stringify(DEFAULT_CONTENT)) as Record<string, unknown>;
    invalid.title = '';
    const response = await fetch(`${base}/api/content`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json', cookie },
      body: JSON.stringify(invalid),
    });
    expect(response.status).toBe(422);
    const data = (await response.json()) as { errors: string[] };
    expect(data.errors.length).toBeGreaterThan(0);
    const onDisk = JSON.parse(readFileSync(contentFile, 'utf8')) as SiteContent;
    expect(onDisk.title).toBe('Заголовок из локальной админки');
  });

  it('handles malformed, oversized and non-JSON requests', async () => {
    const malformed = await fetch(`${base}/api/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{oops',
    });
    expect(malformed.status).toBe(400);

    const huge = await post('/api/login', { user: 'admin', password: 'x'.repeat(110 * 1024) });
    expect(huge.status).toBe(413);

    const unknown = await fetch(`${base}/api/unknown`);
    expect(unknown.status).toBe(404);
  });

  it('logs out', async () => {
    const response = await post('/api/logout', {}, cookie);
    expect(response.status).toBe(200);
    expect(response.headers.get('set-cookie') ?? '').toContain('Max-Age=0');
  });
});
