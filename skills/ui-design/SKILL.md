# ui-design

When to load: before any styling, layout, markup or visual change to the site.

## Design rules (do not drift)
- Mood: calm overcast sky. Cool grey base, muted sky-blue only for action/light. No pure black, no pure white page, no neon gradients, no identical rounded cards with soft shadows, no all-caps eyebrow labels, no "·"-joined meta strings, no "→" appended to links.
- Tokens live in `src/styles.css` `:root`:
  - `--mist #E9EDF1` page, `--cloud #F4F7F9` raised light, `--ink #222931` text, `--ink-soft #5A6672` secondary, `--line #CFD9E1` hairlines, `--sky #82B1D2` accent, `--sky-hover #6FA2C7`, `--sky-ink #15232B` text on sky, `--sky-deep #3E6C8A` link/hover (contrast-checked, see D-007).
- Type: Unbounded (wordmark, H1, advantage titles) + Onest (body, UI). Both Cyrillic; fallback `system-ui, sans-serif`. Line length < 70ch for body.
- Layout: container max-width 1120px; padding-inline clamp(20px, 5vw, 56px); hero grid `1.05fr 1fr`, gap clamp(32px, 5vw, 72px), align-items center; single column under 900px; left-aligned text. H1 clamp(2.1rem, 4.8vw, 3.9rem).
- Buttons: exactly two on the page — primary download (soft sky fill, dark ink text, min-height 56px, padding 0 26px, radius 6px) and square GitHub icon (56x56, outline/frost, GitHub mark). Footer is one quiet underlined text link (always underlined, colour `--sky-deep`).
- Content and links: `index.html` is a template with `%TITLE%`, `%LEAD%`, `%NOTE%`, `%DOWNLOAD_LABEL%`, `%DOWNLOAD_URL%`, `%RELEASES_URL%`, `%REPO_URL%`, `%ADV1..3_TITLE/TEXT%`, `%LIVE_API%` tokens. Defaults live in `shared/content.ts`; local edits in `content/site.json`; online edits via `/admin/` (Vercel Blob). Never hardcode texts/URLs back into HTML. Admin UI styles live in `public/admin/admin.css` with the same palette.
- One visual anchor: the launcher window mockup. Everything around it stays quiet. Spend boldness only there.
- Motion: one gentle hero entrance + slow blocky cloud drift; both gated by `.js` on `<html>` and turned off under `prefers-reduced-motion: reduce`.
- Accessibility: `:focus-visible` ring 2px ink, offset 2px; mockup `role="img"` + `aria-label`, no focusable nodes inside; AA contrast for text (check `npm test`).

## Checklist before finishing a UI task
1. `npm test` and `npm run typecheck` green.
2. Browser check via dev server (`npm run dev`) at 1280x800 and 390x844 (and 360px width): screenshots, no console errors, no horizontal overflow (`document.documentElement.scrollWidth === clientWidth`).
3. Keyboard: Tab order = primary button → GitHub icon → footer link, focus visible.
4. `prefers-reduced-motion`: content visible immediately.
5. Update `progress.md` and tick `plan.md`.
