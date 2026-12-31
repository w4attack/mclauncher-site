# AGENTS.md: permanent rules for AI agents in this repository
> **Read this file at the start of EVERY session.**

## Owner settings (Phase 0, 2026-12-31)
- Owner language: Russian (code, file names, commits, technical docs: English)
- Autonomy mode: C (autopilot: go through the plan; stop only for blocking questions, 3-strikes failures, risky actions and the final result)
- OS / shell: Windows 10/11, PowerShell 5.1 (no `&&`; use `;` or separate commands)
- Explanation level: simple, no jargon
- Has UI: yes (visual check in browser required)
- Git remote: GitHub (account `w4attack`), plus local Git
- Multiple agents/models used: yes (keep `progress.md` accurate)
- Owner is not a programmer; do not make silent product/business/architecture decisions

## Project in one line
Single-page static Russian landing site for the MClauncher desktop Minecraft launcher: soft grey + sky-blue minimalist design, one big download button and one square GitHub button.

## Source of truth: read in this order
1. `AGENTS.md` (this file)  2. `progress.md`  3. `plan.md`  4. `spec.md`  5. `decisions.md`  6. relevant `skills/*/SKILL.md`
Conflict priority: **spec.md > plan.md > chat messages**. Never override `spec.md` without the Owner's explicit approval.

## Commands (keep up to date!)
- Install: `npm install`
- Run (dev): `npm run dev`
- Test (all): `npm test`
- Test (single): `npx vitest run src/page.test.ts`
- Type-check: `npm run typecheck`
- Build: `npm run build`
- Preview build: `npm run preview`

## NEVER (without the Owner's explicit permission)
- Edit or delete tests to make them pass. If a test looks wrong: stop, explain, ask.
- Edit `spec.md`. (Changes are proposed to the Owner, then logged in `decisions.md`.)
- Delete files/folders you did not create; overwrite Owner files; touch anything outside this folder. (The kit folder `example VIBECODE kit/` is Owner's reference; never modify/delete it; it is git-ignored.)
- Run `git reset --hard`, force-push, rewrite history, delete branches/tags.
- Install global software, change system settings, use paid services, send data to third parties.
- Commit secrets, `.env`, keys, tokens, personal data. Print secrets in logs or chat.
- Add features, libraries or refactors that are not in `plan.md` ("while I'm here" changes).
- Invent APIs, functions, versions, requirements or test results.
- Claim "done" without running the tests and showing the result.

## Workflow per task (never skip steps)
1. Re-read `progress.md`, the task in `plan.md`, linked parts of `spec.md`.
2. Git checkpoint (clean tree; commit `chore: checkpoint before T-XXX` if needed).
3. Write tests from acceptance criteria → run → they must FAIL for the right reason (logic/DOM tasks).
4. Write minimal code → tests green.
5. Run the FULL suite + typecheck. All green.
6. UI task? Check in a browser: mobile viewport (~390x844) + desktop (~1280x800), run the scenario, take screenshots, read console errors.
7. Update `plan.md` (tick), `progress.md`, `decisions.md` (if any decision), README/commands (if changed).
8. Commit: `type(T-XXX): description` (feat / fix / test / refactor / docs / chore).
9. Report in the standard format. Continue or stop according to the Autonomy mode.

## Autonomy modes
- C: continue through the plan; stop only for blocking questions, 3-strikes, risky actions, final result.
- Risky actions always need the Owner's OK first (see NEVER list).

## Git rules
- Local Git in `C:\Users\msale\Desktop\MClauncherWebSite` (separate repo; the home-directory git repo must not be used).
- Remote: `https://github.com/w4attack/mclauncher-site` (public; required for free GitHub Pages), branch `main`.
- Tag stable states: `stable-M0`, `stable-M1`, `v1.0.0`.
- `example VIBECODE kit/` stays on disk but is git-ignored.
- On breakage: read the real error, check `git diff`, fix minimally. If worse than the last good state: propose rollback and wait for OK.

## Testing rules
- TDD for logic/DOM: tests first, from `spec.md` acceptance criteria.
- Tests are the contract. Failing test = the code is wrong, not the test (unless the Owner agrees otherwise).
- No skips, no flaky tests.

## Failure rule
Same problem unsolved after 3 DIFFERENT attempts → STOP. Report: problem, what you tried, hypotheses, suggested options. Wait.

## Context rules
- The chat is NOT memory. Files are. Update `progress.md` after every task.
- Keep replies short. Do not dump whole files into the chat unless asked.

## Security rules
- No secrets needed. `.env.example` present for convention.
- Validate external links; external links use `rel="noopener noreferrer"`.
- No third-party scripts/analytics/trackers.
- Mention any new dependency with a one-line reason (site: vite, typescript, vitest, jsdom; admin v1.1: @vercel/blob for online content storage, @vercel/node for function types, @types/node, tsx to run the local TypeScript admin server).

## Communication
- Language: Russian with the Owner. Plain words. Decisions → options + recommendation.
- Report format: DONE / Changes / Tests / Visual check / Commit / Decisions / Next / Need from you.

## Skills index
- `skills/ui-design/SKILL.md`: design tokens, visual rules and browser check for this site (load before any styling/UI work).
- `skills/deploy-github-pages/SKILL.md`: GitHub repo creation, Pages workflow and verification steps (load for M2 deploy).
- `skills/admin-panel/SKILL.md`: admin panel core (content, auth, local server, Vercel functions + Blob); load for any admin/content/credential/Vercel task.
