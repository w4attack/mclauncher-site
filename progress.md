# progress.md: Living status
> Update after EVERY task. This file lets any chat/model/agent continue with zero loss.

## Current state
- Project: mclauncher-site | Phase: 3 Dev v1.1 (admin) | Autonomy: C
- Current milestone: M3 admin (local done, Vercel deploy blocked) | Current task: T-046 Vercel deploy — BLOCKED on Vercel token (request card timed out twice)
- Last commit: see git log (admin feature commit 36f79a6 pushed; GitHub Pages workflow green) | Last stable tags: v1.0.0, stable-M0, stable-M1
- Tests: 69 passed / 0 failed (Vitest, 6 files), typecheck green, build green as of 2026-12-31
- Live: https://w4attack.github.io/mclauncher-site/ (GitHub Pages, public repo `w4attack/mclauncher-site`, Pages run on 36f79a6: success)
- Vercel: NOT deployed yet (`mclauncher-site.vercel.app` returns 404); needs Owner's Vercel token.

## Tasks
| ID | Name | Status | Commit |
|---|---|---|---|
| T-001..T-034 | v1.0.0 static site (M0-M2, review, tag) | done | see git log / v1.0.0 |
| T-040 | Content model, validation, renderHtml, tokens in index.html | done | 36f79a6 |
| T-041 | Auth core: scrypt hash, HMAC session cookie | done | 36f79a6 |
| T-042 | API router /api/login|logout|me|content + tests | done | 36f79a6 |
| T-043 | File + Blob stores, Vercel functions, local server (8791) | done | 36f79a6 |
| T-044 | Admin UI public/admin/ + client applyDom/main | done | 36f79a6 |
| T-045 | Credentials generated: admin + 16-char password; .env local (git-ignored) | done | 36f79a6 (no secrets in git) |
| T-046 | Vercel deploy: project, Blob store, env vars, production, verify | BLOCKED: Vercel token request timed out (2 attempts) | - |
| T-047 | Security pass + independent review of v1.1 + tag v1.1.0 | todo | - |

## Next steps (max 3)
1. Get Vercel token from Owner via request_secret card (Owner must respond; card timed out twice).
2. T-046 with token: `npx vercel@latest link --yes --project mclauncher-site` → create public Blob store + connect (sets `BLOB_READ_WRITE_TOKEN`) → set env `ADMIN_USER`, `ADMIN_PASSWORD_HASH`, `ADMIN_SESSION_SECRET` for production (values from local `.env`, never print) → `npx vercel@latest --prod --yes` → verify `/`, `/admin/`, login, save content, public page live update.
3. T-047: security pass, independent review, fix findings, README final, tag v1.1.0.

## Blocked / waiting for the Owner
- **Vercel token** (T-046): `t3-code_request_secret` for a Vercel token (https://vercel.com/account/tokens) timed out twice with `MCP error -32001: Request timed out`. Owner needs to be present and fill the card (or say "готов" so the agent calls it again). Never ask for or print the token in chat.
- MClauncher repo `w4attack/MClauncher` still private with no releases → site links 404 for visitors until public + release `MClauncher.exe` (editable in admin).
- Vercel Git auto-deploy: after project exists, optionally connect repo (`npx vercel@latest git connect`) — may need Owner's GitHub app permission in dashboard.

## Known issues
- Vercel deployment pending (blocked above); GitHub Pages is live.
- Local admin port is 8791 (8787 was occupied by another project's workerd; do not kill that process).
- This model cannot view screenshot images; UI checks done via DOM geometry/computed styles/pixels/Tab checks in browser preview.

## How to run (current)
- Install: `npm install` | Run site: `npm run dev` | Test: `npm test` | Typecheck: `npm run typecheck` | Build: `npm run build`
- Local admin: `npm run admin` → http://127.0.0.1:8791/admin/ (needs local `.env`; login `admin`, password given to Owner in chat only)
- Admin API: `POST /api/login`, `POST /api/logout`, `GET /api/me`, `GET /api/content`, `PUT /api/content`

## Handoff block (for a new chat or another model)
- Read first: `AGENTS.md`, `progress.md`, `plan.md`, `spec.md`, `decisions.md`, `skills/ui-design/SKILL.md`, `skills/admin-panel/SKILL.md`, `skills/deploy-github-pages/SKILL.md`
- Where we stopped: v1.1 admin panel implemented, tested (69 tests) and verified locally end-to-end (login → edit title → save → rebuild → dist updated → revert). Pushed as 36f79a6; GitHub Pages run green. Vercel deploy blocked on token.
- Do NOT: commit `.env` or any secret/token; print the admin password hash/session secret/Vercel token; edit tests to make them pass; touch `example VIBECODE kit/`; kill processes not started by this session (mp3player workerd on 8787).
- Watch out: PowerShell 5.1 (no `&&`); direct requests to github.com may fail (use `gh`); plain `git push` hangs → `git -c credential.helper="!gh auth git-credential" push`; npm registry sometimes flaky (retry with `--fetch-retries=5`); Vercel CLI via `npx --yes vercel@latest` (has `storage create/connect` for Blob; `vercel env add` for env vars); Vercel build sets `VERCEL=1` → `data-live-api="true"`, so live page fetches `/api/content`; Blob store must be public (`access: 'public'` in `shared/store-blob.ts`).
- Admin credentials: login `admin`; 16-char password was shown to the Owner in chat (2026-12-31) and is NOT stored in this repo; hash + session secret are in local `.env` (git-ignored) and must be added to Vercel env.

## Session log (newest first)
- 2026-12-31 agent: v1.1 admin (local + Vercel code): content model/tokens/renderHtml; auth (scrypt + HMAC cookie); pure API router; file + Blob stores; Vercel functions; admin UI; local server (port 8791); 69 tests green; local admin E2E verified in browser (login, save+rebuild, revert; mobile 390 no overflow). Credentials generated (admin + 16-char password, shown to Owner in chat). Committed 36f79a6, pushed; Pages workflow green. Vercel token card timed out twice → Vercel deploy blocked.
- 2026-12-31 agent: v1.0.0 static site complete, reviewed, tagged, live on GitHub Pages.
- 2026-12-31 agent: Docs approved; M0/M1 implemented and deployed (details in git log / v1.0.0).
