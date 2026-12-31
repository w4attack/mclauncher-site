# admin-panel

When to load: any admin / content / Vercel / credentials task.

## Mental model
- Content lives in one JSON shape (`SiteContent`, `shared/content.ts`): title, lead, note, downloadLabel, downloadUrl, releasesUrl, repoUrl, 3 advantages.
- `index.html` is a template with `%TOKEN%` placeholders; `renderHtml(html, content, { liveApi })` escapes and injects them. Never hardcode content back into HTML.
- Defaults: `DEFAULT_CONTENT` in `shared/content.ts`. Local override: `content/site.json` (read at dev/build by `vite.config.ts`, written by local admin). Online override: Vercel Blob `site-content.json` (via `/api/content`).
- Auth: scrypt hash in `ADMIN_PASSWORD_HASH`, login in `ADMIN_USER=admin`, HMAC secret in `ADMIN_SESSION_SECRET`. Session cookie `mcl_admin` (HttpOnly, SameSite=Strict, 8h, Secure on HTTPS). Plaintext password is never stored or committed.
- API core `handleApi` in `shared/api.ts` is pure; adapters: `shared/vercel.ts` + `api/*.ts` (online), `server/local-server.ts` (local).

## Local admin
- `npm run admin` → http://127.0.0.1:8791/admin/ (change with `ADMIN_PORT` in `.env`; 8787 collided with another app on the Owner's PC).
- Save → writes `content/site.json`, runs `npm run build`, returns `rebuilt: true`; site served at `/` from `dist/`.
- Missing `.env` → login returns 503 «Админка не настроена…».

## Vercel
- Project `mclauncher-site`; functions in `api/`; static output `dist`; env vars `ADMIN_USER`, `ADMIN_PASSWORD_HASH`, `ADMIN_SESSION_SECRET`, `BLOB_READ_WRITE_TOKEN` (Production).
- Blob store: create/connect with Vercel CLI (`vercel storage create ... --type blob`, `vercel storage connect ...`); store must be **public** access because `shared/store-blob.ts` uses `put/get` with `access: 'public'`.
- Live content: page built on Vercel gets `data-live-api="true"`; `src/main.ts` fetches `/api/content` and applies it via `src/applyDom.ts`. On GitHub Pages the flag is `false` and baked content is used.
- Deploy: `npx vercel@latest --prod --yes --token <token>`; never commit or echo the token.

## Rotate the password
1. Generate a new 16-char complex password + `scrypt$<saltHex>$<hashHex>` hash with Node `crypto.scryptSync` (salt 16 bytes, key 32 bytes).
2. Update `ADMIN_PASSWORD_HASH` in `.env` and in Vercel env (Production), redeploy or wait for env to apply.
3. Give the new password to the Owner in chat only.

## Tests to run after changes
`npm test` (content, auth, API, local server, page, admin UI) · `npm run typecheck` · `npm run build`.
For UI changes also check `/admin/` at 1280x800 and 390x844 in the browser preview.
