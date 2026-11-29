# Project status

## Integration

- Phase 0 was merged in [PR #19](https://github.com/Raid-Lab-GO/raid-lab-go.github.io/pull/19) at `665bd4d` and tagged `v1.0.0`. The audit confirmed the pure engine, coverage and lint, worker, second charged move import and Playwright CI.
- Phase 1 was merged in [PR #2](https://github.com/hiagoyanes/raid-lab/pull/2) at `a86a5c9`. The current build preserves the bilingual routes, legacy hash links, localized moves, sitemap and deployment headers.
- Phase 2 and its hardening ([PR #4](https://github.com/hiagoyanes/raid-lab/pull/4)) were merged in [PR #3](https://github.com/hiagoyanes/raid-lab/pull/3) at `a10a9a7`. The [merge candidate CI](https://github.com/hiagoyanes/raid-lab/actions/runs/46276740516) passed Playwright, the published Tools route returned HTTP 200, and a fresh local `pnpm run check` passed 157 tests with 97.64% line coverage.
- Phase 3 is implemented locally on `feat/phase-3-live-events` with bilingual Events and Max Lab. It awaits browser and scheduled refresh validation.
- Phase 4 began on `feat/phase-4-engineering` with a bilingual engineering case study. The MDX guides and review-only newsletter workflow remain open.

## Deferred verification

- Automated WCAG scanning and static Astro template type checks require a decision on adding `@axe-core/playwright` and `@astrojs/check`. Current checks cover keyboard and responsive behavior in Playwright, TypeScript sources in `tsc`, and template compilation in Astro.
- Online dependency audit, hosted preview verification and field Core Web Vitals require access outside the local sandbox.
- The IV Vision crop heuristics remain device-dependent. Advanced raid timing, Shadow/Elite variants and Super Mega shields remain model limitations listed in [the methodology](dps-model.md).

## Local audit, 2026-11-29

- `pnpm install --frozen-lockfile --offline`, `pnpm run check`, and `node packages/data/scripts/build-data.mjs --offline --dry-run` exited 0. The gate passed 157 tests with 97.64% line coverage. The ETL audit found 346 moves, 1,754 Pokémon and zero dangling move references.
- `pnpm run test:e2e` exited 1 before launching tests. The sandbox denied the Astro preview bind to `127.0.0.1:4173`. Verify browser behavior in PR CI.
- Full checks on local Node 26 took 9.69 s for Phase 1, 15.72 s for Phase 2 and 17.19 s with the adoption. Static output was 5.61 MB, 64.48 MB and 71.27 MB, respectively. Phase 2 accounts for the move from 7 to 3,523 pages. The adoption adds 5.59 kB of gzip-compressed JavaScript summed across the build.
- The original Phase 2 candidate had two missing CSP script hashes and embedded font data. The released hardening adds all required script hashes and removes embedded font data.

## Phase 3 local validation

- `pnpm run check` on Node 22 exited 0 with 170 tests, 97.67% line coverage and 3,527 static pages. The production header gate passed. Static inspection confirmed both locales, the event script and three rendered Max Lab slots.
- `node packages/data/scripts/build-events.mjs --offline` and `node packages/data/scripts/build-data.mjs --offline --dry-run` exited 0. An empty upstream feed was rejected with exit 1 and the committed event snapshot retained the same checksum.
- `pnpm run test:e2e` exited 1 before Chromium because preview cannot bind loopback in the local sandbox. Playwright discovered five scenarios. The Phase 3 browser run and scheduled refresh are pending CI verification.

## Phase 4 kickoff

- The engineering case study adds two static pages and is linked from the bilingual portal footer. Its article copy is separate from the dictionaries consumed by client islands.
- The Phase 3 solo scenario models Max meter, incoming damage, switching, guard and healing with explicit inputs. Source-based numerical tests cover these transitions.
- A combined Node 22 `pnpm run check` exited 0 with 177 tests, 97.74% line coverage and 3,529 static pages. Browser execution is still blocked locally by the preview server bind.
