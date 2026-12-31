# spec.md: Specification
> WHAT we are building. Source of truth. After approval it changes only with the Owner's explicit permission; every change is logged in `decisions.md`.

- Project name: MClauncher website (`mclauncher-site`)
- Version of this spec: 1.0  | Date: 2026-12-31 | Status: APPROVED (Owner, 2026-12-31)

## 1. Overview
A single-page Russian landing website for the MClauncher desktop Minecraft launcher (Windows). It explains in a few words what the launcher is and gives the visitor two actions: download the launcher `.exe` with one big button, or open the GitHub releases page with one small GitHub icon button. The design is soft, calm and minimalist: cool grey palette with a muted sky-blue accent, lots of air, no clutter. The site is static, has no backend and stores no visitor data.

## 2. Goals and non-goals
**Goals**
- G-1: A visitor understands within a few seconds what MClauncher is and downloads it in one click.
- G-2: Minimalism: one screen with hero, three short advantages and a quiet footer; only two buttons on the page.
- G-3: Soft pleasant look: cool grey base, muted sky-blue accent, distinctive but quiet typography, one visual anchor (stylized launcher window mockup).
- G-4: Works on desktop and mobile, fast, no trackers, no cookies.

**Non-goals (explicitly NOT in this version)**
- NG-1: Multi-page site, blog, docs, FAQ, changelog, screenshot gallery.
- NG-2: User accounts, forms, comments, analytics, cookies, ads.
- NG-3: Hosting the `.exe` files on the site itself; the site only links to GitHub.
- NG-4: English version or language switcher (Russian only).
- NG-5: Admin panel / CMS; content is edited in source files.
- NG-6: Theme toggle (light/dark); one soft light-grey theme.
- NG-7: Real launcher screenshot (the launcher is not built yet; a faithful mockup per MClauncher `spec.md` FR-1 is used instead and can be swapped later).

## 3. Users and scenarios
- User type: Windows PC gamer looking for a simple, ad-free vanilla Minecraft launcher, often from a phone or a desktop browser.
- Scenario S-1 (download): opens the site → sees the name, one-line description and the launcher window mockup → presses "Скачать для Windows" → the browser starts downloading the `.exe`.
- Scenario S-2 (releases / GitHub): presses the small square GitHub button → GitHub releases page of the launcher opens in a new tab.
- Scenario S-3 (mobile): opens the site on a phone → hero stacks vertically, text stays readable, buttons are easy to tap, nothing scrolls sideways.

## 4. Functional requirements
Each requirement must be testable.

### FR-1: Page structure and content (MUST)
- Description: One page with: (1) hero — wordmark "MClauncher", H1, one-line lead, CTA row (big download button + small square GitHub icon button), short note under buttons, launcher window mockup; (2) three short advantages in one row ("Лёгкий", "Без рекламы", "Сам всё скачает"); (3) footer with the name and one text link to the launcher GitHub repository. All visible text is Russian. No nav menu, no popups, no cookie banners.
- Acceptance criteria:
  - AC-1.1: Given the page is open, when the DOM is inspected, then there is one `<h1>`, one hero CTA row, exactly one three-item advantages block, and one footer.
  - AC-1.2: Given the page, when all interactive controls are counted, then there are exactly two buttons: the primary download link and the GitHub icon link. The footer contains one plain text link.
  - AC-1.3: Given the page, when visible text is checked, then it contains the wordmark "MClauncher", the H1, the lead, both button labels (the primary reads "Скачать для Windows"), the three advantage titles and the footer link text "GitHub".
  - AC-1.4: Given the page, when checked for leftover template/placeholder text (e.g. "TODO", "Lorem", "Vite", "React"), then none is shown.

