# Roadmap

Snapshot of 2026-11-28. The full plan is the "Roadmap técnico do Raid Lab" document Hiago has.

## Done

- Phase 0 (base & v1.0 polish): math in `packages/engine/`, AGENTS.md, coverage floor, oxlint, Dependabot, Top Counters Web Worker, `Charge Move 2` support for Poke Genie imports, Playwright smoke test in CI, tagged `v1.0.0`.
- Phase 1 (ecosystem monorepo): `Raid-Lab-GO/raid-lab` `pnpm` workspaces (`@raid-lab/{data,engine,i18n,ui}`), Astro + React 19 Islands (`apps/web`), Home Hub + `/pt/raids` & `/en/raids`, official pt-BR move names from PokeMiners APK (`moves-pt.json`), legacy `#s=` link preservation, Cloudflare Pages `_headers` and bilingual sitemap.
- Security hardening: real HTTP CSP headers (`_headers`, `worker-src 'self'`, `frame-ancestors 'none'`), pinned Actions, read-only CI, `ai-jail` external project policy.

## Next

- Phase 2 (model precision, Database & IV Vision): energy cap 100, tier 7 HP and shields, Shadow/Elite tiers, damage windows; programmatic `/dex`, `/moves`, `/types`, IV/PvP Rank, Search Strings, client-side IV Vision.
- Phase 3 (events & Max Lab): live events and current raids via ScrapedDuck + fallbacks, dedicated `/max` tool for Dynamax/Gigantamax battles.

## Open questions for Hiago

- Are Max Battles in scope?
- Which source to use for current raids and community-measured boss HP?
