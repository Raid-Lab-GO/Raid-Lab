# Roadmap

Snapshot of 2026-11-28. The full plan is the "Roadmap técnico do Raid Lab" document Hiago has.

## Done

- Phase 0 (base): math in `src/engine/`, AGENTS.md, coverage floor, oxlint, Dependabot, gated deploy.
- Most of phase 1: weekly data-refresh PR, data date in the footer, self-hosted fonts and icons, SEO basics, game data snapshots with fallbacks.
- Phase 3 started: Poke Genie collection import, team list/gallery view.
- Security hardening: CSP, pinned Actions, read-only CI.

## Next

- Phase 1 leftovers: run Top Counters in a Web Worker (it takes about 200 ms on the main thread in average/worst mode); a Playwright smoke test in CI.
- Phase 2, model precision: energy cap 100, tier 7 HP and shields, Shadow/Elite tiers, damage windows.
- Phase 3, features: current raids, team export, PWA, value of leveling up, store the second charged move from Poke Genie.

## Open questions for Hiago

- Are Max Battles in scope?
- Which source to use for current raids and community-measured boss HP?
