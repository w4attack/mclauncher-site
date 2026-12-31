# progress.md: Living status
> Update after EVERY task. This file lets any chat/model/agent continue with zero loss.

## Current state
- Project: mclauncher-site | Phase: v1.1 released | Autonomy: C
- Current milestone: M3 admin (local + Vercel) DONE | Current task: none (v1.1.0 released)
- Last stable tags: v1.0.0, v1.1.0, stable-M0, stable-M1
- Tests: 71 passed / 0 failed (Vitest, 6 files), typecheck green, build green as of 2026-12-31
- Live (Vercel, recommended): https://mclauncher-site.vercel.app/ (online admin at /admin/, GitHub auto-deploy on push to main)
- Live (GitHub Pages, static fallback): https://w4attack.github.io/mclauncher-site/ (repo `w4attack/mclauncher-site`, workflow green)

## Tasks
| ID | Name | Status | Commit |
|---|---|---|---|
| T-001..T-034 | v1.0.0 static site (M0-M2, review, tag) | done | see git log / v1.0.0 |
| T-040 | Content model, validation, renderHtml, tokens in index.html | done | 36f79a6 |
| T-041 | Auth core: scrypt hash, HMAC session cookie | done | 36f79a6 |
| T-042 | API router /api/login\|logout\|me\|content + tests | done | 36f79a6 |
| T-043 | File + Blob stores, Vercel functions, local server (8791) | done | 36f79a6 |
| T-044 | Admin UI public/admin/ + client applyDom/main | done | 36f79a6 |
| T-045 | Credentials generated: admin + 16-char password; .env local (git-ignored) | done | 36f79a6 (no secrets in git) |
| T-046 | Vercel deploy: project, Blob store, env vars, production, verify | done | 7624385 (+ git auto-deploy) |
| T-047 | Security pass + independent review of v1.1; fixes; README; tag v1.1.0 | done | see git log / v1.1.0 |

## Next steps (max 3)
1. Owner: make `w4attack/MClauncher` public and publish a release with `MClauncher.exe` (or edit download link in /admin/).
2. Owner: check the site and admin visually in a browser (this model cannot view screenshots).
3. Optional: rotate admin password if it was ever exposed outside the chat (see README Security notes).

## Blocked / waiting for the Owner
- MClauncher repo `w4attack/MClauncher` still private with no releases → site links 404 for visitors until public + release `MClauncher.exe` (editable in admin).
- Owner visual check of the site and admin UI.

## Known issues
- Login has no rate limiting/lockout (shortcut noted in `shared/api.ts`); use a strong password.
- Online content changes appear after a short Blob cache delay (≤60 s).
- This model cannot view screenshot images; UI checks done via DOM geometry/computed styles/pixels/Tab checks in browser preview.
- `spec.md` still mentions removed `src/config.ts` and old `shared/store.ts` (not edited without Owner permission; low impact).

## How to run (current)
- Install: `npm install` | Run site: `npm run dev` | Test: `npm test` | Typecheck: `npm run typecheck` | Build: `npm run build`
- Local admin: `npm run admin` → http://127.0.0.1:8791/admin/ (needs local `.env`; login `admin`, password given to Owner in chat only)
- Online admin: https://mclauncher-site.vercel.app/admin/ (same login; saves to Vercel Blob, no rebuild)
- Admin API: `POST /api/login`, `POST /api/logout`, `GET /api/me`, `GET /api/content`, `PUT /api/content`

## Handoff block (for a new chat or another model)
- Read first: `AGENTS.md`, `progress.md`, `plan.md`, `spec.md`, `decisions.md`, `skills/ui-design/SKILL.md`, `skills/admin-panel/SKILL.md`, `skills/deploy-github-pages/SKILL.md`
- Where we stopped: v1.1.0 released: admin panel works locally (`npm run admin`, port 8791) and online on Vercel (`https://mclauncher-site.vercel.app/admin/`); Vercel project `mclauncher-site` linked in `.vercel/` (git-ignored), Blob store public `site-content.json`, env vars set in Production; GitHub push auto-deploys to Vercel. Independent review findings fixed, 71 tests green.
- Do NOT: commit `.env` or any secret/token; print the admin password hash/session secret/Vercel token; edit tests to make them pass; edit `spec.md` without Owner approval; touch `example VIBECODE kit/`; kill processes not started by this session.
- Watch out: PowerShell 5.1 (no `&&`; `$` in double-quoted paths expands — use relative paths or single quotes); direct requests to github.com may fail (use `gh`); plain `git push` hangs → `git -c credential.helper="!gh auth git-credential" push`; PowerShell `Invoke-WebRequest` mangles UTF-8 JSON bodies/decoding — use node `fetch` (see temp scripts pattern) for API tests, never `Invoke-WebRequest -Body` with Cyrillic; Vercel CLI at `C:\Users\msale\AppData\Local\npm-cache\_npx\67eb4586ca667318\node_modules\vercel\dist\vc.js`; Vercel token stored in T3 secret file (read it, never print it); uploading UTF-8 edits via PowerShell `Set-Content -Encoding UTF8` adds BOM — strip BOM from touched code files (use .NET UTF8Encoding($false)); Vercel functions are ESM → relative imports need `.js` extension.
- Admin credentials: login `admin`; 16-char password was shown to the Owner in chat (2026-12-31) and is NOT stored in this repo; hash + session secret are in local `.env` (git-ignored) and in Vercel Production env vars.

## Session log (newest first)
- 2026-12-31 agent: Vercel deploy finished (T-046): project linked, Blob connected, env vars set, production READY via GitHub auto-deploy 7624385; verified /, /admin/, /api/content, login/PUT live. Restored default content after a PowerShell UTF-8 test wrote a garbled title (now matches DEFAULT_CONTENT). Independent review (T-047): fixed ADMIN_PORT empty/invalid fallback, /admin→/admin/ redirect, BOMs stripped, .env.example port comment; added 2 tests (71 total). Updated README/plan/progress/decisions, tagged v1.1.0.
- 2026-12-31 agent: v1.1 admin (local + Vercel code): content model/tokens/renderHtml; auth (scrypt + HMAC cookie); pure API router; file + Blob stores; Vercel functions; admin UI; local server (port 8791); 69 tests green; local admin E2E verified in browser (login, save+rebuild, revert; mobile 390 no overflow). Credentials generated (admin + 16-char password, shown to Owner in chat). Committed 36f79a6, pushed; Pages workflow green. Vercel deploy blocked on token then.
- 2026-12-31 agent: v1.0.0 static site complete, reviewed, tagged, live on GitHub Pages.
- 2026-12-31 agent: Docs approved; M0/M1 implemented and deployed (details in git log / v1.0.0).
