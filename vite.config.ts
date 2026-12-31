import { defineConfig } from 'vite';
import { applyConfig } from './src/config';

export default defineConfig({
  base: './',
  plugins: [
    {
      name: 'mclauncher-config',
      transformIndexHtml: (html) => applyConfig(html),
    },
  ],
});
