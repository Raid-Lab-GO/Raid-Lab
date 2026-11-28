# Raid Lab

A Pokémon GO raid DPS calculator and battle simulator. Pick an attacker and a raid boss to compare DPS, TDO and movesets, rank top counters, and factor in weather, Mega boosts, Party Power and Tier 7 Super Mega raids. The UI is in Portuguese (pt-BR) with built-in translations.

It's a static single-page app built with React 19, Vite 8 and Tailwind CSS 4. There is no backend: all game data ships as JSON in the repo.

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
| `npm run lint` | Type-check with `tsc --noEmit` |
| `npm run clean` | Delete `dist/` |

## Project layout

- `src/utils/calculator.ts`: all damage, DPS and TDO math
- `src/data/pokemon.json`, `src/data/moves.json`: base stats, typings and move data
- `src/components/`: the UI panels (attacker, defender, team, rankings, results)
- `src/i18n/translations.ts`: UI strings

## Notes

The DPS model is a work in progress. Known gaps include an approximate CP multiplier table, weather applied as a flat multiplier instead of per move type, and some move ids referenced by Pokémon that are missing from `moves.json`.
