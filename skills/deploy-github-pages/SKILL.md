# deploy-github-pages

When to load: M2 deploy task (T-031) and any hosting change.

## Steps
1. Confirm `npm run build` succeeds and `dist/index.html` has the real URLs injected (no `%..._URL%` tokens) and relative `./assets/...` paths (`vite.config.ts` has `base: './'`).
2. Create the public repo (gh CLI is authenticated as `w4attack`):
   `gh repo create w4attack/mclauncher-site --public --source . --remote origin`
   then push (see note below).
3. Ensure `.github/workflows/pages.yml` exists, runs `npm ci`, `npm test`, `npm run build`, uploads `dist` with `actions/upload-pages-artifact@v3` and deploys with `actions/deploy-pages@v4`. Permissions: `contents: read`, `pages: write`, `id-token: write`.
4. Enable Pages from Actions:
   `gh api -X POST repos/w4attack/mclauncher-site/pages -f build_type=workflow`
   (if it already exists, `gh api -X PUT repos/w4attack/mclauncher-site/pages -f build_type=workflow`).
5. Push `main`; watch the run: `gh run list --repo w4attack/mclauncher-site` and `gh run watch <id> --repo w4attack/mclauncher-site --exit-status`.
6. Verify: `Invoke-WebRequest https://w4attack.github.io/mclauncher-site/ -UseBasicParsing` → StatusCode 200; `gh api repos/w4attack/mclauncher-site/pages --jq .html_url,.status`; open the URL in the browser preview and check assets/fonts/links.
7. Vercel: no code needed — importing the repo with preset Vite and output `dist` is enough. Deploying to Vercel requires the Owner to connect the repo in the Vercel dashboard (no Vercel CLI/token in this environment).

## Environment notes (Windows 10/11, PowerShell 5.1)
- Direct `Invoke-WebRequest` to `github.com` may fail in this environment; use `gh` CLI/API for GitHub checks. `github.io` works.
- Plain `git push` can hang on credentials; use:
  `$env:GIT_TERMINAL_PROMPT='0'; git -c credential.helper="!gh auth git-credential" push -u origin main`
- Do not put tokens in the remote URL. Do not run `gh auth setup-git` globally unless the Owner asks.

## Done
- Repo public, Pages URL returns HTTP 200, workflow run green, README has the live URL.
