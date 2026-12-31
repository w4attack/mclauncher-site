# decisions.md: Decision log
> Every non-trivial decision (stack, library, data format, behavior, spec change). Newest at the bottom. Never delete; supersede.

## D-001 Stack: one static Vite + TypeScript site; hosting on GitHub Pages + Vercel-compatible
- Date: 2026-12-31 | Decided by: Owner (question 1) + agent interpretation (to be confirmed in docs summary)
- Context: Owner wants a simple minimalist one-page site. Question 1 offered "Vite static + GitHub Pages" vs "Next.js + Vercel"; Owner answered "давай сделаем оба варианта".
- Options: 1) two codebases (Vite and Next.js) — wasteful, same output 2) one static Vite + TS + plain CSS build, deployable to GitHub Pages (Actions) and importable into Vercel with zero code changes 3) Next.js only — heavier than needed for a static one-pager
- Decision: option 2. `base: './'` relative asset paths so the same `dist/` works at root (Vercel) and sub-path (GitHub Pages). No UI framework. Tests: Vitest + jsdom.
- Reason: truly "both options" for hosting without maintaining two stacks; smallest complete solution.
- Consequences / revisit when: if the site ever needs SSR/API routes/images optimization, move to Next.js or add features.
- Status: active

## D-002 Visual direction: "overcast sky" — cool grey + muted sky-blue, Unbounded + Onest
- Date: 2026-12-31 | Decided by: agent (Owner brief: soft pleasant minimalist, sky-blue hint, wants greyish; approved in docs summary)
- Context: Owner asked for a soft, pleasant, minimalist design, a sky-blue-like hue but on a grey palette.
- Options: 1) dark near-black theme like the launcher itself — clashes with "soft", reads as default dark SaaS 2) warm cream + serif — generic AI look, rejected 3) light cool-grey "overcast sky" base with muted sky-blue accent, dark graphite launcher mockup as the single contrast anchor
- Decision: option 3. Tokens: `--mist #E9EDF1`, `--cloud #F4F7F9`, `--ink #222931`, `--ink-soft #5A6672`, `--line #CFD9E1`, `--sky #82B1D2`, `--sky-deep #4E7F9F`, `--graphite #2B3036`, `--night #152528`. Type: Unbounded (wordmark/H1/titles, blocky-rounded geometry) + Onest (body/UI), both Cyrillic. Layout: left-aligned hero text + launcher window mockup on the right; hairline-separated advantages row (no cards); centered container 1120px.
- Reason: grey + muted blue is calm and soft; blue is reserved for action/light; blocky-rounded geometry and the drawn Minecraft-like horizon/clouds tie to the product without copying Minecraft art.
- Consequences / revisit when: Owner wants a different mood or a real screenshot replaces the mockup.
- Status: active

## D-003 Two buttons exactly: big download `.exe` + small square GitHub releases icon
- Date: 2026-12-31 | Decided by: Owner (explicit request)
- Context: Owner wants minimum buttons: one bigger "Скачать" that directly downloads the `.exe`, and one smaller square with GitHub logo that opens `https://github.com/w4attack/MClauncher/releases`.
- Decision: Primary `<a>` "Скачать для Windows" → `DOWNLOAD_URL = https://github.com/w4attack/MClauncher/releases/latest/download/MClauncher.exe` (placeholder asset name until the launcher publishes a release). Small square `<a>` GitHub mark, `aria-label="Релизы на GitHub"` → `RELEASES_URL = https://github.com/w4attack/MClauncher/releases`. Footer text link "GitHub" → `REPO_URL = https://github.com/w4attack/MClauncher`. All three in `src/config.ts`.
- Reason: direct `.exe` download as asked; icon button is a familiar secondary action without extra text buttons; URLs in one file for easy swapping.
- Consequences / revisit when: launcher release asset gets a different name; repo becomes public with a release. Until then the download link may 404.
- Status: active

## D-004 Launcher mockup as drawn illustration (no real screenshot yet)
- Date: 2026-12-31 | Decided by: agent (Owner agreed "давай сделаем макет")
- Context: The launcher is at M1 stage; no release or UI screenshot exists. MClauncher `spec.md` FR-1 fully describes the window layout.
- Decision: Build the mockup in HTML/CSS inside the page following FR-1: title bar "MClauncher" + window glyphs, dark blue-green blocky landscape, graphite panel with account "Steve", version "1.21.4", checkboxes "Отложенный запуск"/"Обновить клиент", "Запустить", four icon buttons. Non-interactive, `role="img"` with `aria-label`. Replace with a real screenshot later if the Owner wishes.
- Reason: shows the product honestly and immediately; no copyrighted assets needed; zero image weight.
- Status: active

