import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createBlobStore } from '../shared/store-blob';
import { runVercel } from '../shared/vercel';

export default function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  return runVercel(req, res, '/api/content', createBlobStore());
}
