# Game data

How it's built is documented in [docs/data.md](../data.md). This file keeps the reasons and the traps.

## Sources and fallbacks (2026-11-28)

**Decision:** the Pokémon GO game master is the source of every number. PvPoke's gamemaster is used only for the `released` flag, which forms to keep, legacy moves the game master dropped, and a few placeholder movepools. Each input has a fallback chain ending in a committed snapshot in `data/snapshots/` (sources listed in `scripts/data-sources.mjs`).

**Why:** the inputs live in community repositories that could disappear. PokeMiners' `latest.json` was about three months stale in Nov 2026, so alexelgt's mirror is primary and PokeMiners only a fallback.

**How to apply:** never hand-edit `src/data/*.json` or the snapshots; change `scripts/build-data.mjs` and run `npm run data`. If a source dies, add a new one to the list.

## Quirks the data script handles

- The original AI Studio data came from PvPoke (PvP) and had fast moves filed under charged moves.
- The game master has one Normal `HIDDEN_POWER_FAST`; the script fans it out to the 16 typed variants.
- Odd ids: `FUTURESIGHT`, `PYROBALL`, `TECHNO_BLAST_WATER`, and numeric movement ids for newer moves.
- Form-change signature moves (Behemoth Blade, fusions) come from `formChange.moveReassignment`.
- Aegislash's `AEGISLASH_CHARGE_*` moves are PvP-only, so the shield form uses plain Psycho Cut / Air Slash.
- Basculegion and some Pikachu costumes aren't in the game master and are copied from PvPoke.

## Icons

`public/sprites/` comes from `npm run sprites` (PokeMiners assets, 96 px WebP). Pokémon without one load from Pokémon Showdown at runtime, which is why the CSP allows `play.pokemonshowdown.com`. Hiago's Google Drive ("02_Projects/Pokémon Icons") has HOME-style icons for some Gen 8/9 species PokeMiners lacks; pulling them one by one through the Drive connector was impractical.
