# mclauncher-site

Single-page landing website for **MClauncher** — a simple dark desktop Minecraft launcher for Windows. Soft grey palette with a muted sky-blue accent, minimalist layout, one big download button and one small GitHub button.

Live: https://w4attack.github.io/mclauncher-site/

## Requirements
- Node.js 24+ and npm 11+ (verified with Node 24.13.1, npm 11.8.0)
- Windows 10/11 (any OS works for development)
- Git 2.52+

## Setup
1. Open this folder.
2. `npm install`
3. No `.env` needed — the site has no secrets or environment variables.

## Run
`npm run dev`

## Test
`npm test` (Vitest) · `npm run typecheck` (TypeScript)

## Build
`npm run build` → static output in `dist/` (relative asset paths, works on GitHub Pages and Vercel).

## Download link placeholder (important)
All external URLs live in **`src/config.ts`** (`DOWNLOAD_URL`, `RELEASES_URL`, `REPO_URL`). A small Vite plugin (`vite.config.ts` → `transformIndexHtml`) injects them into `index.html` at build/dev time, so the final page is still static and works without JavaScript.

- The big button points to `https://github.com/w4attack/MClauncher/releases/latest/download/MClauncher.exe`.
- The launcher repository `w4attack/MClauncher` is currently **private and has no releases**, so this link (and the GitHub icon + footer link) will return 404 for visitors until the Owner makes that repository public and publishes a release with an asset named **`MClauncher.exe`**.
- If the release asset gets a different filename, edit `DOWNLOAD_URL` in `src/config.ts` only and rebuild.

## Environment variables
None.

## Project structure
```
index.html            Static page markup (content, launcher mockup); URLs inserted from src/config.ts
src/config.ts         External URLs (download .exe, GitHub releases, repo) + token replacement helper
src/styles.css        Design tokens, layout, mockup styles
src/main.ts           Adds the .js class (enables the entrance/cloud animations only when JS is on)
src/page.test.ts      DOM/config/a11y/contrast tests (Vitest + jsdom)
public/favicon.svg    Favicon (4-block mark in the site palette)
.github/workflows/    GitHub Pages deploy workflow (test + build + deploy)
docs: spec.md, plan.md, progress.md, decisions.md, AGENTS.md
skills/               Agent how-to notes (UI design, deploy)
example VIBECODE kit/ Owner's reference kit (git-ignored, not part of the site)
```

## Docs
`spec.md` (what), `plan.md` (order), `progress.md` (status), `decisions.md` (why), `AGENTS.md` (rules for AI agents).

## Deploy
- GitHub Pages: push to `main`; the Actions workflow runs tests, builds and deploys to https://w4attack.github.io/mclauncher-site/.
- Vercel: import the same repository; framework preset Vite, output `dist`. No code changes needed.

## Backup and restore
The whole site is source files in this repository; nothing is stored on a server. Clone the repo to restore.
