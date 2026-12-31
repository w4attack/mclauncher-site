# progress.md: Living status
> Update after EVERY task. This file lets any chat/model/agent continue with zero loss.

## Current state
- Project: mclauncher-site | Phase: 2 Docs | Autonomy: C
- Current milestone: M0 | Current task: awaiting Owner approval of spec+plan
- Last commit: (docs commit pending) | Last stable tag: none
- Tests: none yet (no code) as of 2026-12-31
- GitHub: not created yet; planned public repo `w4attack/mclauncher-site`

## Tasks
| ID | Name | Status | Commit |
|---|---|---|---|
| T-001 | Git init, gitignore, env.example, docs | in progress | - |
| T-002 | Vite + TS + Vitest scaffold | todo | - |
| T-003 | README skeleton | todo | - |
| T-010 | config.ts + page content markup | todo | - |
| T-020 | Design system and styling | todo | - |
| T-021 | Launcher window mockup | todo | - |
| T-022 | Responsive + motion + a11y polish | todo | - |
| T-030 | Visual run desktop + mobile | todo | - |
| T-031 | GitHub repo + Pages deploy | todo | - |
| T-032 | Security pass | todo | - |
| T-033 | Independent review + fixes | todo | - |
| T-034 | Final README, tag v1.0.0 | todo | - |

## Next steps (max 3)
1. Owner says "approved" → T-001/T-002 set up tooling.
2. M1 page: tests → markup/config → styling → mockup → responsive polish.
3. M2 visual check, GitHub Pages deploy, review, tag.

## Blocked / waiting for the Owner
- Approval of `spec.md` + `plan.md` (kit Golden Rule 1: no code before approved docs).

## Known issues
- Download button points to placeholder `.../releases/latest/download/MClauncher.exe`; launcher has no release yet and its repo is private → link will 404 until release is published / repo opened.
- Owner's answer "both tech options" interpreted as both hosting targets (GitHub Pages + Vercel) for one static Vite build; flagged in summary to Owner.

## How to run (current)
- Not scaffolded yet. Planned: Install `npm install` | Run `npm run dev` | Test `npm test` | Typecheck `npm run typecheck` | Build `npm run build`

## Handoff block (for a new chat or another model)
- Read first: `AGENTS.md`, `progress.md`, `plan.md`, `spec.md`, `decisions.md`
- Where we stopped: docs written, awaiting Owner approval, no app code yet.
- Do NOT: modify/delete `example VIBECODE kit/`; edit spec without Owner; use the home-dir git repo (create/use the nested repo in `MClauncherWebSite`); add frameworks/analytics.
- Watch out: PowerShell 5.1 (no `&&`, use `;`). Node 24.13.1, npm 11.8.0, git 2.52.0, gh CLI authenticated as `w4attack`. Kit is a reference workflow; UI work must follow `frontend-design` + `skills/ui-design/SKILL.md`.

## Session log (newest first)
- 2026-12-31 agent: Phase 0/1 done (Owner: autonomy C, GitHub yes, public repo `mclauncher-site`, Russian, grey+sky-blue minimalist, big download button + small square GitHub button). Wrote spec/plan/agents/progress/decisions/README/skills; awaiting "approved".
