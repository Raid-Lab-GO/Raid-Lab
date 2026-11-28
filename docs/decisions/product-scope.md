# Product scope

## Non-commercial study and portfolio project (2026-11-28)

**Decision:** Raid Lab is free, with no ads, accounts, paid features or tracking cookies. It is presented as Hiago Yanes's study and portfolio project, and as an unofficial fan project not affiliated with Niantic, Nintendo or The Pokémon Company. Code is MIT; game names, data and art are not.

**Why:** Hiago wants to practise building a real, tested product end to end, and to show it. Pokémon IP rules out anything commercial.

**How to apply:** don't add monetisation, sign-ups or third-party trackers. Keep the README and the in-app disclaimer honest about estimates.

## Static site, no backend

**Decision:** a static React SPA on GitHub Pages. All game data ships as generated JSON; per-user state (settings, team, comparisons) lives in the browser's localStorage and the URL.

**Why:** the data is public and changes about weekly; a static site costs nothing and has nothing to keep running.

**How to apply:** anything that needs a server or a secret (a database such as Neon, an API key) needs a separate backend first; see [security.md](security.md). Imports (like Poke Genie) are parsed in the browser and never uploaded.

## Two languages, pt-BR first

**Decision:** UI in Portuguese (pt-BR) and English, chosen from the browser on the first visit. Every string goes in both `src/i18n/strings.pt.ts` and `strings.en.ts`.

**Why:** Hiago and the first audience are Brazilian; English widens reach.

**How to apply:** pt-BR strings use the game's own terms; see [ui-conventions.md](ui-conventions.md). Hiago writes to agents in Portuguese; answer him in Portuguese. Code, comments, docs and commit messages are in English.

## Google AI Studio origin

**Decision:** keep `metadata.json`, the `DISABLE_HMR` switch and the `copy-unbundled-src-assets` plugin in `vite.config.ts`.

**Why:** the app was generated in AI Studio and still syncs with it through AI Studio's GitHub tab.

**How to apply:** don't remove those files. If AI Studio offers to force push after an import, don't accept it blindly: it rewrites history and may re-add removed dependencies ([docs/maintaining.md](../maintaining.md)).

## Repository and deploy

- The repository moved on 2026-11-28 from `hiagoyanes/Raid-Lab` to the `Raid-Lab-GO` organisation as `raid-lab-go.github.io` (the old URL redirects). The site is served at the domain root: https://raid-lab-go.github.io/.
- Every push to `main` deploys after `npm run check` passes. Work goes through pull requests; never push to `main`.
- Visits are counted with Umami Cloud (cookieless, aggregate); see [docs/maintaining.md](../maintaining.md).
