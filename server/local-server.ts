import { exec } from 'node:child_process';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleApi, type AdminEnv, type ContentStore } from '../shared/api';
import { createFileStore } from '../shared/store-file';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));

function loadEnvFile(filePath: string): void {
  if (!existsSync(filePath)) return;
  for (const line of readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (!match) continue;
    const key = match[1];
    let value = match[2];
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = value;
  }
}

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

export interface LocalServerOptions {
  rootDir?: string;
  adminDir?: string;
  distDir?: string;
  env?: AdminEnv;
  store?: ContentStore;
  runBuild?: () => Promise<{ ok: boolean; error?: string }>;
}

function defaultRunBuild(rootDir: string): () => Promise<{ ok: boolean; error?: string }> {
  return () =>
    new Promise((done) => {
      exec('npm run build', { cwd: rootDir, windowsHide: true }, (error, _stdout, stderr) => {
        if (error) {
          const message = (stderr || error.message).trim().split(/\r?\n/).slice(-3).join(' ');
          done({ ok: false, error: message });
        } else {
          done({ ok: true });
        }
      });
    });
}

async function readJsonBody(
  req: IncomingMessage,
): Promise<{ ok: true; body: unknown } | { ok: false; status: number; error: string }> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk as Uint8Array);
    size += buffer.length;
    if (size > 100 * 1024) return { ok: false, status: 413, error: 'Слишком большой запрос.' };
    chunks.push(buffer);
  }
  if (size === 0) return { ok: true, body: undefined };
  try {
    return { ok: true, body: JSON.parse(Buffer.concat(chunks).toString('utf8')) as unknown };
  } catch {
    return { ok: false, status: 400, error: 'Некорректный JSON.' };
  }
}

function sendText(res: ServerResponse, status: number, text: string): void {
  res.writeHead(status, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' });
  res.end(text);
}

function serveStatic(
  res: ServerResponse,
  baseDir: string,
  pathname: string,
  missingMessage?: string,
): boolean {
  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    sendText(res, 400, 'Недопустимый путь');
    return true;
  }
  if (decoded.endsWith('/')) decoded += 'index.html';
  const base = resolve(baseDir);
  const target = resolve(base, `.${decoded.startsWith('/') ? decoded : `/${decoded}`}`);
  if (target !== base && !target.startsWith(base + sep)) {
    sendText(res, 400, 'Недопустимый путь');
    return true;
  }
  if (!existsSync(target) || !statSync(target).isFile()) {
    if (missingMessage !== undefined) {
      sendText(res, 404, missingMessage);
      return true;
    }
    return false;
  }
  res.writeHead(200, {
    'content-type': MIME[extname(target).toLowerCase()] ?? 'application/octet-stream',
    'cache-control': 'no-store',
  });
  createReadStream(target).pipe(res);
  return true;
}

export function createLocalServer(options: LocalServerOptions = {}): Server {
  const rootDir = options.rootDir ?? ROOT;
  const adminDir = options.adminDir ?? join(rootDir, 'public', 'admin');
  const distDir = options.distDir ?? join(rootDir, 'dist');
  const store = options.store ?? createFileStore(join(rootDir, 'content', 'site.json'));
  const runBuild = options.runBuild ?? defaultRunBuild(rootDir);
  const readEnv = (): AdminEnv =>
    options.env ?? {
      ADMIN_USER: process.env.ADMIN_USER,
      ADMIN_PASSWORD_HASH: process.env.ADMIN_PASSWORD_HASH,
      ADMIN_SESSION_SECRET: process.env.ADMIN_SESSION_SECRET,
    };

  return createServer((req, res) => {
    void (async () => {
      const url = new URL(req.url ?? '/', 'http://127.0.0.1');
      const pathname = url.pathname;
      const method = (req.method ?? 'GET').toUpperCase();

      if (pathname.startsWith('/api/')) {
        const parsed = await readJsonBody(req);
        if (!parsed.ok) {
          res.writeHead(parsed.status, {
            'content-type': 'application/json; charset=utf-8',
            'cache-control': 'no-store',
          });
          res.end(JSON.stringify({ error: parsed.error }));
          return;
        }
        const result = await handleApi(
          { method, path: pathname, body: parsed.body, cookieHeader: req.headers.cookie, secure: false },
          { store, env: readEnv() },
        );
        let status = result.status;
        let body = result.body;
        if (pathname === '/api/content' && method === 'PUT' && result.status === 200) {
          const build = await runBuild();
          if (build.ok) {
            body = { ...(typeof body === 'object' && body !== null ? body : {}), rebuilt: true };
          } else {
            status = 500;
            body = {
              error: `Сохранено, но сборка не удалась: ${build.error ?? 'неизвестная ошибка'}`,
              saved: true,
            };
          }
        }
        if (result.headers) {
          for (const [key, value] of Object.entries(result.headers)) res.setHeader(key, value);
        }
        res.setHeader('content-type', 'application/json; charset=utf-8');
        res.setHeader('cache-control', 'no-store');
        res.writeHead(status);
        res.end(JSON.stringify(body ?? null));
        return;
      }

      if (pathname === '/admin') {
        res.writeHead(308, { location: '/admin/', 'cache-control': 'no-store' });
        res.end();
        return;
      }
      if (pathname === '/admin/') {
        serveStatic(res, adminDir, '/index.html');
        return;
      }
      if (pathname.startsWith('/admin/')) {
        if (!serveStatic(res, adminDir, pathname.slice('/admin'.length))) sendText(res, 404, 'Не найдено');
        return;
      }
      if (pathname === '/') {
        serveStatic(res, distDir, '/index.html', 'Сайт ещё не собран. Выполните: npm run build');
        return;
      }
      if (!serveStatic(res, distDir, pathname)) sendText(res, 404, 'Не найдено');
    })().catch(() => {
      if (!res.headersSent) sendText(res, 500, 'Ошибка сервера');
      else res.end();
    });
  });
}

export function resolvePort(raw: string | undefined): number {
  const value = raw?.trim();
  if (!value) return 8791;
  const port = Number(value);
  return Number.isInteger(port) && port > 0 && port < 65536 ? port : 8791;
}

function start(): void {
  loadEnvFile(join(ROOT, '.env'));
  const port = resolvePort(process.env.ADMIN_PORT);
  const server = createLocalServer({ rootDir: ROOT });
  server.on('error', (error: NodeJS.ErrnoException) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`Порт ${port} занят. Укажите другой, например ADMIN_PORT=8788, в файле .env`);
    } else {
      console.error(`Не удалось запустить сервер админки: ${error.message}`);
    }
    process.exit(1);
  });
  server.listen(port, '127.0.0.1', () => {
    console.log(`Админка: http://127.0.0.1:${port}/admin/`);
    console.log(`Сайт:    http://127.0.0.1:${port}/ (после npm run build)`);
  });
}

const isMain = process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) start();