### FR-2: Primary download button (MUST)
- Description: A large primary link styled as a button with label "Скачать для Windows" and a small download glyph. It points directly to the launcher `.exe` on GitHub Releases. The URL lives in one place: `src/config.ts` (`DOWNLOAD_URL`), default `https://github.com/w4attack/MClauncher/releases/latest/download/MClauncher.exe`. While the launcher has no published release the URL is a documented placeholder.
- Acceptance criteria:
  - AC-2.1: Given the page, when the primary button is inspected, then its `href` equals `DOWNLOAD_URL` from `src/config.ts` and its text contains "Скачать для Windows".
  - AC-2.2: Given the page, when the primary button is inspected, then it is an `<a>` element (not a `<button>`), so it works without JavaScript.
  - AC-2.3: Given the rendered page, when the primary button is compared with the GitHub icon button, then the primary button is visually larger: at least 2x wider than the icon button and the same height (56px); the icon button stays a 56x56 square (touch target ≥44px). (Amended by Owner 2026-12-31, see decisions.md D-010.)

### FR-3: GitHub icon button and footer link (MUST)
- Description: A small square link with the GitHub mark (inline SVG, decorative) placed right next to the primary button; it opens the launcher releases page in a new tab. `RELEASES_URL` in `src/config.ts`, default `https://github.com/w4attack/MClauncher/releases`. Accessible name "Релизы на GitHub". Footer text link "GitHub" opens the repository `https://github.com/w4attack/MClauncher` (`REPO_URL`) in a new tab.
- Acceptance criteria:
  - AC-3.1: Given the icon button, when inspected, then its `href` equals `RELEASES_URL`, it has `aria-label="Релизы на GitHub"`, `target="_blank"` and `rel` containing `noopener`.
  - AC-3.2: Given the icon button, when inspected, then it contains an inline `<svg>` GitHub mark, and the square size is equal in width and height.
  - AC-3.3: Given the footer link, when inspected, then its `href` equals `REPO_URL`, its text is "GitHub", and `rel` contains `noopener`.

### FR-4: Launcher window mockup (MUST)
- Description: A faithful decorative illustration of the MClauncher window: dark blue-green blocky landscape background, custom title bar (~32px) with "MClauncher" on the left and minimize / maximize / close glyphs on the right, centered compact graphite panel (approx `#2b3036`) containing top to bottom: account dropdown ("Steve"), version dropdown ("1.21.4"), two checkboxes ("Отложенный запуск", "Обновить клиент"), wide flat "Запустить" button, and a row of four equal icon buttons (info, folder, refresh, settings). The mockup is non-interactive (no focusable elements inside) and exposed to assistive tech as one image with a Russian description.
- Acceptance criteria:
  - AC-4.1: Given the mockup, when the DOM is inspected, then it has `role="img"` and a non-empty `aria-label`, and contains no `<button>`, `<a>`, `<input>` or `tabindex` elements.
  - AC-4.2: Given the mockup, when its text is read, then it contains "MClauncher", "Steve", "1.21.4", "Отложенный запуск", "Обновить клиент", "Запустить".
  - AC-4.3: Given the mockup, when the layout is checked, then the panel is stacked in the order: account, version, checkboxes, launch button, four icon buttons in one row of equal width.

### FR-5: Visual design and responsiveness (MUST)
- Description: Soft, minimalist visual system: cool grey base, muted sky-blue accent, no pure black (`#000`) or pure white page background, no gradient neon, no identical rounded cards with soft shadows. Typography: Unbounded for wordmark/headline, Onest for body/UI (both with Cyrillic; fallback to system sans). Layout: centered max-width container (~1120px), left-aligned hero text with the mockup on the right on desktop (≥900px), stacked single column on mobile (≤600px). One gentle hero entrance and a very slow decorative blocky-cloud drift; both disabled when `prefers-reduced-motion: reduce`. Visible keyboard focus ring on all links.
- Acceptance criteria:
  - AC-5.1: Given viewports 1280x800 and 390x844, when the page is rendered, then there is no horizontal scroll and no overlapping/clipped text.
  - AC-5.2: Given a keyboard user, when tabbing, then focus moves through the primary button, the GitHub icon button and the footer link, in that order, with a visible focus indicator.
  - AC-5.3: Given `prefers-reduced-motion: reduce`, when the page loads, then entrance/drift animations are disabled and all content is immediately visible.
  - AC-5.4: Given JavaScript is disabled, when the page loads, then all content, links and the mockup are visible (page markup is static in `index.html`).
  - AC-5.5: Given the color tokens, when contrast is checked, then body text, button text and link text meet WCAG AA (≥4.5:1 for normal text).

