# Raid Lab

[![CI](https://github.com/Raid-Lab-GO/raid-lab-go.github.io/actions/workflows/ci.yml/badge.svg)](https://github.com/Raid-Lab-GO/raid-lab-go.github.io/actions/workflows/ci.yml)
[![Deploy](https://github.com/Raid-Lab-GO/raid-lab-go.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/Raid-Lab-GO/raid-lab-go.github.io/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/code-MIT-blue.svg)](LICENSE)

**[Open the app: raid-lab-go.github.io](https://raid-lab-go.github.io/)** · [Leia em português](README.pt-BR.md)

A Pokémon GO raid DPS calculator and battle simulator. Pick an attacker and a raid boss to see DPS, TDO and how many trainers you need, rank the best counters and movesets, and factor in weather, Mega boosts, friendship, Party Power and dodging. The UI is in Portuguese (pt-BR) and English.

![The Raid Lab simulator: Mega Rayquaza against Giratina (Origin)](docs/images/desktop.webp)

## About this project

Raid Lab is a personal study and portfolio project. It is **non-commercial**: free to use, with no ads, no accounts, no paid features and no tracking cookies. It is an unofficial fan project, not affiliated with or endorsed by Niantic, Nintendo, Creatures, Game Freak or The Pokémon Company.

The goal is to practise building a real, tested front-end product end to end: modelling a game's battle math from primary data, keeping that math separate from the UI and covered by tests, shipping a fast static site with CI/CD, and writing documentation that explains every number.

## Features

- **Simulator:** DPS, TDO, estimated time to win and trainers needed for one attacker against one boss, with best / average / worst case over every boss moveset.
- **Top Counters:** every Pokémon ranked against the boss by DPS, TDO or a balanced score, with filters for Mega, Shadow, legacy moves and unreleased Pokémon, at level 40 or 50.
- **Team, Movesets and Compare tabs:** build a raid party, rank one Pokémon's movesets, compare attackers side by side.
- **Modifiers:** weather, Mega/Primal boosts, friendship, Party Power, dodging, Shadow raids and raid tiers up to Tier 7 (Super Mega).
- **"How we calculate" tab** explaining the model in plain language, in both languages.
- Settings saved in the browser and in the URL, so a simulation can be shared as a link. Light and dark themes, works on phones.

<p align="center"><img src="docs/images/counters.webp" alt="Top Counters ranking against Giratina (Origin)" width="70%"> <img src="docs/images/mobile.webp" alt="The simulator on a phone" width="24%"></p>

## Tech stack

React 19, TypeScript 7 (strict), Vite 8, Tailwind CSS 4, Vitest with V8 coverage, oxlint, Prettier, GitHub Actions and GitHub Pages. No backend and no runtime API calls: the game data ships as JSON generated from the Pokémon GO game master.

## Technical decisions

- **No backend.** All the data is public and changes about once a week, so it is generated at build time and shipped as static JSON. The site costs nothing to host and works on any static host.
- **Battle math isolated in `src/engine/`.** Components build a `BattleConfig` and ask the engine; they never compute damage themselves. One concern per file (stats, type chart, modifiers, battle model, rankings), so each part can be tested on its own.
- **Numbers pinned to sources, not snapshots.** Tests check results against the game master and known matchups. Every game constant in the code cites where it comes from, and anything the data script had to guess is written to `src/data/data-notes.json`.
- **Generated data, never edited by hand.** `scripts/build-data.mjs` rebuilds the Pokémon and move data from the game master and PvPoke, and a weekly workflow opens a pull request when the game changes.
- **Honest about uncertainty.** Boss HP, boss CPM and the Party Power charge rate aren't public. The docs and the app say which values are community-measured or estimated, so results are meant for ranking counters, not as exact fight times.
- **Quality gates.** One command, `npm run check`, runs type-checking, oxlint (including the React hooks rules), Prettier, the tests with a coverage floor (95% of lines in the engine and state code) and the build. CI and the deploy both run it.
- **oxlint instead of ESLint.** `typescript-eslint` doesn't support TypeScript 7 yet; oxlint does, and runs in milliseconds.
- **Performance.** Ranking every Pokémon is the heaviest work, so the Top Counters tab uses `useDeferredValue` and recomputes only when an input that affects the boss changes. Fonts and icons are self-hosted, so a visit makes no third-party requests except for a few missing icons.

## How it was built

The first version was generated in [Google AI Studio](https://aistudio.google.com/). Since then the project has been developed with AI coding agents working through pull requests, under the rules in [AGENTS.md](AGENTS.md): small reviewed changes, tests for every engine change and every bug fix, and the same checks in CI. Part of the study is learning how to direct and review that work: setting the architecture, checking the numbers against sources and deciding what ships.

## Getting started

Requires Node.js 20.19+ or 22.12+.

```bash
npm ci
npm run dev      # http://localhost:3000
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server on port 3000 |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Type-check with `tsc --noEmit` (strict mode, no unused code), then lint with [oxlint](https://oxc.rs/) (`.oxlintrc.json`, includes the React hooks rules) |
| `npm run format` / `format:check` | Format with Prettier / check formatting |
| `npm test` | Run the tests (Vitest) once |
| `npm run test:coverage` | Run the tests and fail below the coverage floor in `vitest.config.ts` |
| `npm run check` | Everything CI runs: lint, format check, tests with coverage, build |
| `npm run data` | Rebuild `src/data/pokemon.json` and `moves.json` from the game master (needs internet, see [docs/data.md](docs/data.md)) |
| `npm run sprites` | Rebuild the Pokémon icons in `public/sprites/` (needs internet and `npm i --no-save sharp`, see [docs/data.md](docs/data.md#pokémon-icons)) |
| `npm run clean` | Delete `dist/` |

Before pushing a change, run `npm run check`. CI runs the same steps on every pull request, and the deploy runs them again before publishing.

## Architecture

Everything runs in the browser. The UI never does battle math itself: it builds a `BattleConfig` and asks the engine.

```mermaid
flowchart LR
  GM[(Game master + PvPoke)] -- npm run data --> DATA[src/data/*.json]
  DATA --> ENGINE[src/engine/<br/>damage, DPS, TDO, rankings]
  UI[src/components/ + App.tsx] -- BattleConfig --> ENGINE
  ENGINE -- results --> UI
  UI <--> STATE[src/state/<br/>localStorage + URL hash]
```

## Project layout

- `src/engine/`: all damage, DPS, TDO and ranking math, one concern per file. UI code imports from `src/engine/index.ts`.
  - `gameData.ts`: the Pokémon and move lists and lookup maps
  - `typeChart.ts`: type effectiveness and STAB
  - `stats.ts`: CP multiplier table, CP and the per-hit damage formula
  - `modifiers.ts`: weather and Mega/Primal boosts
  - `bossScenarios.ts`: best / average / worst solo time over every boss moveset
  - `raidTiers.ts`: boss HP/CPM/timer per tier and the `BATTLE` constants
  - `moves.ts`: movesets per Pokémon, Elite TM moves, boss movesets
  - `battleModel.ts`: boss pressure, attacker energy and DPS, solo and group timelines
  - `raidBattle.ts`: `calculateRaidBattle`, the full result for one matchup
  - `rankings.ts`: `rankAttackerMovesets` and `rankTopCounters`
  - `*.test.ts` next to the code; shared test configs in `testFixtures.ts`
- `src/state/`: saving settings, snapshots and the team to the browser and the URL (`persistence.ts`), the Top Counters tab's saved filters (`topCountersPrefs.ts`) and the first-visit config (`defaultConfig.ts`)
- `src/types/pokemon.ts`: `Pokemon`, `Move`, `BattleConfig` and result types
- `src/data/pokemon.json`, `src/data/moves.json`: generated game data. Don't edit by hand; change `scripts/build-data.mjs` and rerun `npm run data`.
- `src/data/data-notes.json`: everything the data script guessed or filled in, written on each run
- `scripts/build-data.mjs`: the data generator (no dependencies); its sources, fallbacks and snapshots are in `scripts/data-sources.mjs`
- `data/snapshots/`: last good copy of the game master and PvPoke data, rewritten by `npm run data`
- `src/components/`: the UI panels (attacker, defender, modifiers, team, rankings, results); `topCounters/` holds the pieces of the Top Counters tab and `ui/` the shared controls (`GlassSelect` dropdown, `InfoTip` "i" bubbles, `LegacyBadge`)
- `src/i18n/strings.pt.ts` and `strings.en.ts`: UI strings, one file per language; `translations.ts`: type names, tier labels and other helpers; `method.ts`: the in-app "How we calculate" page
- `docs/`: the DPS model, the data pipeline and maintainer notes (deploy, analytics, AI Studio)
- `public/privacidade.html`: the privacy page; `public/og-image.png`: the link-preview image
- `public/sprites/`: the game's Pokémon icons as WebP, generated by `npm run sprites` and mapped in `src/data/sprites.json`; Pokémon without one load from Pokémon Showdown (`src/data/localSprites.ts`)
- `src/data/data-meta.json`: when the game data was generated, shown in the footer

## How the numbers are computed

The short version: per-hit damage uses the game formula `floor(0.5 × power × atk/def × multipliers) + 1`. DPS is a steady-state average where leftover energy carries over and the attacker also gains 0.5 energy per HP lost. The boss waits 2 seconds on average between moves and uses its charged move half the time; dodging cuts its charged damage by 75% and costs 0.5 seconds. Solo time adds a 1-second swap per faint and a 10-second relobby every 6 faints, against a 180-second (T1, T3) or 300-second timer.

The full model, every multiplier and its known gaps are in [docs/dps-model.md](docs/dps-model.md), and the app has the same explanation in its "How we calculate" tab. Boss HP and CPM aren't in the game master, and the Party Power charge rate isn't public, so treat results as good for ranking counters against each other, not as exact fight times.

## Game data

`npm run data` downloads two files and writes the JSON the app imports:

- the Pokémon GO game master ([alexelgt/game_masters](https://github.com/alexelgt/game_masters), with [PokeMiners](https://github.com/PokeMiners/game_masters) as fallback), the source for every stat and move number;
- [PvPoke's gamemaster](https://github.com/pvpoke/pvpoke), used only for the released flag, which forms to keep, and legacy moves the game master no longer lists.

The last good copy of both files is kept in `data/snapshots/`, so the data can be rebuilt (`node scripts/build-data.mjs --offline`) even if a source goes away. Anything the script couldn't take straight from the game master goes into `src/data/data-notes.json`. [docs/data.md](docs/data.md) explains each section of that file and lists the current guesses.

## Documentation

- [docs/dps-model.md](docs/dps-model.md): the battle model, every multiplier and its known gaps
- [docs/data.md](docs/data.md): where the game data and icons come from, and what the data script guesses
- [docs/maintaining.md](docs/maintaining.md): deploy, automation, analytics and the Google AI Studio sync
- [AGENTS.md](AGENTS.md): code rules for contributors and AI agents
- [docs/decisions/](docs/decisions/README.md): product, UI and data decisions, the project's long-term memory
- [docs/ai-memory.md](docs/ai-memory.md): how session memory is shared across Claude Code, Antigravity and Codex

## Feedback

Report a wrong number or suggest a feature in [Issues](../../issues/new/choose). The "Resultado errado" template asks for the attacker, the boss, what Raid Lab showed and what you expected with a source, which is what's needed to check the math.

## Author

Made by Hiago Yanes ([@hiagoyanes](https://github.com/hiagoyanes)) as a study and portfolio project.

## License and disclaimer

The source code is under the [MIT License](LICENSE). The MIT License covers the code only. Pokémon and Pokémon GO names, game data, icons and artwork are trademarks and copyrights of Niantic, Nintendo, Creatures, Game Freak and The Pokémon Company; they are used here for a non-commercial fan project and are not licensed under MIT.