## D-005 Repository: nested local git + public GitHub `w4attack/mclauncher-site`
- Date: 2026-12-31 | Decided by: Owner (questions 4, 5, 7)
- Context: `MClauncherWebSite` was inside the home-directory git repo (no commits). Owner wants local git + GitHub; public repo needed for free GitHub Pages; gh CLI authenticated as `w4attack`.
- Decision: `git init -b main` inside `MClauncherWebSite`; public repo `w4attack/mclauncher-site`; kit folder ignored; GitHub Pages via Actions.
- Reason: isolation from the broken home-dir repo; Pages on free plan requires public repo.
- Status: active

## D-006 Language Russian only; no analytics/cookies; no env vars
- Date: 2026-12-31 | Decided by: agent (default per Owner's language; approved in docs summary)
- Context: Owner writes Russian; MClauncher UI is Russian-only; landing is for Russian-speaking players.
- Decision: All visible text in Russian; no i18n; no tracking of any kind; `.env.example` has no variables.
- Reason: one audience, minimal static site; no data collection avoids privacy/cookie obligations.
- Status: active

## D-007 Contrast fix: link accent darkened, button text token added
- Date: 2026-12-31 | Decided by: agent (verified by automated contrast test)
- Context: `--sky-deep #4E7F9F` failed WCAG AA on `--mist` for normal-size footer link text (ratio ~3.74). Button text needed an explicit token.
- Decision: `--sky-deep #3E6C8A` (4.9:1 on mist), `--sky-ink #15232B` for text on `--sky #82B1D2` (6.4:1) and on hover `--sky-hover #6FA2C7`; footer link stays 14px/500. The token list in D-002 is superseded for `--sky-deep` only.
- Reason: AA contrast without changing the soft grey + sky-blue mood.
- Status: active

## D-008 URLs injected from `src/config.ts` at build time (single source of truth)
- Date: 2026-12-31 | Decided by: agent (review finding HIGH #1; follows spec FR-2/§5)
- Context: Independent review found `src/config.ts` was only read by tests while `index.html` hardcoded the three URLs; editing config did not change the page. Spec requires URLs to live in `src/config.ts`.
- Options: 1) build-time token replacement in `index.html` via a tiny Vite `transformIndexHtml` plugin + `applyConfig()` in `src/config.ts` (output stays static, works without JS) 2) runtime JS assignment (breaks no-JS links) 3) keep hardcoded URLs and amend spec (rejected)
- Decision: option 1. `index.html` contains `%DOWNLOAD_URL%`, `%RELEASES_URL%`, `%REPO_URL%`; `applyConfig()` replaces them from the exported constants in dev and build; tests parse the applied HTML and assert the raw HTML has no hardcoded launcher URLs and that `applyConfig` maps tokens correctly. `og:url` removed (was tied to the Pages origin and wrong for Vercel).
- Reason: one place to change links, static output preserved, documented fix path in spec §9 actually works.
- Status: active

## D-009 Deploy notes and GitHub push in this environment
- Date: 2026-12-31 | Decided by: agent (execution detail)
- Context: plain `git push` hung on credentials; direct PowerShell requests to github.com failed, while `gh` API and github.io worked.
- Decision: repo `w4attack/mclauncher-site` public, Pages via Actions workflow, URLs injected from `src/config.ts`; pushes use `git -c credential.helper="!gh auth git-credential"` (no global git config changes).
- Reason: reliable non-interactive push without storing tokens or changing system settings.
- Status: active

## D-010 Spec amendment: AC-2.3 primary vs icon button size (Owner-approved)
- Date: 2026-12-31 | Decided by: Owner (answer "меня все устраивает" to the review question) + agent wording
- Context: AC-2.3 required the primary button to be at least 2x the HEIGHT of the icon button, while §7 and D-003 fix both at 56px height and the icon at 56x56 for a ≥44px touch target. The rendered buttons are 256x56 vs 56x56 (primary 4.6x wider, same height).
- Decision: AC-2.3 now reads: primary is at least 2x wider and the same height (56px); icon stays a 56x56 square. Test in `src/page.test.ts` asserts the CSS contract; browser check measured 256px vs 56px width and equal 56px height.
- Reason: matches the Owner's intent ("одна побольше, одна поменьше") and keeps phone tap targets valid.
- Status: active

## D-011 New request: admin panel with one user (scope change, pending answers)
- Date: 2026-12-31 | Decided by: Owner request; architecture NOT decided
- Context: After the static site was finished, the Owner asked for an admin panel with one user and asked the agent to create the login/password. The approved spec explicitly has no backend, no auth and no data storage on a static GitHub Pages site.
- Options: 1) local-only admin tool on the Owner's PC (Node server on 127.0.0.1, password hash in git-ignored `.env`, edits site content/links and rebuilds) 2) real online admin with serverless backend on Vercel/Cloudflare (needs Owner account/env vars; site hosting may move to Vercel) 3) static "login" page on GitHub Pages — rejected, a password in public files can be bypassed and there is nowhere to save changes.
- Decision: pending Owner answers in the final report (what to manage, local vs online). No admin code written yet.
- Status: superseded by D-012

