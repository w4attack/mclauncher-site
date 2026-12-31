# mclauncher-site

Single-page landing website for **MClauncher** — a simple dark desktop Minecraft launcher for Windows. Soft grey palette with a muted sky-blue accent, minimalist layout, one big download button and one small GitHub button.

Live (after deploy): https://w4attack.github.io/mclauncher-site/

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

## Environment variables
None.

## Project structure
```
index.html            Static page markup (content, links, launcher mockup)
src/config.ts         External URLs (download .exe, GitHub releases, repo)
src/styles.css        Design tokens, layout, mockup styles
src/main.ts           Tiny progressive enhancement (no content depends on it)
src/page.test.ts      DOM/config/a11y tests (Vitest + jsdom)
public/               Favicon and static assets
.github/workflows/    GitHub Pages deploy workflow
docs: spec.md, plan.md, progress.md, decisions.md, AGENTS.md
skills/               Agent how-to notes (UI design, deploy)
example VIBECODE kit/ Owner's reference kit (git-ignored, not part of the site)
```

## Docs
`spec.md` (what), `plan.md` (order), `progress.md` (status), `decisions.md` (why), `AGENTS.md` (rules for AI agents).

## Deploy
- GitHub Pages: push to `main`; the Actions workflow builds and deploys.
- Vercel: import the same repository; framework preset Vite, output `dist`.

## Backup and restore
The whole site is source files in this repository; nothing is stored on a server. Clone the repo to restore.
