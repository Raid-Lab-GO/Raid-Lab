# Architectural & Product Decisions (`DECISIONS.md`)

Canonical index of **One-Way Doors** and intentional `[SHOULD]` deviations (`D3.01`), including explicit **re-evaluation triggers**. Detailed topic notes remain in [`docs/decisions/`](decisions/README.md).

---

## ADR-001 — Non-Commercial Fan Portfolio Scope & Zero Telemetry Tracking
- **Date:** 2026-11-28 · **Status:** Accepted · **Details:** [product-scope.md](decisions/product-scope.md)
- **Decision:** Keep Raid Lab 100% free, ad-free, paywall-free, and free of tracking cookies, using only cookieless aggregate pageview counts (Umami Cloud). Code is MIT; Pokémon names/data/sprites remain IP of Niantic / Nintendo / The Pokémon Company.
- **Why:** Portfolio demonstration of high-craft AI-assisted engineering without commercial IP conflict or dark patterns.
- **Review Trigger:** Only if hosting costs exceed `$20/month` at sustained scale or if non-IP generic cloud utilities are spun off separately.

## ADR-002 — Static-First `pnpm` Monorepo with Astro Islands on Cloudflare Pages
- **Date:** 2026-11-28 · **Status:** Accepted · **Details:** [product-scope.md](decisions/product-scope.md)
- **Decision:** Use native `pnpm` workspaces (`@raid-lab/{data,engine,i18n,ui}` + `apps/web` on Astro 6 + React 19 Islands) deployed statically to Cloudflare Pages (`raid-lab.pages.dev`), retiring Google AI Studio single-SPA hooks after `v1.0.0` and skipping Turborepo initially.
- **Why:** Delivers 0-JS HTML for 3,500+ Pokédex/content pages (SEO + instant mobile load), unlimited free static bandwidth, real HTTP security headers (`_headers`), and sub-second type-checking via `oxlint` + `tsc` without extra build daemons.
- **Review Trigger:** Add Turborepo only if full CI build exceeds ~60s; enable Astro Cloudflare SSR adapter only in Phase 5 when authenticated forum/sync routes are introduced.

## ADR-003 — Strict Acyclic Package DAG & Pure Deterministic Engine (`Least Agency`)
- **Date:** 2026-11-29 · **Status:** Accepted · **Details:** [battle-model.md](decisions/battle-model.md), [dps-model.md](dps-model.md)
- **Decision:** Enforce a strict unidirectional dependency graph (`data -> engine -> i18n -> ui -> web`) mechanically via `scripts/check-architecture.mjs`. `@raid-lab/engine` has zero React, DOM, storage, or network access, and zero runtime LLM usage (`Least Agency`). Every constant cites its Game Master key or is disclosed as `"community-measured"`.
- **Why:** Pure functions run identically in Node build scripts, Vitest, React components, and Web Workers with >=95% line coverage and zero hallucination risk.
- **Review Trigger:** Never weaken engine purity; new battle modes (such as Phase 3 `Max Lab`) must be added as pure submodules inside `@raid-lab/engine`.

## ADR-004 — Multi-Source Build-Time ETL with Committed Snapshots & Write-Audit-Publish
- **Date:** 2026-11-29 · **Status:** Accepted · **Details:** [game-data.md](decisions/game-data.md), [data.md](data.md)
- **Decision:** Ingest Game Master (`alexelgt` -> `PokeMiners`), `PvPoke`, and `PokeMiners` `pt-BR` APK texts at build/CI time only, persisting trimmed fallbacks in `packages/data/snapshots/` and validating data contracts (minimum counts, referential integrity, atomic writes) before publishing JSON to `packages/data/src/`.
- **Why:** Community mirrors occasionally go stale or disappear; committed snapshots + Write-Audit-Publish guarantee reproducible offline builds and prevent truncated upstream files from corrupting production.
- **Review Trigger:** Add `ScrapedDuck` + curated `boss-tiers.json` sources in Phase 3 following the exact same fallback + snapshot + contract check pattern.

## ADR-005 — URL Hash (`#s=`) & `localStorage` Compatibility Contract
- **Date:** 2026-11-28 · **Status:** Accepted · **Details:** [poke-genie-import.md](decisions/poke-genie-import.md), [security.md](decisions/security.md)
- **Decision:** Encode shared raid simulations as Base64URL diffs under `#s=` (capped in size and sanitized against prototype pollution and unknown IDs at read time) and preserve legacy `/#s=...` links via `/root-redirect.js`. Keep Poke Genie CSVs and `IV Vision` screenshots 100% local in browser memory/`localStorage`.
- **Why:** `#s=` never sends user state to servers, works offline, and keeps existing shared links alive across the SPA-to-Astro migration.
- **Review Trigger:** When Phase 5 introduces optional cloud sync and forum embeds, version any persisted cloud schema with Drizzle migrations while keeping `#s=` backwards-compatible.

## ADR-006 — Apple Frosted Glass Visual System, Brand Mark & Official `pt-BR` Terms
- **Date:** 2026-11-28 · **Status:** Accepted · **Details:** [visual-identity.md](decisions/visual-identity.md), [ui-conventions.md](decisions/ui-conventions.md)
- **Decision:** Maintain the luminous Apple Frosted Glass palette (`Plus Jakarta Sans` + `JetBrains Mono` with `tabular-nums`), keep `BrandPokeballIcon` per owner decision (2026-11-28), forbid field/header captions in favor of `InfoTip` bubbles, and enforce official Brazilian Portuguese Pokémon GO terminology mechanically.
- **Why:** High information clarity on phone screens without visual clutter or generic AI-slop styling.
- **Review Trigger:** Phase 3 `Max Lab` introduces a dedicated Crimson/Magenta accent (`#f43f5e` / `#d946ef`) on top of the same Frosted Glass primitives to distinguish 3-Pokémon Max squads from 6-Pokémon Raid teams.
