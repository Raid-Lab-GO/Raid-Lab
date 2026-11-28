# Maintaining Raid Lab

Notes for whoever runs the repository: deploy, analytics, automation and the Google AI Studio sync. How to develop and test is in the [README](../README.md) and [AGENTS.md](../AGENTS.md).

## Deploy

`.github/workflows/deploy.yml` runs `npm run check` (lint, format check, tests, build) and publishes the build to GitHub Pages on every push to `main`. Enable it once under **Settings > Pages > Source: GitHub Actions**. The live site is https://raid-lab-go.github.io/.

The workflow reads the Pages base path and passes it as `VITE_BASE`, so the build works both at the domain root (`<owner>.github.io` repo or custom domain) and under a `/<repo>/` subpath.

The fonts (Plus Jakarta Sans, JetBrains Mono) and the Pokémon icons ship with the site, so a visit makes no requests to Google Fonts. Only the 87 Pokémon without a game icon load one from Pokémon Showdown.

## Automation

- **CI** (`.github/workflows/ci.yml`): runs `npm run check` on every pull request.
- **Dependabot** (`.github/dependabot.yml`): opens grouped npm and Actions updates every week.
- **Game data refresh** (`.github/workflows/data-refresh.yml`): every Monday it runs `npm run data` and opens a pull request on `automation/game-data` when the game master changed. It needs **Settings > Actions > General > Allow GitHub Actions to create and approve pull requests**.

## Analytics

The site uses [Umami Cloud](https://umami.is/) for cookieless, aggregate visit counts (see `public/privacidade.html`). There are no ads, no cookies and no personal data.

The build only adds the Umami script when the `UMAMI_WEBSITE_ID` environment variable is set; `deploy.yml` sets it to this site's ID, `bd5bb00e-6766-4c2d-9c30-8ce7be6ff1bf` (public: it ships in every page), and a repository variable of the same name overrides it (**Settings > Secrets and variables > Actions > Variables**). Local builds and AI Studio send nothing, and the script's `data-domains` keeps any other host, such as a fork's Pages site, from being counted.

Tag links you share with UTM parameters, for example `?utm_source=reddit_br&utm_medium=social&utm_campaign=lancamento-2026-12`, so visits can be compared by channel.

## Working with Google AI Studio

The project started as an app generated in [Google AI Studio](https://aistudio.google.com/) (Build mode). Keep `metadata.json`, the `DISABLE_HMR` switch and the `copy-unbundled-src-assets` plugin in `vite.config.ts` so the app keeps working there.

AI Studio has a two-way GitHub sync. To bring the code from `main` back into the AI Studio app:

- **If the app is already connected to this repository:** open the app in AI Studio, open settings (⚙️) in the top toolbar, go to the **GitHub** tab and pull.
- **If it isn't connected:** on the [Build page](https://ai.studio/build), click **+** in the prompt box, choose **Import from GitHub**, and pick this repository. This creates a new AI Studio app from `main`.

When AI Studio offers to **force push** after an import, check what it changed first. A force push replaces the history on GitHub with AI Studio's version, and AI Studio may rewrite files to make the app build there (for example re-adding dependencies that were removed on purpose). Prefer pulling, and push changes made in AI Studio as normal commits.
