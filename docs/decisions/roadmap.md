# Roadmap

Snapshot updated on 2026-11-29 (aligned with `docs/PROJECT.md` and `docs/DECISIONS.md`).

## Delivered

- **Phase 0 (Base & `v1.0.0` Polish):** Pure battle math in `engine/`, coverage floor (`>= 95%` lines), `oxlint`, Dependabot, Top Counters Web Worker, `Charge Move 2` support for Poke Genie CSV imports, Playwright smoke test in CI, tagged `v1.0.0`.
- **Phase 1 (Ecosystem Monorepo):** `hiagoyanes/raid-lab` `pnpm` workspaces (`@raid-lab/{data,engine,i18n,ui}`), Astro 6 + React 19 Islands (`apps/web`), Home Hub + `/pt/raids` & `/en/raids`, official `pt-BR` move names from PokeMiners APK (`moves-pt.json`), legacy `/#s=` link preservation, Cloudflare Pages `_headers`, and bilingual sitemap.
- **Phase 2 (Database & Core Tools):** 1,754 static Zero-JS Pokédex species pages per language (`/dex/[id]`, 3,508 total) with 100% IV CP tables, weaknesses, movepools, and 1-click raid links; searchable `/dex`, `/moves`, `/types`; `@raid-lab/engine` modules for PvP Stat Product ranking (`pvpRank.ts`), Power-Up Stardust/Candy/XL calculator (`powerUp.ts`), official `pt-BR`/`en` Search Strings (`searchStrings.ts`), and client-side Canvas `IV Vision` bar reader (`/tools`).
- **Governance & Hardening (Master Guide v2.1.1):** Unified authority contract (`AGENTS.md`), `PROJECT.md`, `DECISIONS.md`, `PROGRESS.md`, `CHANGELOG.md`, mechanical fitness functions (`scripts/check-architecture.mjs`), mathematical/oracle invariants (`invariants.test.ts`), Write-Audit-Publish ETL checks (`build-data.mjs --dry-run`), JSON-LD structured data, WCAG 2.2 AA & `320px` reflow verification.

## Upcoming Phases

- **Phase 3 (Live Events & Max Lab):** Current raid bosses & events ingestion (`ScrapedDuck` + curated fallbacks with committed snapshots) and dedicated `/max` Dynamax/Gigantamax simulator (`ADR-006`: Crimson/Magenta accent on Frosted Glass for 3-Pokémon Max squads).
- **Phase 4 (MDX Guides, Newsletter & Engineering Showcase):** Engine-backed bilingual MDX raid/meta guides, PR-reviewed digest workflow (`Overlay A` offline assisted), and `/engineering` architecture case study.
- **Phase 5 (Optional Accounts, Cloud Sync & Community Forum — escalates to `P2`):** Opt-in OAuth (Google/Discord), versioned cloud team sync, and moderated forum with server-side row-level authorization (`D6.02`) and full LGPD inventory (`D6.08`).

## Open Product Questions for Phase 3 Kickoff

- Confirm primary + fallback community source for Dynamax/Gigantamax boss HP/CPM multipliers before designing `@raid-lab/engine` Max Battle formulas.
