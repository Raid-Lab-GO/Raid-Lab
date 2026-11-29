# Game data

How it's built is documented in [docs/data.md](../data.md). This file keeps the reasons and the traps.

## Sources and fallbacks (2026-11-28, updated 2026-11-29)

**Decision:** the Pokémon GO Game Master is the source of every battle number. PvPoke's gamemaster is used only for the `released` flag, which forms to keep, legacy moves the Game Master dropped, and a few placeholder movepools; PokeMiners' APK `i18n_brazilianportuguese.json` provides official `pt-BR` move names (`moves-pt.json`). Each input has a fallback chain ending in a validated committed snapshot in `packages/data/snapshots/` (sources listed in `packages/data/scripts/data-sources.mjs`).

**Why:** the inputs live in community repositories that could disappear. `alexelgt/game_masters` updates within hours and is primary; `PokeMiners` and `jsDelivr` act as secondary mirrors before falling back to committed snapshots.

**How to apply:** never hand-edit `packages/data/src/*.json` or `packages/data/snapshots/*`; change `packages/data/scripts/build-data.mjs` and run `pnpm run data` (or `node packages/data/scripts/build-data.mjs --offline` / `--dry-run`). *Write-Audit-Publish* checks abort before touching output files if counts or references look broken.

## Quirks the data script handles

- The original AI Studio data came from PvPoke (PvP) and had fast moves filed under charged moves.
- The Game Master has one Normal `HIDDEN_POWER_FAST`; the script fans it out to the 16 typed variants.
- Odd ids: `FUTURESIGHT`, `PYROBALL`, `TECHNO_BLAST_WATER`, and numeric movement ids for newer moves.
- Form-change signature moves (Behemoth Blade, fusions) come from `formChange.moveReassignment`.
- Aegislash's `AEGISLASH_CHARGE_*` moves are PvP-only, so the shield form uses plain Psycho Cut / Air Slash.
- Basculegion and some Pikachu costumes aren't in the Game Master and are copied from PvPoke.

## Icons

`apps/web/public/sprites/` and `packages/data/src/sprites.json` come from `pnpm run sprites` (`packages/data/scripts/build-sprites.mjs`, PokeMiners assets resized to `96×96` WebP via a fail-closed staging directory swap). Pokémon without an addressable icon load from Pokémon Showdown at runtime (`packages/data/src/localSprites.ts`), which is why the CSP allows `play.pokemonshowdown.com`.
