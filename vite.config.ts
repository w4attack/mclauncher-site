import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import { renderHtml } from './shared/content';
import { readLocalContent } from './shared/store-file';

const content = readLocalContent(resolve(process.cwd(), 'content/site.json'));

export default defineConfig({
  base: './',
  plugins: [
    {
      name: 'mclauncher-content',
      transformIndexHtml: (html) => renderHtml(html, content, { liveApi: Boolean(process.env.VERCEL) }),
    },
  ],
});
