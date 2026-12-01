# Roadmap

Snapshot updated on 2026-11-30 (aligned with `docs/PROJECT.md` and `docs/DECISIONS.md`).

## Delivered

- **Phase 0 (Base & `v1.0.0` Polish):** Pure battle math in `engine/`, coverage floor (`>= 95%` lines), `oxlint`, Dependabot, Top Counters Web Worker, `Charge Move 2` support for Poke Genie CSV imports, Playwright smoke test in CI, tagged `v1.0.0`.
- **Phase 1 (Ecosystem Monorepo):** `hiagoyanes/raid-lab` `pnpm` workspaces (`@raid-lab/{data,engine,i18n,ui}`), Astro 6 + React 19 Islands (`apps/web`), Home Hub + `/pt/raids` & `/en/raids`, official `pt-BR` move names from PokeMiners APK (`moves-pt.json`), legacy `/#s=` link preservation, Cloudflare Pages `_headers`, and bilingual sitemap.
- **Phase 2 (Database & Core Tools):** 1,754 static Zero-JS Pokédex species pages per language (`/dex/[id]`, 3,508 total) with 100% IV CP tables, weaknesses, movepools, and 1-click raid links; searchable `/dex`, `/moves`, `/types`; `@raid-lab/engine` modules for PvP Stat Product ranking (`pvpRank.ts`), Power-Up Stardust/Candy/XL calculator (`powerUp.ts`), official `pt-BR`/`en` Search Strings (`searchStrings.ts`), and client-side Canvas `IV Vision` bar reader (`/tools`).
- **Phase 3 (Live Events & Max Lab):** Bilingual `/events` renders a validated ScrapedDuck snapshot, a curated official fallback, and a raid rotation that expires after 48 hours. Bilingual `/max` compares phase damage and estimates a deterministic solo battle with three Pokémon, switching, Max Guard, and Max Spirit. The [Phase 3 CI run](https://github.com/hiagoyanes/raid-lab/actions/runs/46311624431) and the scheduled event snapshot refresh ([PR #7](https://github.com/hiagoyanes/raid-lab/pull/7)) passed Playwright and were merged.
- **Phase 4 (Guides, Newsletter & Engineering Showcase):** Bilingual `/engineering` explains the architecture and verification path. Bilingual `/guides` renders MDX prose and engine examples at build time. A weekly workflow generates an event digest as a draft PR for editorial review. The [Phase 4 CI run](https://github.com/hiagoyanes/raid-lab/actions/runs/46311929127) and the first weekly digest draft ([PR #8](https://github.com/hiagoyanes/raid-lab/pull/8)) passed Playwright and were merged.
- **Governance & Hardening (Master Guide v2.1.1):** Unified authority contract (`AGENTS.md`), `PROJECT.md`, `DECISIONS.md`, `PROGRESS.md`, `CHANGELOG.md`, mechanical fitness functions (`scripts/check-architecture.mjs`), mathematical/oracle invariants (`invariants.test.ts`), Write-Audit-Publish ETL checks (`build-data.mjs --dry-run`), JSON-LD structured data, WCAG 2.2 AA & `320px` reflow verification.

## Ongoing Maintenance

- **Phase 3 maintenance:** Recheck historical Max Battle boss presets when encounters recur. The solo scenario uses explicit assumptions and does not model group battles.
- **Phase 4 maintenance:** Review the weekly digest draft PR generated every Monday after refreshing the event snapshot.

## Upcoming Phases

- **Phase 5 (Optional Accounts, Cloud Sync & Community Forum — escalates to `P2`):** Opt-in OAuth (Google/Discord), versioned cloud team sync, and moderated forum with server-side row-level authorization (`D6.02`) and full LGPD inventory (`D6.08`).

## Phase 3 Sources

- [ScrapedDuck](https://github.com/bigfoott/ScrapedDuck) republishes [Leek Duck](https://leekduck.com/) event and raid data. Refresh at build-maintenance time only. Keep the last valid snapshot when a feed is unavailable; link to the original rotation when it is stale.
- [Max Battle Tests](https://github.com/MocTalox/Max-Battle-Tests#max-battles-boss-stats-values) provides measured boss HP and effective defense CPM. [The community configuration history](https://docs.google.com/spreadsheets/d/1gz_e_8JUyOmt3M6wZvTvw5__lhGNdYhnAR3wtdbpTyg/edit) tracks encounter versions. The [official Max Battles guide](https://scopelyexplore.helpshift.com/hc/en/5-pokemon-go/faq/1214-max-battles-and-catching-max-pokemon/) documents the three-turn phase. The selected bosses are historical presets.
