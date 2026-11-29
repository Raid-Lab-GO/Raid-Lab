# Raid Lab

[![CI](https://github.com/hiagoyanes/raid-lab/actions/workflows/ci.yml/badge.svg)](https://github.com/hiagoyanes/raid-lab/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/code-MIT-blue.svg)](LICENSE)

**[Open Raid Lab: raid-lab.pages.dev](https://raid-lab.pages.dev/)** · [Leia em português](README.pt-BR.md)

A bilingual (`pt-BR` & `en`), ad-free Pokémon GO ecosystem: **Raid DPS/TDO Simulator**, **Web Worker Top Counters**, **Zero-JS Static Pokédex (`1,754` species per language)**, **Moves & Type Chart**, and a **Tools Workbench** (**PvP Ranker**, **Official Search Strings**, **Power-Up Cost Calculator**, and local **IV Vision** screenshot reader).

![The Raid Lab simulator: Mega Rayquaza against Giratina (Origin)](docs/images/desktop.webp)

## About This Project

Raid Lab is an open-source personal study and engineering portfolio project. It is **non-commercial**: 100% free to use, with zero ads, zero paywalls, zero required accounts, and zero tracking cookies. It is an unofficial fan project, not affiliated with or endorsed by Niantic, Nintendo, Creatures, GAME FREAK, or The Pokémon Company.

The engineering goal is to demonstrate end-to-end AI-assisted software craftsmanship under strict mechanical guardrails: pure deterministic game math isolated from UI, build-time multi-source ETL with committed fallbacks and *Write-Audit-Publish* circuit breakers, zero-JS static content pages alongside interactive React 19 Islands, and automated architectural fitness, coverage, and E2E gates.

## Delivered Modules

- **Raid Simulator (`/pt/raids`, `/en/raids`):** Per-matchup DPS, TDO, estimated time to win, and recommended trainers across best / average / worst boss moveset scenarios; weather, Mega/Primal ally boosts, friendship, Party Power, Shadow raids, dodging, and raid tiers up to Tier 7 (Super Mega); Saved Team with local Poke Genie CSV import (including `Charge Move 2`); Moveset Ranking; Side-by-Side Comparison; and a transparent `"How we calculate"` methodology tab.
- **Top Counters (Web Worker):** Ranks every released/unreleased species off the main thread by DPS, TDO, or balanced Effective Rating (`ER`) at level 40 or 50.
- **Static Pokédex & Reference (`/dex`, `/dex/[id]`, `/moves`, `/types`):** 3,508 pre-rendered static species pages (`pt-BR` and `en`, `0 KB` client game JSON) with 100% IV CP tables, defensive weaknesses, official Brazilian Portuguese APK move names, legacy badges, and 1-click Raid Simulator deep links; plus searchable Moves catalog and dual-type effectiveness analyzer.
- **Tools Workbench (`/pt/tools`, `/en/tools`):**
  - **PvP Stat Product Ranker:** Evaluates all 4,096 IV spreads for Great (`1500`), Ultra (`2500`), and Master leagues with wild/trade/raid/lucky IV floors.
  - **Search String Builder:** Generates official `pt-BR` and `en` in-game Pokémon GO filter strings.
  - **Power-Up Calculator:** Exact Stardust, Candy, and XL Candy costs across Normal, Shadow, Lucky, and Purified variants (`Lv. 1–50`).
  - **IV Vision (Beta):** 100% local offscreen-Canvas appraisal bar reader (screenshots never leave the browser).

<p align="center"><img src="docs/images/counters.webp" alt="Top Counters ranking against Giratina (Origin)" width="70%"> <img src="docs/images/mobile.webp" alt="The simulator on a phone" width="24%"></p>

## Architecture & Tech Stack

Static-first `pnpm` monorepo deployed on **Cloudflare Pages** (`$0/month` runtime, zero runtime external APIs or LLM calls):

```mermaid
flowchart LR
  ETL["Game Master + PvPoke + APK pt-BR"] -- "pnpm run data (Write-Audit-Publish)" --> DATA["@raid-lab/data<br/>JSON + snapshots"]
  DATA --> ENGINE["@raid-lab/engine<br/>Pure PvE, PvP, Power-Up & Search math"]
  ENGINE --> I18N["@raid-lab/i18n<br/>Official pt-BR & en terms"]
  I18N --> UI["@raid-lab/ui<br/>Apple Frosted Glass + SVG icons"]
  UI --> WEB["apps/web (Astro 6 + React 19 Islands + Tailwind 4)"]
```

- **Strict Package DAG (`ADR-003`):** Enforced mechanically by `scripts/check-architecture.mjs` (`data -> engine -> i18n -> ui -> web`). `@raid-lab/engine` has zero React, DOM, storage, or network imports.
- **Quality Gates:** TypeScript 7 (`strict`), `oxlint --deny-warnings`, Prettier, Vitest with V8 coverage (`>= 95%` lines/statements/functions on engine & state), and Playwright Chromium E2E against the production preview.

## Getting Started

Requires **Node.js 22+** (`.node-version`) and **pnpm 10+** (`corepack enable`).

```bash
pnpm install --frozen-lockfile
pnpm run dev      # http://localhost:4321
```

### Canonical CLI Scripts

| Command | Purpose |
| --- | --- |
| `pnpm run dev` | Start the Astro dev server (`apps/web`) |
| `pnpm run build` | Build static production output into `apps/web/dist/` |
| `pnpm run preview` | Serve the production build locally |
| `pnpm run lint:arch` | Run mechanical architectural fitness, boundary & `pt-BR` glossary checks |
| `pnpm run lint` | Run `lint:arch` + `tsc --noEmit` + `oxlint --deny-warnings` |
| `pnpm run format` / `format:check` | Format or check formatting with Prettier |
| `pnpm test` / `pnpm run test:coverage` | Run Vitest unit & invariant suites (with `>= 95%` coverage gate) |
| `pnpm run test:e2e` | Run Playwright headless E2E suite against built preview |
| `pnpm run check` | Full local/CI pre-merge gate (`lint` + `format:check` + `test:coverage` + `build`) |
| `pnpm run data` | Refresh game data from upstream mirrors (`--offline` for snapshots; `--dry-run` to audit without writing) |

To remove a local checkout cleanly, delete the cloned directory (and optionally clear `raidlab_*` keys in browser `localStorage` for `localhost`).

## Documentation

- [AGENTS.md](AGENTS.md): Operational constitution and unified authority contract (Master Guide v2.1.1)
- [docs/PROJECT.md](docs/PROJECT.md): Project charter, risk triage, domain glossary, and topology
- [docs/DECISIONS.md](docs/DECISIONS.md) & [docs/decisions/](docs/decisions/README.md): Architectural Decision Records (One-Way Doors) and topic details
- [docs/PROGRESS.md](docs/PROGRESS.md): Integration status and deferred verification
- [docs/dps-model.md](docs/dps-model.md): Complete raid battle formulas, Game Master constants, and community-measured assumptions
- [docs/data.md](docs/data.md): Multi-source ETL pipeline, snapshots, Write-Audit-Publish checks, and `data-notes.json`
- [docs/maintaining.md](docs/maintaining.md): Cloudflare Pages deployment, rollback procedure, CI automation, and cookieless Umami analytics
- [docs/ai-memory.md](docs/ai-memory.md): Cross-agent session continuity with `ai-memory`
- [CHANGELOG.md](CHANGELOG.md): Versioned release history

## Known Limitations & Feedback

Raid boss HP, boss CPM, and Party Power charge rates are not published in the Pokémon GO Game Master and rely on community-measured estimates documented in [docs/dps-model.md](docs/dps-model.md); treat TTW and trainer counts as comparative rankings rather than exact server-tick fight durations.

Report calculation discrepancies or suggest features in [GitHub Issues](https://github.com/hiagoyanes/raid-lab/issues/new/choose). Never paste personal Poke Genie CSV files or private tokens in public issues — share a `#s=` simulation link instead.

## Author & License

Created by Hiago Yanes ([@hiagoyanes](https://github.com/hiagoyanes)) as an engineering study and portfolio project.

Source code is licensed under the [MIT License](LICENSE). Pokémon and Pokémon GO names, game data, icons, and artwork are trademarks and copyrights of Niantic, Nintendo, Creatures, GAME FREAK, and The Pokémon Company, used here strictly in a non-commercial fan context and not covered by the MIT License.
