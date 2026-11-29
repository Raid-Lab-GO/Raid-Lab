# Product scope

## Non-commercial study and portfolio project (2026-11-28)

**Decision:** Raid Lab is free, with no ads, accounts, paid features or tracking cookies. It is presented as Hiago Yanes's study and portfolio project, and as an unofficial fan project not affiliated with Niantic, Nintendo or The Pokémon Company. Code is MIT; game names, data and art are not.

**Why:** Hiago wants to practise building a real, tested product end to end, and to show it. Pokémon IP rules out anything commercial.

**How to apply:** don't add monetisation, sign-ups or third-party trackers. Keep the README and the in-app disclaimer honest about estimates.

## Static-first monorepo on Cloudflare Pages (2026-11-28)

**Decision:** Raid Lab evolved from a single Vite SPA (`v1.0.0` in `raid-lab-go.github.io`) into a `pnpm` monorepo (`hiagoyanes/raid-lab`) using Astro 6 + React 19 Islands deployed on Cloudflare Pages (`raid-lab.pages.dev`). Static content pages (Home Hub, 3,508 Pokédex species pages, privacy, future events/guides) ship zero unnecessary JS; interactive tools (`/pt/raids`, `/en/raids`, `/dex`, `/moves`, `/types`, `/tools`) hydrate as React Islands.

**Why:** programmatic SEO for thousands of Pokédex/event/guide pages, real HTTP security headers (`_headers`), unlimited free static bandwidth on Cloudflare Pages, and shared `@raid-lab/{data,engine,i18n,ui}` packages.

**How to apply:** keep content pages zero-JS; keep legacy `#s=` simulation links working via `root-redirect.js`.

## Google AI Studio compatibility retired (2026-11-28)

**Decision:** retired `metadata.json`, `DISABLE_HMR`, and the `copy-unbundled-src-assets` Vite hook after tagging `v1.0.0`.

**Why:** a multi-package `pnpm` + Astro monorepo does not run inside Google AI Studio's single-SPA Build sandbox, and development now runs through local sandboxed agents (`ai-jail` + `ai-memory`) via pull requests.

## Repository and deploy

- Primary monorepo: `hiagoyanes/raid-lab` (Cloudflare Pages at `https://raid-lab.pages.dev/`).
- Legacy GitHub Pages repo (`Raid-Lab-GO/raid-lab-go.github.io`) retains tag `v1.0.0` and serves as a redirector preserving `#s=` links once Cloudflare Pages is live.
- Work goes through pull requests; never push directly to `main`.
- Visits are counted with Umami Cloud (cookieless, aggregate).
