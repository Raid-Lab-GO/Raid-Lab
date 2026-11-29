# Security

Review done on 2026-11-28 (updated 2026-11-29): no secrets in any commit, `pnpm audit` / Dependabot monitored, no unescaped raw HTML injection.

## Rules

- **No secrets in the repository or the browser.** The site is static: anything shipped to the browser is public. API keys, database URLs (Neon, for example) and tokens need a backend or serverless function that keeps them server-side. `.env*` is git-ignored; never commit one.
- **Personal data stays out.** No user exports (Poke Genie CSVs), emails or account data in the repo, fixtures or docs. Commits use GitHub's noreply address.
- **Content-Security-Policy** (real HTTP headers via `apps/web/public/_headers` on Cloudflare Pages, enforced on every build by `cspBuildGate()` in `apps/web/astro.config.mjs` and injected into Playwright E2E responses): only the site itself (including `worker-src 'self'` for Web Workers, `font-src 'self'` with `vite.build.assetsInlineLimit: 0`, and `frame-ancestors 'none'`), Umami (`cloud.umami.is` script, `gateway.umami.is` events), Pokémon Showdown images, and the exact SHA-256 digests of Astro's 3 generated inline island bootstrap scripts. Theme/redirect logic lives in external scripts (`/theme-init.js`, `/root-redirect.js`) so `script-src` never uses `'unsafe-inline'` or `'unsafe-eval'`.
- **GitHub Actions** are pinned to commit SHAs (tag in a comment); Dependabot updates them. `ci.yml` runs with a read-only token.
- **Untrusted input** (the `#s=` URL hash, `localStorage`, imported CSV/image files) goes through `apps/web/src/state/` and `ivBarReader.ts` runtime sanitizers before use. Render text through React/Astro; raw `innerHTML`, `dangerouslySetInnerHTML`, and unescaped `set:html` are blocked mechanically by `scripts/check-architecture.mjs`.

## Settings only Hiago can change

"Allow GitHub Actions to create and approve pull requests" must be on (organisation, then repository) for the weekly data refresh to open its PR.
