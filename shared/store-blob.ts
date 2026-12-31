import { get, put } from '@vercel/blob';
import type { ContentStore } from './api.js';
import { validateContent } from './content.js';

const PATHNAME = 'site-content.json';

export function createBlobStore(): ContentStore {
  return {
    async get() {
      const result = await get(PATHNAME, { access: 'public', useCache: false });
      if (!result || result.statusCode !== 200) return null;
      const text = await new Response(result.stream).text();
      const valid = validateContent(JSON.parse(text) as unknown);
      return valid.ok ? valid.value : null;
    },
    async set(content) {
      await put(PATHNAME, JSON.stringify(content), {
        access: 'public',
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: 'application/json',
        cacheControlMaxAge: 60,
      });
    },
  };
}