## D-012 Admin panel: both local and Vercel, one user, texts + links editor
- Date: 2026-12-31 | Decided by: Owner instructions ("сделай 2 варианта админки, локальную и на версел, хостимся на версел", login `admin`, password 16 complex chars, start with the agent's recommendation) + agent design
- Context: Owner wants an admin panel for the landing page; site must also be hosted on Vercel. Static GitHub Pages cannot hold a secure login or save data.
- Architecture: one shared core (`shared/content.ts` content model/validation/escaping/renderHtml; `shared/auth.ts` scrypt password hash + HMAC-SHA256 session cookie; `shared/api.ts` pure router for `/api/login|logout|me|content`). Two run modes:
  1) Local: `npm run admin` (tsx, Node HTTP server on `127.0.0.1:8791`; 8787 was busy with another project's workerd) serves admin UI + API + `dist/`; saving writes `content/site.json` and runs `npm run build`; creds from git-ignored `.env`.
  2) Vercel: `api/*.ts` Vercel Functions wrap the same router; content saved in a public Vercel Blob `site-content.json` (SDK `@vercel/blob` v3, `get`/`put`, `addRandomSuffix:false`, `allowOverwrite:true`); public page fetches `/api/content` only when built on Vercel (`data-live-api="true"` from `renderHtml`), otherwise baked content stays.
- Editable fields: hero title, lead, note, download label, downloadUrl, releasesUrl, repoUrl, 3 advantages (title+text). Validation in `shared/content.ts` (non-empty trimmed text, length limits, https-only URLs without credentials, exactly 3 advantages). HTML-escaped at render; client DOM uses textContent.
- Auth: single user `admin`; password hash `scrypt$<salt>$<hash>` (random 16-byte salt, 32-byte key); session cookie `mcl_admin` HttpOnly SameSite=Strict Max-Age 8h + Secure on HTTPS, HMAC-SHA256 signed; no server-side sessions; logout clears cookie. Login/password shown once to the Owner in chat per Owner request; only hash/secret in env, never in git.
- Page template: `index.html` uses `%TITLE%`, `%LEAD%`, `%NOTE%`, `%DOWNLOAD_LABEL%`, `%DOWNLOAD_URL%`, `%RELEASES_URL%`, `%REPO_URL%`, `%ADV1..3_TITLE/TEXT%`, `%LIVE_API%` tokens; `src/config.ts` removed; defaults in `shared/content.ts` (`DEFAULT_CONTENT`), local override `content/site.json`.
- Rejected: client-side password on static hosting (visible/bypassable, nowhere to save), separate DB services (not needed for one JSON).
- Consequences / revisit when: multiple admins/roles, media uploads, password reset, or content history are requested; move store to a database then. Login rate limiting is not implemented (shortcut noted in `shared/api.ts`).
- Status: active

## D-013 New dependencies for admin: @vercel/blob, @vercel/node, @types/node, tsx
- Date: 2026-12-31 | Decided by: agent
- Context: Vercel Blob for persistent online content; Vercel function request/response types; Node types for local server/tests; tsx runs the TypeScript local admin server.
- Reason: minimal set; no web framework, no UI library, no database client.
- Status: active

## D-014 Vercel production deploy and v1.1 review fixes
- Date: 2026-12-31 | Decided by: agent execution (Owner provided Vercel token via secret card; Owner asked for Vercel hosting)
- Context: Vercel token obtained; project `mclauncher-site` linked, public Blob store connected (`BLOB_READ_WRITE_TOKEN`), env vars `ADMIN_USER`, `ADMIN_PASSWORD_HASH`, `ADMIN_SESSION_SECRET` set for Production. First production function failed with `ERR_MODULE_NOT_FOUND` because Vercel Functions run as ESM without bundling the relative TS imports.
- Decision: relative imports in `api/*.ts` and `shared/*.ts` use explicit `.js` extensions (commit 7624385); Vercel Git integration auto-deploys `main`. Production verified at https://mclauncher-site.vercel.app/ (`/`, `/admin/`, `/api/content`, login, PUT). Review fixes: `ADMIN_PORT` empty/invalid falls back to 8791; local `/admin` redirects 308 to `/admin/`; BOMs stripped; `.env.example` default port comment fixed to 8791. Blob `cacheControlMaxAge: 60` kept (changes visible within ≤60 s).
- Reason: smallest change that works on Node ESM and Vercel; keeps one codebase for local + online admin.
- Status: active
