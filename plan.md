# plan.md: Development plan
> HOW and in WHAT ORDER. Derived from `spec.md`. One task at a time. Size > M must be split.
> Status legend: [ ] todo | [~] in progress | [x] done | [!] blocked

## Conventions
- Task ID: `T-001`... | Size: S (<30 min) / M (<2 h) / L (split it!)
- "Parallel-safe": yes = touches independent files/modules (can be done in parallel)

## M0: Project setup
- [x] **T-001** Initialize Git, `.gitignore`, `.env.example`, project docs; first commit
  - Size: S | Parallel-safe: no | Refs: n/a
  - Tests: none (docs/chore)
  - Done when: `git init -b main` in `MClauncherWebSite`, kit folder ignored, `git log` shows `chore: initial project documents`, tree clean
- [x] **T-002** Vite + TypeScript + Vitest scaffold and a trivial passing test; document commands in `AGENTS.md`
  - Size: S | Parallel-safe: no | Refs: FR-6, FR-7
  - Tests: one trivial passing test (`expect(true)`)
  - Done when: `npm test` green; `npm run build` produces `dist/`; `npm run typecheck` exits 0
- [x] **T-003** `README.md` skeleton
  - Size: S | Parallel-safe: yes | Refs: n/a
  - Done when: README lists requirements, setup, run, test, build, deploy, structure

> Milestone gate M0: tag `stable-M0`.

## M1: Page (content, design, mockup)
- [x] **T-010** `src/config.ts` + page markup content in `index.html`
  - Refs: FR-1, FR-2, FR-3, FR-4 | Size: M | Parallel-safe: no | Depends on: T-002
  - Tests to write first (in `src/page.test.ts`): AC-1.1..1.4, AC-2.1..2.2, AC-3.1..3.3, AC-4.1..4.2
  - Done when: all content/link/ARIA tests green
- [x] **T-020** Visual design system and page styling (`src/styles.css`): tokens, hero grid, buttons, advantages, footer, sky/cloud background
  - Refs: FR-5 | Size: M | Parallel-safe: no | Depends on: T-010
  - Tests: token sanity test (AC-5.5 contrast computed in test), rest verified by visual check
  - Done when: stylesheet complete, contrast test green
- [x] **T-021** Launcher window mockup styling and iconography (title bar, landscape background, graphite panel, icon row)
  - Refs: FR-4 | Size: M | Parallel-safe: no | Depends on: T-020
  - Tests: AC-4.3 (no interactive elements inside; structure order) + visual check
  - Done when: mockup looks like MClauncher `spec.md` FR-1 and is legible at desktop and mobile widths
- [x] **T-022** Responsive + motion + accessibility polish (`prefers-reduced-motion`, focus-visible, 360px..1440px)
  - Refs: FR-5 | Size: S | Parallel-safe: no | Depends on: T-021
  - Tests: AC-5.3, AC-5.4 (markup present without JS); visual check for AC-5.1, AC-5.2
  - Done when: no horizontal scroll at 360/390/1280, focus ring visible, reduced-motion honored

> Milestone gate M1: tag `stable-M1`, full suite green, report.

## M2: Release
- [x] **T-030** Visual run on desktop (1280x800) + mobile (390x844): screenshots, console errors, link check
  - Refs: FR-5, FR-6 | Size: S | Parallel-safe: no | Depends on: T-022
  - Done when: screenshots reviewed, no console errors, no horizontal scroll, 2 buttons visible
- [x] **T-031** GitHub: create public repo `w4attack/mclauncher-site`, push `main`, add Pages workflow, verify HTTP 200
  - Refs: FR-6 | Size: S | Parallel-safe: no | Depends on: T-030
  - Done when: Actions run green, Pages URL returns HTTP 200
- [x] **T-032** Security pass: no secrets, external links `noopener`, no third-party scripts, no debug leftovers
  - Refs: FR-6, NFR | Size: S | Parallel-safe: no | Depends on: T-031
  - Done when: dependency/secret grep clean
- [x] **T-033** Independent review (fresh sub-agent, `REVIEWER.md` prompt); fix findings as new tasks
  - Refs: DoD | Size: S | Parallel-safe: no | Depends on: T-032
  - Done when: review findings addressed and tests re-run
- [x] **T-034** Final README + handover note + tag `v1.0.0`
  - Refs: DoD | Size: S | Parallel-safe: no | Depends on: T-033
  - Done when: stranger can install/build/deploy from README; tag exists; final report

## M3: v1.1 Admin panel (local + Vercel)
- [x] **T-040** Content model + validation + HTML rendering in `shared/content.ts`; `index.html` switches to content tokens; `content/site.json` optional override
  - Refs: FR-9, FR-10 | Size: M | Parallel-safe: no | Depends on: v1.0.0
  - Tests first: validation (valid/invalid/empty/bad URLs/lengths/advantages count), escaping, renderHtml tokens, raw index.html has tokens not hardcoded texts.
- [x] **T-041** Auth core in `shared/auth.ts` (scrypt hash/verify, HMAC session, expiry, tampering) + tests
  - Refs: FR-8 | Size: S | Parallel-safe: no | Depends on: T-040
- [x] **T-042** Pure API router `shared/api.ts` (login/logout/me/content GET/PUT) + tests with in-memory store
  - Refs: FR-8, FR-9 | Size: M | Parallel-safe: no | Depends on: T-041
  - Tests: 200/401/422/503/404/405, no write on invalid or anonymous, cookie flags.
- [x] **T-043** Stores: file store (`content/site.json`) + Vercel Blob store; Vercel adapters in `api/*.ts`; local server `server/local-server.ts` (`npm run admin`, save + rebuild, serve dist/admin, traversal guard)
  - Refs: FR-10, FR-11 | Size: M | Parallel-safe: no | Depends on: T-042
  - Tests: file store round-trip, local HTTP login/save/me/logout via fetch against a test server, traversal 400/404.
- [x] **T-044** Admin UI `public/admin/` (login + editor, mobile/desktop) and public runtime `src/applyDom.ts` + `src/main.ts` live fetch on Vercel
  - Refs: FR-9 | Size: M | Parallel-safe: no | Depends on: T-042
  - Tests: admin HTML structure/a11y basics, applyDom tests; browser check local admin at desktop + mobile.
- [x] **T-045** Generate credentials (`admin` + 16-char password), write local `.env` (git-ignored), update `.env.example` names only
  - Refs: FR-8, FR-10 | Size: S | Parallel-safe: no | Depends on: T-041
- [x] **T-046** Vercel deploy: request token, create project, Blob store connected, env vars set, deploy production, verify `/`, `/admin/`, login, save API
  - Refs: FR-11 | Size: M | Parallel-safe: no | Depends on: T-044, T-045
  - Result: deployed at https://mclauncher-site.vercel.app/ (project `mclauncher-site`, public Blob store connected, env vars set in Production, GitHub auto-deploy works, `/`, `/admin/`, `/api/content`, login/save verified live; ESM `.js` imports fixed in 7624385).
- [x] **T-047** Security pass + independent review of v1.1; fix findings; final README; tag `v1.1.0`
  - Refs: DoD | Size: S | Parallel-safe: no | Depends on: T-046
  - Result: security pass clean (no secrets tracked); independent review findings fixed (empty/invalid `ADMIN_PORT` fallback, `/admin` → `/admin/` redirect, UTF-8 BOMs stripped from touched code, `.env.example` port comment); 71 tests green; README updated; tag `v1.1.0`.

## Parallel work map
Not needed (single small project, sequential).
