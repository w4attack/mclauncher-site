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
