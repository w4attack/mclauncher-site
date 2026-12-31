# progress.md: Living status
> Update after EVERY task. This file lets any chat/model/agent continue with zero loss.

## Current state
- Project: mclauncher-site | Phase: 3 Dev (M2 release) | Autonomy: C
- Current milestone: M1 DONE | Current task: T-031 GitHub repo + Pages deploy
- Last commit: see git log | Last stable tag: stable-M1
- Tests: 15 passed / 0 failed (Vitest), typecheck green, build green as of 2026-12-31
- GitHub: repo not created yet; planned public `w4attack/mclauncher-site`

## Tasks
| ID | Name | Status | Commit |
|---|---|---|---|
| T-001 | Git init, gitignore, env.example, docs | done | 78aee80 |
| T-002 | Vite + TS + Vitest scaffold | done | 067e125 |
| T-003 | README skeleton | done | 78aee80 |
| T-010 | config.ts + page content markup + tests | done | aa0fba9 |
| T-020 | Design system and styling | done | aa0fba9 |
| T-021 | Launcher window mockup | done | aa0fba9 |
| T-022 | Responsive + motion + a11y polish | done | aa0fba9 |
| T-030 | Visual run desktop + mobile | done | (docs commit) |
| T-031 | GitHub repo + Pages deploy | in progress | - |
| T-032 | Security pass | todo | - |
| T-033 | Independent review + fixes | todo | - |
| T-034 | Final README, tag v1.0.0 | todo | - |

## Next steps (max 3)
1. T-031: create public repo `w4attack/mclauncher-site`, add Pages workflow, push, verify HTTP 200.
2. T-032 security pass; T-033 independent review via fresh sub-agent; fix findings.
3. T-034 final README with live URL, tag `v1.0.0`, final report.

## Blocked / waiting for the Owner
- Launcher repo `w4attack/MClauncher` is still private with no releases, so the site's download / GitHub-releases / repo links return 404 for visitors. Fix on Owner's side: make MClauncher public and publish a release asset named `MClauncher.exe` (or tell the agent the real asset name). Not blocking the site deploy.
- Vercel deploy needs the Owner to connect the repo in the Vercel dashboard (no CLI/token here); same `dist/` works there without code changes.

## Known issues
- Links to `https://github.com/w4attack/MClauncher...` 404 until the launcher repo is public / release published (placeholder per D-003).
- This model cannot view screenshot images; visual check done via DOM geometry + computed styles + pixel sampling of saved screenshots (desktop 1280x800, mobile 390x844, narrow 360px). Owner can eyeball the live site/prototype.

## How to run (current)
- Install: `npm install` | Run: `npm run dev` | Test: `npm test` | Typecheck: `npm run typecheck` | Build: `npm run build` | Preview: `npm run preview`
- Dev server was started on port 5173 for visual checks.

## Handoff block (for a new chat or another model)
- Read first: `AGENTS.md`, `progress.md`, `plan.md`, `spec.md`, `decisions.md`, `skills/ui-design/SKILL.md`, `skills/deploy-github-pages/SKILL.md`
- Where we stopped: M1 complete (landing page, mockup, 15 tests green, visual check done desktop+mobile). Next: create GitHub repo + Pages deploy (T-031), security pass, independent review, final docs/tag.
- Do NOT: edit tests to make them pass; edit spec without Owner; touch `example VIBECODE kit/`; use the home-dir git repo; add frameworks/analytics.
- Watch out: PowerShell 5.1 (no `&&`, use `;`); direct PowerShell web requests to github.com fail in this environment, use `gh` CLI/API for GitHub checks; gh authenticated as `w4attack`; Node 24.13.1, npm 11.8.0, Vite 8.4.6, Vitest 5.1.2.

## Session log (newest first)
- 2026-12-31 agent: Docs approved. T-002 scaffold + T-010..T-022 page (index.html, src/config.ts, src/styles.css, src/main.ts, src/page.test.ts, public/favicon.svg). 15 tests green, typecheck/build green. Visual check 1280x800 / 390x844 / 360px: no overflow (fixed horizon 100vw overflow by moving `.horizon` outside `.shell`), no clipping, fonts loaded, AA contrast test. Desktop + mobile screenshots saved; pixel colors verified. Tagged stable-M0/stable-M1.
- 2026-12-31 agent: Phase 0/1 done (Owner: autonomy C, GitHub yes, public repo `mclauncher-site`, Russian, grey+sky-blue minimalist, big download button + small square GitHub button). Wrote spec/plan/agents/progress/decisions/README/skills; Owner approved.
