# Security

Review done on 2026-11-28: no secrets in any commit, `npm audit` clean, no raw HTML injection.

## Rules

- **No secrets in the repository or the browser.** The site is static: anything shipped to the browser is public. API keys, database URLs (Neon, for example) and tokens need a backend or serverless function that keeps them server-side. `.env*` is git-ignored; never commit one.
- **Personal data stays out.** No user exports (Poke Genie CSVs), emails or account data in the repo, fixtures or docs. Commits use GitHub's noreply address.
- **Content-Security-Policy** (real HTTP headers via `apps/web/public/_headers` on Cloudflare Pages): only the site itself (including `worker-src 'self'` for Web Workers and `frame-ancestors 'none'`), Umami (`cloud.umami.is` script, `gateway.umami.is` events) and Pokémon Showdown images. Inline theme/redirect logic lives in external scripts (`/theme-init.js`, `/root-redirect.js`) so `script-src` needs no `'unsafe-inline'`.
- **GitHub Actions** are pinned to commit SHAs (tag in a comment); Dependabot updates them. `ci.yml` runs with a read-only token.
- **Untrusted input** (the URL hash, localStorage, imported files) goes through `src/state/` sanitizers before use. Render text through React; no `innerHTML`.

## Settings only Hiago can change

"Allow GitHub Actions to create and approve pull requests" must be on (organisation, then repository) for the weekly data refresh to open its PR.
