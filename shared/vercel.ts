import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleApi, type AdminEnv, type ContentStore } from './api.js';

export async function runVercel(
  req: VercelRequest,
  res: VercelResponse,
  path: string,
  store: ContentStore,
): Promise<void> {
  const env: AdminEnv = {
    ADMIN_USER: process.env.ADMIN_USER,
    ADMIN_PASSWORD_HASH: process.env.ADMIN_PASSWORD_HASH,
    ADMIN_SESSION_SECRET: process.env.ADMIN_SESSION_SECRET,
  };
  const result = await handleApi(
    {
      method: req.method ?? 'GET',
      path,
      body: req.body,
      cookieHeader: req.headers.cookie,
      secure: true,
    },
    { store, env },
  );
  if (result.headers) {
    for (const [key, value] of Object.entries(result.headers)) res.setHeader(key, value);
  }
  res.status(result.status).json(result.body ?? null);
}
