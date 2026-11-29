# AGENTS.md

Rules for AI coding agents working on Raid Lab (people can follow them too). Keep this file short; details live in README.md and docs/ (maintainer notes in `docs/maintaining.md`).

## What this is

- Raid Lab Pokémon GO ecosystem monorepo (`pnpm` workspaces). Astro + React 19 Islands + Tailwind 4 (`apps/web`), TypeScript 7 strict. Deployed free on Cloudflare Pages (`raid-lab.pages.dev`).
- Shared packages: `@raid-lab/data` (game master, PvPoke, APK pt-BR move names, sprites, snapshots), `@raid-lab/engine` (pure battle math), `@raid-lab/i18n` (pt-BR official game terms + English), `@raid-lab/ui` (Apple Frosted Glass design system).
- UI text is pt-BR and English (`packages/i18n/src/strings.pt.ts`, `strings.en.ts`). Add every new string in both languages, using the game's own pt-BR terms.

## Commands

- Install: `pnpm install --frozen-lockfile`
- Everything CI runs: `pnpm run check` (lint, format check, tests with coverage, Astro build) and `pnpm run test:e2e` (Playwright smoke tests). Run them before every commit.
- Type-check and lint (tsc + oxlint): `pnpm run lint`. Tests: `pnpm test`. Coverage: `pnpm run test:coverage`. Format: `pnpm run format`.
- Regenerate game data: `pnpm run data` (needs internet; `node packages/data/scripts/build-data.mjs --offline` rebuilds from snapshots).

## Where things go

- Battle math lives only in `packages/engine/src/`, one concern per file. Components call `@raid-lab/engine`; they never compute damage, DPS or multipliers themselves.
- Browser storage and URL state go through `apps/web/src/state/` (`persistence.ts`, `topCountersPrefs.ts`). Every read must survive blocked storage.
- Never edit `packages/data/src/*.json` by hand. Change `packages/data/scripts/build-data.mjs` and run `pnpm run data`.
- The same for icons: `apps/web/public/sprites/` and `packages/data/src/sprites.json` come from `pnpm run sprites`.
- `packages/data/snapshots/` is the committed copy of the game master, PvPoke and pt-BR APK texts, the fallback when a source is down. Don't edit it by hand.

## Memory and decisions

- Read the files in `docs/decisions/` that cover what you're changing before you start (UI rules, official pt-BR terms, data sources, security, scope). Hiago's UI rules in short: no captions, explanations go in an "i" tip.
- When a decision, preference or constraint changes, update its file in `docs/decisions/` in the same PR. Don't keep it only in your own agent memory.
- Session memory across agents (Claude Code, Antigravity, Codex) is ai-memory on the developer's machine; see `docs/ai-memory.md`. `.ai-memory.toml` configures it; don't put URLs or tokens there.
- Hiago writes in Portuguese: reply to him in Portuguese. Code, comments, docs and commit messages stay in English.

## Code rules

- Keep files under 500 lines (aim for 200 to 300) and functions short. Split by responsibility when a file grows.
- Use specific, greppable names (`rankTopCounters`, `TopCounterRow`), not `data`, `handler`, `utils`, `Manager`.
- No `any`. Type every exported function's parameters and return value.
- Prefer early returns over nested `if`s.
- Comments say why, not what. Cite the source of every game constant (game master key, or "community-measured"). Don't delete existing comments that explain a number.
- When a game constant or formula changes, update `docs/dps-model.md` and `src/i18n/method.ts` in the same commit.
- Formatting is Prettier's job (`npm run format`). Don't hand-format.

## Tests

- Every new engine or state function gets a test in a `*.test.ts` next to it. Every bug fix gets a regression test.
- Coverage of `src/engine/` and `src/state/` must stay above the floor in `vitest.config.ts` (95% lines). Don't lower it.
- Use named fakes for browser APIs (see `FakeStorage` and `FakeWindow` in `src/state/testFakes.ts`), not inline stubs.
- Pin numbers against a known source (game master, a known matchup) instead of snapshotting whatever the code returns.

## Git

- Work on a branch and open a pull request. Never push to `main`, never force-push or rewrite history on shared branches.
- Small commits with a message that says what changed and why. Stage files by name; don't commit `dist/`, `coverage/` or `.env*`.
