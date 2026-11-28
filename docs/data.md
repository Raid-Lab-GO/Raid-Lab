# Game data

`src/data/pokemon.json` and `src/data/moves.json` are generated. Don't edit them by hand: change `scripts/build-data.mjs` and rerun it.

```bash
npm run data                                              # download the latest sources
node scripts/build-data.mjs --gm gm.json --pvpoke pvpoke.json   # use local copies
```

The script has no dependencies and needs Node 20+. It prints what was added and removed. Each file has one entry per line, so a refresh after a game update gives a readable diff. Run `npm test` and `npm run build` afterwards.

## Sources

- **Game master**, from the [alexelgt/game_masters](https://github.com/alexelgt/game_masters) mirror (`GAME_MASTER.json`). This is the source for every number: base stats, types, Mega and Primal forms, shadow eligibility, movepools, and PvE move power, energy and duration. The mirror updates within hours of a game update; PokeMiners' `latest.json` was about three months behind, so it isn't used.
- **PvPoke's gamemaster** ([pvpoke/pvpoke](https://github.com/pvpoke/pvpoke), `src/data/gamemaster.json`), used only for:
  - the `released` flag, because the game master has no "is this out yet" field;
  - which forms to keep (PvPoke's ids match the app's ids and it leaves out cosmetic costumes);
  - legacy and elite moves the game master no longer lists;
  - Smeargle's movepool and a few placeholder movepools.

## Legacy moves

Each Pokémon can carry an `elite` list: moves it only gets through an Elite TM or a past event. A move is elite when the game master lists it under `eliteQuickMove` / `eliteCinematicMove`, or when PvPoke lists it as legacy/elite and today's game master movepool doesn't teach it normally. Megas and shadows copy the list from their base form. The app shows these moves with an "Elite" badge and Top Counters can leave them out.

## data-notes.json

Each run rewrites `src/data/data-notes.json` with everything that didn't come straight from the game master, so the guesses are visible and reviewable. Its sections:

| Key | Meaning | Count now |
| --- | --- | --- |
| `generatedAt`, `sources` | When the file was built and from which URLs | |
| `derivedMoves` | Moves built from another move. All 16 are Hidden Power types, copied from the single Normal-type `HIDDEN_POWER_FAST` entry, since its type depends on IVs. | 16 |
| `moveFieldDefaults` | Move fields missing in the game master and filled with a default: 0 power or energy for Struggle, Splash, Transform, Yawn, Crush Claw, Leech Life and Gulp Missile, and no damage window for Dive, Gulp Missile and Return | 12 |
| `releasedGuessed` | Released flags the script had to guess. Calyrex (Shadow Rider) is marked unreleased because neither source says it's out. | 1 |
| `pokemonFromPvpoke` | Pokémon copied from PvPoke because the game master lacks them: Basculegion (both forms) and four Pikachu costumes (Libre, Flying, Shaymin, 5th Anniversary) | 6 |
| `pokemonOnlyInGameMaster` | Pokémon in the game master that PvPoke doesn't have: Calyrex (Shadow Rider) | 1 |
| `formChangeMoves` | Movepool changes for form-changed Pokémon: Black and White Kyurem (Freeze Shock, Ice Burn), both Keldeo forms (Secret Sword), Dawn Wings and Dusk Mane Necrozma (Moongeist Beam, Sunsteel Strike), and Hero and Crowned Zacian and Zamazenta (Behemoth Blade and Bash) | 10 |
| `movesFromPvpoke` | Legacy or elite moves added from PvPoke, for example Acid on Grimer, Muk, Koffing and Weezing, plus moves for Smeargle, Rayquaza, Origin Dialga and Palkia (Roar of Time, Spacial Rend) and Ultra Necrozma | 15 |
| `skippedMoves` | Moves left out on purpose: the new Mega signature moves (`VM_MOVE_*`) and Max moves | 82 |
| `unknownMoveRefs` | Move ids a Pokémon refers to that have no move data. This should stay empty; the calculator can't use those moves. | 0 |

Another judgment call not listed in the file: Aegislash Shield's `AEGISLASH_CHARGE_*` fast moves exist only in PvP and aren't in the game master, so Shield uses plain Psycho Cut and Air Slash.

When you refresh the data, read the diff of `data-notes.json` too. A new entry in `releasedGuessed`, `pokemonFromPvpoke` or `unknownMoveRefs` usually means a new Pokémon or move the script doesn't handle yet.
