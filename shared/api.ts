import { DEFAULT_CONTENT, validateContent, type SiteContent } from './content.js';
import {
  clearSessionCookie,
  createSession,
  readCookie,
  sessionCookie,
  verifyPassword,
  verifySession,
} from './auth.js';

export interface ContentStore {
  get(): Promise<SiteContent | null>;
  set(content: SiteContent): Promise<void>;
}

export interface AdminEnv {
  ADMIN_USER?: string;
  ADMIN_PASSWORD_HASH?: string;
  ADMIN_SESSION_SECRET?: string;
}

export interface ApiRequest {
  method: string;
  path: string;
  body?: unknown;
  cookieHeader?: string;
  secure?: boolean;
}

export interface ApiResponse {
  status: number;
  headers?: Record<string, string>;
  body?: unknown;
}

const MAX_BODY_BYTES = 100 * 1024;

function json(status: number, body: unknown, headers: Record<string, string> = {}): ApiResponse {
  return {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
    body,
  };
}

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

// shortcut: no login rate limiting or lockout, add if the admin endpoint is ever attacked
export async function handleApi(
  req: ApiRequest,
  deps: { store: ContentStore; env: AdminEnv; now?: () => number },
): Promise<ApiResponse> {
  const method = (req.method || 'GET').toUpperCase();
  const path = req.path.replace(/\/+$/, '') || '/';
  const env = deps.env;
  const now = deps.now ?? Date.now;
  const session = () => verifySession(readCookie(req.cookieHeader), env.ADMIN_SESSION_SECRET ?? '', now());
  const secure = Boolean(req.secure);

  if (req.body !== undefined) {
    let size = 0;
    try {
      size = Buffer.byteLength(JSON.stringify(req.body) ?? '', 'utf8');
    } catch {
      size = 0;
    }
    if (size > MAX_BODY_BYTES) return json(413, { error: 'Слишком большой запрос.' });
  }

  if (path === '/api/login') {
    if (method !== 'POST') return json(405, { error: 'Метод не поддерживается.' }, { allow: 'POST' });
    if (!env.ADMIN_USER || !env.ADMIN_PASSWORD_HASH || !env.ADMIN_SESSION_SECRET) {
      return json(503, { error: 'Админка не настроена: проверьте переменные окружения.' });
    }
    const body = asRecord(req.body);
    const user = typeof body.user === 'string' ? body.user.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    if (!user || !password) return json(400, { error: 'Введите логин и пароль.' });
    const userOk = user === env.ADMIN_USER;
    const passwordOk = verifyPassword(password, env.ADMIN_PASSWORD_HASH);
    if (!userOk || !passwordOk) return json(401, { error: 'Неверный логин или пароль.' });
    const token = createSession(env.ADMIN_USER, env.ADMIN_SESSION_SECRET, now());
    return json(200, { ok: true, user: env.ADMIN_USER }, { 'set-cookie': sessionCookie(token, { secure }) });
  }

  if (path === '/api/logout') {
    if (method !== 'POST') return json(405, { error: 'Метод не поддерживается.' }, { allow: 'POST' });
    return json(200, { ok: true }, { 'set-cookie': clearSessionCookie(secure) });
  }

  if (path === '/api/me') {
    if (method !== 'GET') return json(405, { error: 'Метод не поддерживается.' }, { allow: 'GET' });
    const current = session();
    return json(200, current ? { authenticated: true, user: current.user } : { authenticated: false });
  }

  if (path === '/api/content') {
    if (method === 'GET') {
      let stored: SiteContent | null = null;
      try {
        stored = await deps.store.get();
      } catch {
        stored = null;
      }
      const valid = stored ? validateContent(stored) : null;
      return json(200, valid && valid.ok ? valid.value : DEFAULT_CONTENT);
    }
    if (method === 'PUT') {
      if (!session()) return json(401, { error: 'Нужно войти в админку.' });
      const valid = validateContent(req.body);
      if (!valid.ok) return json(422, { error: 'Проверьте поля формы.', errors: valid.errors });
      try {
        await deps.store.set(valid.value);
      } catch {
        return json(500, { error: 'Не удалось сохранить изменения. Попробуйте ещё раз.' });
      }
      return json(200, { ok: true, content: valid.value });
    }
    return json(405, { error: 'Метод не поддерживается.' }, { allow: 'GET, PUT' });
  }

  return json(404, { error: 'Не найдено.' });
}
