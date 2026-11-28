# Raid Lab

A Pokémon GO raid DPS calculator and battle simulator. Pick an attacker and a raid boss to see DPS, TDO and how many trainers you need, rank the best counters and movesets, and factor in weather, Mega boosts, friendship, Party Power and dodging. The UI is in Portuguese (pt-BR) and English, and follows the browser language on the first visit.

It's a static single-page app built with React 19, Vite 8 and Tailwind CSS 4. There is no backend: all game data ships as JSON in the repo and is regenerated from the Pokémon GO game master with `npm run data`. Settings are saved in the browser and in the page URL, so a simulation can be shared as a link.

The project started as an app generated in [Google AI Studio](https://aistudio.google.com/) (Build mode). Some files still carry AI Studio conventions, such as `metadata.json` and the `DISABLE_HMR` switch in `vite.config.ts`; leave those in place (along with the `copy-unbundled-src-assets` plugin) so the app keeps working there. See [Working with Google AI Studio](#working-with-google-ai-studio).

## Getting started

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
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

Before pushing a change, run `npm run check`. CI (`.github/workflows/ci.yml`) runs the same steps on every pull request, and the deploy runs them again before publishing. Dependabot opens grouped dependency updates weekly, and `data-refresh.yml` opens a pull request with new game data every Monday. Rules for AI coding agents (and a short version for people) are in [AGENTS.md](AGENTS.md).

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
- `src/state/`: saving settings, snapshots and the team to the browser and the URL (`persistence.ts`), and the first-visit config (`defaultConfig.ts`)
- `src/types/pokemon.ts`: `Pokemon`, `Move`, `BattleConfig` and result types
- `src/data/pokemon.json`, `src/data/moves.json`: generated game data. Don't edit by hand; change `scripts/build-data.mjs` and rerun `npm run data`.
- `src/data/data-notes.json`: everything the data script guessed or filled in, written on each run
- `scripts/build-data.mjs`: the data generator (no dependencies); its sources, fallbacks and snapshots are in `scripts/data-sources.mjs`
- `data/snapshots/`: last good copy of the game master and PvPoke data, rewritten by `npm run data`
- `src/components/`: the UI panels (attacker, defender, modifiers, team, rankings, results); `topCounters/` holds the pieces of the Top Counters tab and `ui/` the shared controls (`GlassSelect` dropdown, `InfoTip` "i" bubbles, `LegacyBadge`)
- `src/i18n/strings.pt.ts` and `strings.en.ts`: UI strings, one file per language; `translations.ts`: type names, tier labels and other helpers; `method.ts`: the in-app "How we calculate" page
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

## Deploy

`.github/workflows/deploy.yml` builds the app and publishes it to GitHub Pages on every push to `main`. Enable it once under **Settings > Pages > Source: GitHub Actions**. The live site is https://raid-lab-go.github.io/. The workflow reads the Pages base path and passes it as `VITE_BASE`, so the build works both at the domain root (`<owner>.github.io` repo or custom domain) and under a `/<repo>/` subpath. The fonts (Plus Jakarta Sans, JetBrains Mono) and the Pokémon icons ship with the site, so a visit makes no requests to Google Fonts; only the 87 Pokémon without a game icon load one from Pokémon Showdown.

### Analytics

The site uses [Umami Cloud](https://umami.is/) for cookieless, aggregate visit counts (see `public/privacidade.html`). The build only adds the Umami script when the `UMAMI_WEBSITE_ID` environment variable is set; the deploy workflow takes it from the repository variable of the same name (**Settings > Secrets and variables > Actions > Variables**). Local builds, AI Studio and forks send nothing, and the script's `data-domains` limits counting to `raid-lab-go.github.io`. Tag links you share with UTM parameters, for example `?utm_source=reddit_br&utm_medium=social&utm_campaign=lancamento-2026-12`, so visits can be compared by channel.

## Feedback

Report a wrong number or suggest a feature in [Issues](../../issues/new/choose). The "Resultado errado" template asks for the attacker, the boss, what Raid Lab showed and what you expected with a source, which is what's needed to check the math.

## License

Code under the [MIT License](LICENSE). Raid Lab is an unofficial fan project, not affiliated with Niantic, Nintendo or The Pokémon Company; Pokémon names, artwork and sprites belong to their owners.

## Working with Google AI Studio

AI Studio has a two-way GitHub sync. To bring the code from `main` back into the AI Studio app:

- **If the app is already connected to this repository:** open the app in AI Studio, open settings (⚙️) in the top toolbar, go to the **GitHub** tab and pull.
- **If it isn't connected:** on the [Build page](https://ai.studio/build), click **+** in the prompt box, choose **Import from GitHub**, and pick this repository. This creates a new AI Studio app from `main`.

When AI Studio offers to **force push** after an import, check what it changed first. A force push replaces the history on GitHub with AI Studio's version, and AI Studio may rewrite files to make the app build there (for example re-adding dependencies that were removed on purpose). Prefer pulling, and push changes made in AI Studio as normal commits.
