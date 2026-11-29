# Project status

## Integration

- Phase 1 was merged in [PR #2](https://github.com/hiagoyanes/raid-lab/pull/2) at `a86a5c9`.
- Phase 2 is open in [PR #3](https://github.com/hiagoyanes/raid-lab/pull/3), with GitHub CI green at `f55d4be`. It adds the Pokédex, move catalog, type chart and tools.
- The guide adoption is based on Phase 2. It adds the CSP build and preview checks, accessibility and localization improvements, engine and persistence fixes, and ETL validation. Review it relative to `f55d4be` so the Phase 2 feature work remains independently reviewable.
- The last good snapshots support offline game data verification. The project uses the existing pnpm lockfile. Coverage and deployment evidence belong with the relevant revision and CI job.

## Deferred verification

- Automated WCAG scanning and static Astro template type checks require a decision on adding `@axe-core/playwright` and `@astrojs/check`. Current checks cover keyboard and responsive behavior in Playwright, TypeScript sources in `tsc`, and template compilation in Astro.
- Online dependency audit, hosted preview verification and field Core Web Vitals require access outside the local sandbox.
- The IV Vision crop heuristics remain device-dependent. Phase 3 events and Max Lab are tracked in the [roadmap](decisions/roadmap.md).

## Local audit, 2026-11-29

- `pnpm install --frozen-lockfile --offline`, `pnpm run check`, and `node packages/data/scripts/build-data.mjs --offline --dry-run` exited 0. The gate passed 157 tests with 97.64% line coverage. The ETL audit found 346 moves, 1,754 Pokémon and zero dangling move references.
- `pnpm run test:e2e` exited 1 before launching tests. The sandbox denied the Astro preview bind to `127.0.0.1:4173`. Verify browser behavior in PR CI.
- Full checks on local Node 26 took 9.69 s for Phase 1, 15.72 s for Phase 2 and 17.19 s with the adoption. Static output was 5.61 MB, 64.48 MB and 71.27 MB, respectively. Phase 2 accounts for the move from 7 to 3,523 pages. The adoption adds 5.59 kB of gzip-compressed JavaScript summed across the build.
- The Phase 2 build is missing two inline script hashes in its production CSP and emits inline font data blocked by that policy. The adoption build has zero missing script hashes and zero inline font data. Bring in the CSP fix before releasing Phase 2.
