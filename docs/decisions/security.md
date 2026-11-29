# Security

Review done on 2026-11-28: no secrets in any commit, `npm audit` clean, no raw HTML injection.

## Rules

- **No secrets in the repository or the browser.** The site is static: anything shipped to the browser is public. API keys, database URLs (Neon, for example) and tokens need a backend or serverless function that keeps them server-side. `.env*` is git-ignored; never commit one.
- **Personal data stays out.** No user exports (Poke Genie CSVs), emails or account data in the repo, fixtures or docs. Commits use GitHub's noreply address.
- **Content-Security-Policy** (meta tag, production builds only, `vite.config.ts`): only the site itself (including `worker-src 'self'` for the Top Counters Web Worker), Umami (`cloud.umami.is` script, `gateway.umami.is` events) and Pokémon Showdown images. A new external host must be added there, or it will be blocked. Dev and AI Studio don't get the CSP because their hot reload uses inline scripts.
- **GitHub Actions** are pinned to commit SHAs (tag in a comment); Dependabot updates them. `ci.yml` runs with a read-only token.
- **Untrusted input** (the URL hash, localStorage, imported files) goes through `src/state/` sanitizers before use. Render text through React; no `innerHTML`.

## Settings only Hiago can change

"Allow GitHub Actions to create and approve pull requests" must be on (organisation, then repository) for the weekly data refresh to open its PR.