### FR-6: Build, hosting and deployment (MUST)
- Description: `npm run build` produces a static `dist/` with relative asset paths so it works both at a domain root (Vercel) and under a sub-path (GitHub Pages). A GitHub Actions workflow `.github/workflows/pages.yml` builds and deploys to GitHub Pages on push to `main`. The public repository is `w4attack/mclauncher-site`. The same repo can be imported into Vercel with zero code changes (framework preset: Vite, output `dist`).
- Acceptance criteria:
  - AC-6.1: Given a clean checkout, when `npm ci` and `npm run build` run, then the build succeeds and `dist/index.html` exists with relative asset URLs (`./...`).
  - AC-6.2: Given a push to `main`, when the Actions workflow finishes, then the site is published on GitHub Pages and returns HTTP 200.
  - AC-6.3: Given the workflow file, when inspected, then it uses least-privilege permissions (`contents: read`, `pages: write`, `id-token: write`) and only official actions.

### FR-7: Automated tests (MUST)
- Description: Vitest (node + jsdom) tests cover the page markup and config: structure, Russian content, exactly two buttons, link URLs/attributes, mockup accessibility, no placeholder leftovers. `npm run typecheck` (tsc) passes.
- Acceptance criteria:
  - AC-7.1: Given the test suite, when `npm test` runs, then all tests pass without skips; deleting a button's `href` or renaming "Скачать для Windows" makes a test fail.
  - AC-7.2: Given the repo, when `npm run typecheck` runs, then it exits 0.

## 5. Data and rules
- No user data is collected, stored or transmitted. No cookies, no localStorage, no analytics.
- Site constants in `src/config.ts`: `DOWNLOAD_URL` (direct `.exe` link), `RELEASES_URL` (GitHub releases page), `REPO_URL` (launcher repository).
- Content language: Russian only. File names, code, comments, commits, technical docs: English.
- HTML is static in `index.html`; `src/main.ts` only adds tiny progressive enhancement (not required for content). CSS lives in `src/styles.css` (design tokens as CSS custom properties).
- No secrets or environment variables.

## 6. Tech stack and architecture
- Language / framework: Vite + TypeScript + plain modern CSS, no UI framework (why: one static page; React/Next add weight and nothing useful here).
- Tests: Vitest + jsdom (parse `index.html`, assert DOM and config).
- Fonts: Unbounded + Onest via Google Fonts CSS link (with system sans fallback).
- Hosting: GitHub Pages (Actions) + Vercel compatible (same static `dist/`, relative base). Owner asked for "both options"; both are hosting targets for the same static build, not two separate codebases (see `decisions.md` D-001).
- Structure:
  - `index.html` — the whole page markup + SEO meta.
  - `src/styles.css` — tokens, layout, components, mockup, responsive, reduced motion.
  - `src/config.ts` — external URLs and product facts.
  - `src/main.ts` — tiny enhancement only.
  - `src/page.test.ts` — content/link/accessibility tests.
  - `public/` — favicon / static assets.
  - `skills/` — project how-to notes for agents (UI design, deploy).
- External services: Google Fonts (styles only), GitHub (release links).
- Secrets needed: none.

## 7. UI / UX
- Screens: single page.
- Devices: responsive, desktop-first composition, mobile-ready from 360px.
- Design tokens (revised in `decisions.md` D-002):
  - Colour: `--mist` `#E9EDF1` (page), `--cloud` `#F4F7F9` (raised light), `--ink` `#222931`, `--ink-soft` `#5A6672`, `--line` `#CFD9E1`, `--sky` `#82B1D2` (accent), `--sky-deep` `#4E7F9F` (link/hover), `--graphite` `#2B3036`, `--night` `#152528`.
  - Type: Unbounded 500/600 — wordmark, H1, advantage titles; Onest 400/500 — lead, body, buttons, footer. Type scale from 16px base; H1 clamp(2.1rem, 4.8vw, 3.9rem), line-height ~1.12; body line length < 70ch.
  - Layout: max-width 1120px, padding-inline clamp(20px, 5vw, 56px); hero grid `1.05fr 1fr`, gap clamp(32px, 5vw, 72px), align-items center; hairline separators between hero/advantages/footer; left-aligned text everywhere.
  - Hero background: soft sky-blue radial wash on cool grey + a few pale blocky cloud shapes drifting very slowly behind the launcher mockup; faint blocky horizon strip at the bottom of the hero. No literal Minecraft textures or logos.
  - Buttons: primary — soft sky-blue fill, dark ink text, rounded 6px (soft-block geometry), generous padding, min-height 56px; hover slightly deeper; icon button — 56x56 square (same row), restrained outline/frost surface, GitHub mark, hover sky tint; visible `:focus-visible` ring 2px ink + 2px offset. Footer link is a quiet underlined-on-hover text link.
