# Raid Lab

[![CI](https://github.com/hiagoyanes/raid-lab/actions/workflows/ci.yml/badge.svg)](https://github.com/hiagoyanes/raid-lab/actions/workflows/ci.yml)
[![Licença: MIT](https://img.shields.io/badge/c%C3%B3digo-MIT-blue.svg)](LICENSE)

**[Abrir o Raid Lab: raid-lab.pages.dev](https://raid-lab.pages.dev/)** · [Read in English](README.md)

Ecossistema bilíngue (`pt-BR` oficial do jogo e `en`), gratuito e sem anúncios para Pokémon GO: **Simulador de DPS/TDO de Reides**, **Top Counters em Web Worker**, **Pokédex Estática Zero-JS (`1.754` espécies por idioma)**, **Catálogo de Ataques & Tabela de Tipos** e **Bancada de Ferramentas** (**Rank PvP**, **Strings de Busca Oficiais**, **Calculadora de Poeira Estelar/Doces** e leitor local **IV Vision**).

![O simulador do Raid Lab: Mega Rayquaza contra Giratina (Origem)](docs/images/desktop.webp)

## Sobre o Projeto

O Raid Lab é um projeto pessoal de estudo e portfólio de engenharia de software assistida por IA. Ele **não tem fins comerciais**: é 100% gratuito, sem anúncios, sem paywalls, sem cadastro obrigatório e sem cookies de rastreamento. É um projeto de fã não oficial, sem vínculo nem endosso da Niantic, Nintendo, Creatures, GAME FREAK ou The Pokémon Company.

## Recursos Entregues

- **Simulador de Reides (`/pt/raids`, `/en/raids`):** DPS, TDO, tempo estimado para vencer e treinadores recomendados (melhor, média e pior caso de ataques do chefe), clima, Megaevolução/Primitivo, amizade, Poder de Grupo, Reides Sombrosas, esquiva e níveis até Nível 7 (Super Mega); aba **Time** com importação local de CSV do Poke Genie (incluindo 2º Ataque Carregado); **Ranking de Ataques**; **Comparação lado a lado**; e aba transparente **"Como calculamos"**.
- **Top Counters:** Ranqueamento fora da *main thread* (Web Worker) por DPS, TDO ou nota equilibrada (`ER`) nos níveis 40 ou 50.
- **Pokédex, Ataques e Tipos (`/pt/dex`, `/pt/moves`, `/pt/types`):** 1.754 páginas estáticas por idioma (`0 KB` de JSON de jogo enviado ao navegador) com tabelas de PC 100% IV, eficácia defensiva, nomes oficiais de ataques em português extraídos do APK (`moves-pt.json`), selos de ataques Legado e links diretos de 1 clique para simular contra o chefe.
- **Ferramentas (`/pt/tools`):** Rank PvP nas 4.096 combinações de IV (Grande, Ultra e Mestra), Gerador de Strings de Busca nos termos oficiais `pt-BR`/`en`, Calculadora de Poeira Estelar/Doces/Doces GG e leitor local de barras de avaliação **IV Vision (Beta)** via Canvas (suas capturas nunca saem do navegador).

<p align="center"><img src="docs/images/counters.webp" alt="Ranking de Top Counters contra Giratina (Origem)" width="70%"> <img src="docs/images/mobile.webp" alt="O simulador no celular" width="24%"></p>

## Arquitetura e Tecnologias

Monorepo `pnpm` *static-first* hospedado gratuitamente no **Cloudflare Pages** (`apps/web` com Astro 6 + React 19 Islands + Tailwind CSS 4; pacotes `@raid-lab/{data,engine,i18n,ui}` com grafo acíclico validado mecanicamente por `scripts/check-architecture.mjs`), TypeScript 7 (`strict`), `oxlint`, Prettier, Vitest com piso de `>= 95%` de cobertura de linhas no motor/estado e testes E2E com Playwright.

## Como Rodar Localmente

Requer **Node.js 22+** (`.node-version`) e **pnpm 10+** (`corepack enable`).

```bash
pnpm install --frozen-lockfile
pnpm run dev      # http://localhost:4321
```

Antes de abrir um PR, execute `pnpm run check` e `pnpm run test:e2e`. A lista completa de scripts e arquitetura está no [README em inglês](README.md#canonical-cli-scripts) e em [docs/PROJECT.md](docs/PROJECT.md). Para remover o projeto localmente, basta apagar a pasta clonada (e opcionalmente limpar as chaves `raidlab_*` no `localStorage` do navegador).

## Limitações Conhecidas e Feedback

HP e CPM dos chefes de reide e a taxa de recarga do Poder de Grupo não constam no Game Master público e usam estimativas medidas pela comunidade documentadas em [docs/dps-model.md](docs/dps-model.md) — use os tempos como referência comparativa entre counters.

Reporte divergências ou sugestões em [GitHub Issues](https://github.com/hiagoyanes/raid-lab/issues/new/choose). Por privacidade, **nunca** anexe exportações CSV pessoais completas do Poke Genie nem tokens em issues públicas; compartilhe apenas o link `#s=` da simulação.

## Autor e Licença

Criado por Hiago Yanes ([@hiagoyanes](https://github.com/hiagoyanes)) como projeto de estudo e portfólio. Código-fonte sob [Licença MIT](LICENSE); nomes, dados, ícones e artes de Pokémon e Pokémon GO pertencem à Niantic, Nintendo, Creatures, GAME FREAK e The Pokémon Company.
