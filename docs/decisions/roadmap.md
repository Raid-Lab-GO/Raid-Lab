# Roadmap

Snapshot of 2026-11-28. The full plan is the "Roadmap técnico do Raid Lab" document Hiago has.

## Done

- Phase 0 (base & v1.0 polish): math in `src/engine/`, AGENTS.md, coverage floor, oxlint, Dependabot, gated deploy, Top Counters Web Worker, `Charge Move 2` support for Poke Genie imports, Playwright smoke test in CI.
- Phase 1 (data & hosting basics): weekly data-refresh PR, data date in the footer, self-hosted fonts and icons, SEO basics, game data snapshots with fallbacks.
- Phase 3 started: Poke Genie collection import (including second charged move), team list/gallery view.
- Security hardening: CSP (`worker-src 'self'`), pinned Actions, read-only CI, `ai-jail` external project policy.

## Next

- Phase 1 (ecosystem monorepo): migrate to `pnpm` workspaces + Astro Islands on Cloudflare Pages (`raid-lab.pages.dev`), official pt-BR move/species localization from APK texts, preserve `#s=` shared links.
- Phase 2 (model precision & Database): energy cap 100, tier 7 HP and shields, Shadow/Elite tiers, damage windows; programmatic `/dex`, `/moves`, `/types`, IV/PvP Rank, Search Strings, client-side IV Vision.
- Phase 3 (events & Max Lab): live events and current raids via ScrapedDuck + fallbacks, dedicated `/max` tool for Dynamax/Gigantamax battles.

## Open questions for Hiago

- Are Max Battles in scope?
- Which source to use for current raids and community-measured boss HP?
