# Game data

`src/data/pokemon.json` and `src/data/moves.json` are generated. Don't edit them by hand: change `scripts/build-data.mjs` and rerun it.

```bash
npm run data                                              # download the latest sources
node scripts/build-data.mjs --offline                     # rebuild from the snapshots in data/snapshots/
node scripts/build-data.mjs --gm gm.json --pvpoke pvpoke.json   # use local copies
```

The script has no dependencies and needs Node 20+. It prints what was added and removed. Each file has one entry per line, so a refresh after a game update gives a readable diff. It also writes `src/data/data-meta.json` (just `generatedAt`), which the app shows in its footer. Run `npm run check` afterwards.

A GitHub Actions workflow (`.github/workflows/data-refresh.yml`) runs `npm run data` every Monday and opens a pull request when `pokemon.json`, `moves.json` or the snapshots changed. It needs **Settings > Actions > General > Allow GitHub Actions to create and approve pull requests** turned on once.

## Sources

- **Game master**, from the [alexelgt/game_masters](https://github.com/alexelgt/game_masters) mirror (`GAME_MASTER.json`). This is the source for every number: base stats, types, Mega and Primal forms, shadow eligibility, movepools, and PvE move power, energy and duration. The mirror updates within hours of a game update. [PokeMiners/game_masters](https://github.com/PokeMiners/game_masters) (`latest/latest.json`) is the fallback: same format, extracted independently, but it can lag by weeks.
- **PvPoke's gamemaster** ([pvpoke/pvpoke](https://github.com/pvpoke/pvpoke), `src/data/gamemaster.json`), used only for:
  - the `released` flag, because the game master has no "is this out yet" field;
  - which forms to keep (PvPoke's ids match the app's ids and it leaves out cosmetic costumes);
  - legacy and elite moves the game master no longer lists;
  - Smeargle's movepool and a few placeholder movepools.

## Fallbacks and snapshots

The game master and PvPoke files live in community repositories that could go away. So that the project doesn't depend on them staying up, `scripts/data-sources.mjs` lists the sources for each input in order and the script:

1. downloads from the first source and checks the file isn't truncated (at least 1,000 Pokémon and 300 moves in the game master, 1,000 Pokémon in PvPoke);
2. if that fails, tries the next source (PokeMiners for the game master, the jsDelivr copy of PvPoke's file);
3. if every download fails, rebuilds from the snapshot committed in `data/snapshots/`.

A fallback prints a warning (shown on the workflow run in GitHub Actions), and `sources` in `data-notes.json` records which source was used.

After each successful download, the script rewrites `data/snapshots/game-master.json` and `data/snapshots/pvpoke.json` with the last good copy. They hold only the parts the build reads: every Pokémon and move template of the game master, unchanged, and PvPoke's `pokemon` and `moves` lists (about 5 MB together, against 20 MB for the full game master). One entry per line, so a refresh is a readable diff. If a source disappears, the site keeps working, `node scripts/build-data.mjs --offline` still rebuilds everything, and adding a new source to the list in `data-sources.mjs` is enough to resume updates. Don't edit the snapshots by hand.

## Legacy moves

Each Pokémon can carry an `elite` list: moves it only gets through an Elite TM or a past event. A move is elite when the game master lists it under `eliteQuickMove` / `eliteCinematicMove`, or when PvPoke lists it as legacy/elite and today's game master movepool doesn't teach it normally. Megas and shadows copy the list from their base form. The app shows these moves with a "Legado" / "Legacy" badge and Top Counters can leave them out.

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

## Pokémon icons

`public/sprites/*.webp` and `src/data/sprites.json` (app id to file) are generated by `scripts/build-sprites.mjs`:

```bash
npm i --no-save sharp   # image resizing; not a project dependency, so CI stays light
npm run sprites
```

The icons are the game's own, from [PokeMiners/pogo_assets](https://github.com/PokeMiners/pogo_assets) (`Images/Pokemon - 256x256/Addressable Assets`), resized to 96×96 WebP. The script finds each Pokémon's dex number through PvPoke's gamemaster and picks the form whose words all appear in the app id (`giratina_origin` → `pm487.fORIGIN`, `raichu_alolan` → `pm26.fALOLA`); shadows reuse the normal icon. `FORM_OVERRIDES` in the script covers species without a plain icon whose default isn't the first form alphabetically. Pokémon the asset set doesn't have yet (87 today, mostly Galar and Paldea species not in the game) fall back to Pokémon Showdown in `src/data/localSprites.ts`; the script prints the list. Rerun it after `npm run data` adds Pokémon.
