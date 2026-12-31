import { existsSync, readFileSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import type { ContentStore } from './api';
import { DEFAULT_CONTENT, validateContent, type SiteContent } from './content';

export function readLocalContent(filePath: string): SiteContent {
  try {
    if (!existsSync(filePath)) return DEFAULT_CONTENT;
    const parsed: unknown = JSON.parse(readFileSync(filePath, 'utf8'));
    const valid = validateContent(parsed);
    return valid.ok ? valid.value : DEFAULT_CONTENT;
  } catch {
    return DEFAULT_CONTENT;
  }
}

export function createFileStore(filePath: string): ContentStore {
  return {
    async get() {
      try {
        const raw = await readFile(filePath, 'utf8');
        const valid = validateContent(JSON.parse(raw) as unknown);
        return valid.ok ? valid.value : null;
      } catch {
        return null;
      }
    },
    async set(content) {
      await mkdir(dirname(filePath), { recursive: true });
      await writeFile(filePath, `${JSON.stringify(content, null, 2)}\n`, 'utf8');
    },
  };
}
