# Roadmap

Snapshot updated on 2026-11-30 (aligned with `docs/PROJECT.md` and `docs/DECISIONS.md`).

## Delivered

- **Phase 0 (Base & `v1.0.0` Polish):** Pure battle math in `engine/`, coverage floor (`>= 95%` lines), `oxlint`, Dependabot, Top Counters Web Worker, `Charge Move 2` support for Poke Genie CSV imports, Playwright smoke test in CI, tagged `v1.0.0`.
- **Phase 1 (Ecosystem Monorepo):** `hiagoyanes/raid-lab` `pnpm` workspaces (`@raid-lab/{data,engine,i18n,ui}`), Astro 6 + React 19 Islands (`apps/web`), Home Hub + `/pt/raids` & `/en/raids`, official `pt-BR` move names from PokeMiners APK (`moves-pt.json`), legacy `/#s=` link preservation, Cloudflare Pages `_headers`, and bilingual sitemap.
- **Phase 2 (Database & Core Tools):** 1,754 static Zero-JS Pokédex species pages per language (`/dex/[id]`, 3,508 total) with 100% IV CP tables, weaknesses, movepools, and 1-click raid links; searchable `/dex`, `/moves`, `/types`; `@raid-lab/engine` modules for PvP Stat Product ranking (`pvpRank.ts`), Power-Up Stardust/Candy/XL calculator (`powerUp.ts`), official `pt-BR`/`en` Search Strings (`searchStrings.ts`), and client-side Canvas `IV Vision` bar reader (`/tools`).
- **Phase 3 (Live Events & Max Lab):** Bilingual `/events` renders a validated ScrapedDuck snapshot, a curated official fallback, and a raid rotation that expires after 48 hours. Bilingual `/max` compares phase damage and estimates a deterministic solo battle with three Pokémon, switching, Max Guard, and Max Spirit. The [Phase 3 CI run](https://github.com/hiagoyanes/raid-lab/actions/runs/46311624431) and the scheduled event snapshot refresh ([PR #7](https://github.com/hiagoyanes/raid-lab/pull/7)) passed Playwright and were merged.
- **Phase 4 (Guides, Newsletter & Engineering Showcase):** Bilingual `/engineering` explains the architecture and verification path. Bilingual `/guides` renders MDX prose and engine examples at build time. A weekly workflow generates an event digest as a draft PR for editorial review. The [Phase 4 CI run](https://github.com/hiagoyanes/raid-lab/actions/runs/46311929127) and the first weekly digest draft ([PR #8](https://github.com/hiagoyanes/raid-lab/pull/8)) passed Playwright and were merged.
- **Governance & Hardening (Master Guide v2.1.1):** Unified authority contract (`AGENTS.md`), `PROJECT.md`, `DECISIONS.md`, `PROGRESS.md`, `CHANGELOG.md`, mechanical fitness functions (`scripts/check-architecture.mjs`), mathematical/oracle invariants (`invariants.test.ts`), Write-Audit-Publish ETL checks (`build-data.mjs --dry-run`), JSON-LD structured data, automated WCAG 2.2 AA scanning (`@axe-core/playwright`) & `320px` reflow verification.

## Ongoing Maintenance

- **Phase 3 maintenance:** Recheck historical Max Battle boss presets when encounters recur. The solo scenario uses explicit assumptions and does not model group battles.
- **Phase 4 maintenance:** Review the weekly digest draft PR generated every Monday after refreshing the event snapshot.

## Upcoming Phases (100% Static / Zero-Backend `P1` Decision-Copilot Track)

- **Phase 5 (Pokémon Visual Overhaul, Connected Pokédex & Daily Command Center):**
  - **Pokémon-Authentic Visual Art Direction & High-Res Sprites Everywhere:** Evolve the generic frosted-glass surfaces into a Pokémon-authentic visual identity (Pokédex numbers `#0001`, elemental type backdrops, Poké Ball watermarks, tactile battle HUD headers, and high-resolution artwork/sprites across 100% of species references, including active Raid Rotation bosses, Max Lab pickers, and Tools).
  - **Connected Pokédex (`/dex` & `/dex/[id]`):** Enrich the build-time ETL with National Pokédex numbers (`dex`), `familyId`, and `evolutions` (candy costs + item/trade/buddy requirements) from the Game Master. Render full **Evolution Chains**, **Regional & Alternate Forms**, and **Mega / Primal** transformations directly connected on every species page, plus generation/region and form filters on `/dex`.
  - **Daily Command Center (`/pt/`, `/en/`, `/events`):** Turn the static event & raid rotation feed into an actionable tactical dashboard with resolved Boss sprites, 1-click Raid Simulator deep links for every active raid boss, and an automated **Mega Candy XL Optimizer** recommending the single best Mega/Primal evolution that covers the highest number of active raid bosses at once.
- **Phase 6 (Account Optimizer & ROI Copilot + Real-Lobby Raid Mechanics):**
  - **Auto-Squad Builder & Resource ROI Ranker (`Team` tab):** Automatically assemble the best 6-Pokémon raid party from the player's imported Poke Genie / Calcy IV Pokébox (enforcing the 1-Mega rule), rank Stardust / Candy XL / Elite TM investments by **marginal DPS gain per resource spent**, and support accountless JSON/share-link Pokébox export/import.
  - **Shadow Raid Enrage, Purified Gems & Duo/Trio Viability:** Model the Shadow Raid Enrage defense boost, 8-Gem subdue threshold, Super Mega Raid shields, and clear Duo/Trio feasibility verdicts.
- **Phase 7 (Max Battle Studio — Full Cycle & Max Particle ROI):**
  - **Max Particle (MP) & Candy ROI Optimizer:** Compare whether upgrading a Max Move (`Lv 1 -> 2 -> 3`), unlocking `Max Guard` / `Max Spirit`, or leveling up the Pokémon yields higher battle value per MP/Candy spent.
  - **Charged Attack Meter Penalty & 4-Trainer Group Roles:** Model the time penalty of using Charged Attacks during the normal meter-charging phase and coordinate 4-player Tank / Healer / Attacker roles using the player's saved Pokébox.
- **Phase 8 (Actionable Search String Recipes, IV Vision Bridge & Offline Field PWA):**
  - **1-Click Routine Search Strings (`pt-BR` / `en`):** Community Day bag-cleaning trash strings (auto-protecting `4*`, Shinies, PvP IV spreads, XXL/XXS), distance trade strings, and 1-click `IV Vision -> Saved Team` bridge.
  - **Offline-First Field PWA:** Installable Service Worker caching the simulator and game data for zero-latency outdoor use during live events.

## Deferred Phases (Requires Backend — Escalates to `P2`)

- **Phase 9 (Optional Accounts, Cloud Sync & Community Forum — deferred):** Opt-in OAuth (Google/Discord), versioned cloud team sync, and moderated forum with server-side row-level authorization (`D6.02`) and full LGPD inventory (`D6.08`). Deferred while the zero-cost static architecture delivers the core player value.

## Phase 3 Sources

- [ScrapedDuck](https://github.com/bigfoott/ScrapedDuck) republishes [Leek Duck](https://leekduck.com/) event and raid data. Refresh at build-maintenance time only. Keep the last valid snapshot when a feed is unavailable; link to the original rotation when it is stale.
- [Max Battle Tests](https://github.com/MocTalox/Max-Battle-Tests#max-battles-boss-stats-values) provides measured boss HP and effective defense CPM. [The community configuration history](https://docs.google.com/spreadsheets/d/1gz_e_8JUyOmt3M6wZvTvw5__lhGNdYhnAR3wtdbpTyg/edit) tracks encounter versions. The [official Max Battles guide](https://scopelyexplore.helpshift.com/hc/en/5-pokemon-go/faq/1214-max-battles-and-catching-max-pokemon/) documents the three-turn phase. The selected bosses are historical presets.
