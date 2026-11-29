# Roadmap

Snapshot of 2026-11-28. The full plan is the "Roadmap técnico do Raid Lab" document Hiago has.

## Done

- Phase 0 (base & v1.0 polish): math in `packages/engine/`, AGENTS.md, coverage floor, oxlint, Dependabot, Top Counters Web Worker, `Charge Move 2` support for Poke Genie imports, Playwright smoke test in CI, tagged `v1.0.0`.
- Phase 1 (ecosystem monorepo): `hiagoyanes/raid-lab` `pnpm` workspaces (`@raid-lab/{data,engine,i18n,ui}`), Astro + React 19 Islands (`apps/web`), Home Hub + `/pt/raids` & `/en/raids`, official pt-BR move names from PokeMiners APK (`moves-pt.json`), legacy `#s=` link preservation, Cloudflare Pages `_headers` and bilingual sitemap.
- Phase 2 (Database & Core Tools): 1,754 static Zero-JS Pokédex species pages (`/dex/[id]`) with 100% CP tables, weaknesses, movepools and 1-click raid links; searchable `/dex`, `/moves`, `/types`; `@raid-lab/engine` modules for PvP Stat Product ranking (`pvpRank.ts`), Power-Up Stardust/Candy/XL calculator (`powerUp.ts`), official PT/EN Search Strings (`searchStrings.ts`), and client-side Canvas IV Vision bar reader (`/tools`).
- Security hardening: real HTTP CSP headers (`_headers`, `worker-src 'self'`, `frame-ancestors 'none'`), pinned Actions, read-only CI, `ai-jail` external project policy.

## Next

- Phase 3 (events & Max Lab): live events and current raids via ScrapedDuck + fallbacks, dedicated `/max` tool for Dynamax/Gigantamax battles.
- Phase 4 (Blog MDX & Newsletter): engine-backed MDX meta guides, weekly digest via PR, `/engineering` portfolio showcase.
- Phase 5 (Optional Accounts, Cloud Sync & Forum): Supabase Auth (Google/Discord) + Drizzle + RLS.

## Open questions for Hiago

- Are Max Battles in scope?
- Which source to use for current raids and community-measured boss HP?