- Principles: calm overcast-sky mood; sky blue only marks action/light; blocky-rounded geometry hints at Minecraft without copying it; quiet discipline around one hero anchor (window mockup).
- Accessibility: semantic landmarks (`header`, `main`, `footer`), `lang="ru"`, alt/aria for the mockup, focus-visible, reduced-motion, AA contrast, touch targets ≥44px.
- Languages: Russian.

## 8. Non-functional requirements
- Performance: static page, no framework JS; total JS < 5 KB gzip; no layout shift from webfonts (`font-display: swap` acceptable); build is tiny.
- Security and privacy: no secrets, no third-party scripts/analytics; external links use `rel="noopener noreferrer"`; no forms.
- Reliability: works without JS; graceful font fallback; works on GitHub Pages sub-path and Vercel root.
- Compatibility: latest 2 versions of Chromium, Firefox, Safari (desktop + mobile); Windows/macOS/Linux browsers.

## 9. Errors and edge cases
- No launcher release / `.exe` yet → download button URL is a placeholder and may lead to GitHub 404 until the first release with the expected asset name is published; documented in README and fixed by publishing the release or editing `src/config.ts`.
- JavaScript disabled → fully readable page with working links (static markup).
- Google Fonts unavailable → system sans-serif fallback, layout intact.
- Narrow screen (360px) / 200% zoom → single column, no horizontal scroll, no clipped mockup text (mockup scales via container width/transform rules).
- Very long copy (later edits) → wraps inside columns, line-length capped, no fixed-height boxes clipping text.
- Broken link target → opens GitHub's normal 404 page; nothing on this site crashes.
- `prefers-reduced-motion` → no entrance/drift animation.

## 10. Out of scope / future ideas
- Replacing the mockup with a real launcher screenshot.
- English version, docs/FAQ pages, changelog.
- Analytics or download counters.
- Hosting binaries, auto-update feed.
- Dark theme.

## 11. Open questions
- Q-1: Exact release asset filename for the direct `.exe` download (default placeholder `MClauncher.exe`; owner: agent; blocking: no).
- Q-2: Real launcher screenshot to replace the mockup later (owner: Owner; blocking: no).
- Q-3: "Both options" for tech/hosting interpreted as GitHub Pages + Vercel for the same static Vite build (owner: agent; blocking: no; flagged to Owner in the docs summary).

## 12. Definition of Done (whole project)
- [x] All MUST requirements implemented and acceptance criteria covered by passing tests
- [x] Full test suite green (`npm test`) and typecheck green (`npm run typecheck`); no skipped tests
- [x] Visual check passed (desktop 1280x800 + mobile 390x844): screenshots reviewed, no console errors, no horizontal scroll
- [x] Independent review done (fresh agent/chat); findings fixed
- [x] README lets a stranger install, build and deploy it
- [x] Repo public `w4attack/mclauncher-site`; GitHub Pages live and returns HTTP 200
- [x] No secrets in repository; `.env.example` present
- [x] Final tag `v1.0.0`

## 13. Glossary
- Mockup: drawn HTML/CSS illustration of the launcher window (not a real screenshot).
- Hero: first screen block with headline, lead, buttons and mockup.
- CTA: call to action — here the big "Скачать для Windows" button.
- GitHub Pages: free static hosting from a GitHub repository.
- Vercel: hosting that can serve the same static Vite build.
- prefers-reduced-motion: browser setting to reduce animations.
