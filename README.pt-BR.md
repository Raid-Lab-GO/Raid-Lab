# Raid Lab

[![CI](https://github.com/Raid-Lab-GO/raid-lab-go.github.io/actions/workflows/ci.yml/badge.svg)](https://github.com/Raid-Lab-GO/raid-lab-go.github.io/actions/workflows/ci.yml)
[![Deploy](https://github.com/Raid-Lab-GO/raid-lab-go.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/Raid-Lab-GO/raid-lab-go.github.io/actions/workflows/deploy.yml)
[![Licença: MIT](https://img.shields.io/badge/c%C3%B3digo-MIT-blue.svg)](LICENSE)

**[Abrir o app: raid-lab-go.github.io](https://raid-lab-go.github.io/)** · [Read in English](README.md)

Calculadora de DPS e simulador de batalhas de reides de Pokémon GO. Escolha um atacante e um chefe de reide para ver DPS, TDO e quantos treinadores são necessários, ranquear os melhores counters e conjuntos de ataques, e considerar clima, Megaevolução, amizade, Poder de Grupo e esquiva. A interface está em português e inglês.

![O simulador do Raid Lab: Mega Rayquaza contra Giratina (Origem)](docs/images/desktop.webp)

## Sobre o projeto

O Raid Lab é um projeto pessoal de estudo e portfólio. Ele **não tem fins comerciais**: é gratuito, sem anúncios, sem contas, sem recursos pagos e sem cookies de rastreamento. É um projeto de fã não oficial, sem vínculo com Niantic, Nintendo, Creatures, Game Freak ou The Pokémon Company, nem endossado por elas.

O objetivo é praticar a construção de um produto front-end real e testado, do começo ao fim: modelar a matemática de batalha de um jogo a partir de dados primários, manter essa matemática separada da interface e coberta por testes, publicar um site estático rápido com CI/CD e escrever documentação que explica cada número.

## Recursos

- **Simulador:** DPS, TDO, tempo estimado para vencer e treinadores necessários para um atacante contra um chefe, com melhor, média e pior caso sobre todos os ataques do chefe.
- **Top Counters:** todos os Pokémon ranqueados contra o chefe por DPS, TDO ou uma nota equilibrada, com filtros para Mega, Sombroso, ataques legados e Pokémon não lançados, no nível 40 ou 50.
- **Abas Time, Ataques e Comparar:** monte um grupo de reide, ranqueie os conjuntos de ataques de um Pokémon e compare atacantes lado a lado.
- **Modificadores:** clima, Megaevolução e Primitivo, amizade, Poder de Grupo, esquiva, reides Sombrosas e níveis de reide até o Nível 7 (Super Mega).
- **Aba "Como calculamos"**, que explica o modelo em linguagem simples, nos dois idiomas.
- As configurações ficam salvas no navegador e na URL, então uma simulação pode ser compartilhada por link. Temas claro e escuro, funciona no celular.

<p align="center"><img src="docs/images/counters.webp" alt="Ranking de Top Counters contra Giratina (Origem)" width="70%"> <img src="docs/images/mobile.webp" alt="O simulador no celular" width="24%"></p>

## Tecnologias

React 19, TypeScript 7 (strict), Vite 8, Tailwind CSS 4, Vitest com cobertura V8, oxlint, Prettier, GitHub Actions e GitHub Pages. Sem backend e sem chamadas de API em tempo de execução: os dados do jogo vão em JSON, gerados a partir do game master de Pokémon GO.

## Decisões técnicas

- **Sem backend.** Todos os dados são públicos e mudam mais ou menos uma vez por semana, então são gerados no build e publicados como JSON estático. Hospedar não custa nada e funciona em qualquer host estático.
- **Matemática de batalha isolada em `src/engine/`.** Os componentes montam um `BattleConfig` e pedem o resultado ao engine; eles nunca calculam dano. Cada arquivo cuida de uma coisa (atributos, tabela de tipos, modificadores, modelo de batalha, rankings), então cada parte pode ser testada sozinha.
- **Números presos a fontes, não a snapshots.** Os testes comparam resultados com o game master e com confrontos conhecidos. Toda constante do jogo no código cita de onde vem, e o que o script de dados precisou estimar fica registrado em `src/data/data-notes.json`.
- **Dados gerados, nunca editados à mão.** `scripts/build-data.mjs` recria os dados de Pokémon e ataques a partir do game master e do PvPoke, e um workflow semanal abre um pull request quando o jogo muda.
- **Transparência sobre incertezas.** HP e CPM dos chefes e a taxa de carga do Poder de Grupo não são públicos. A documentação e o app dizem quais valores são medidos pela comunidade ou estimados, então os resultados servem para comparar counters, não como tempo exato de luta.
- **Portões de qualidade.** Um comando, `npm run check`, roda checagem de tipos, oxlint (incluindo as regras de hooks do React), Prettier, os testes com piso de cobertura (95% das linhas no engine e no código de estado) e o build. O CI e o deploy rodam esse mesmo comando.
- **oxlint em vez de ESLint.** O `typescript-eslint` ainda não suporta o TypeScript 7; o oxlint suporta e roda em milissegundos.
- **Desempenho.** Ranquear todos os Pokémon é o trabalho mais pesado, então a aba Top Counters usa `useDeferredValue` e só recalcula quando muda algo que afeta o chefe. Fontes e ícones vêm do próprio site, então uma visita não faz requisições a terceiros, exceto alguns ícones que faltam.

## Como foi construído

A primeira versão foi gerada no [Google AI Studio](https://aistudio.google.com/). Desde então o projeto é desenvolvido com agentes de IA trabalhando por pull requests, seguindo as regras do [AGENTS.md](AGENTS.md): mudanças pequenas e revisadas, testes para toda mudança no engine e toda correção de bug, e as mesmas checagens no CI. Parte do estudo é aprender a dirigir e revisar esse trabalho: definir a arquitetura, conferir os números com as fontes e decidir o que vai para o ar.

## Como rodar

Requer Node.js 20.19+ ou 22.12+.

```bash
npm ci
npm run dev      # http://localhost:3000
```

Antes de enviar uma mudança, rode `npm run check`. Os demais comandos (`npm test`, `npm run data`, `npm run sprites` e outros) estão descritos no [README em inglês](README.md#scripts).

## Documentação

A documentação técnica está em inglês:

- [docs/dps-model.md](docs/dps-model.md): o modelo de batalha, cada multiplicador e as lacunas conhecidas
- [docs/data.md](docs/data.md): de onde vêm os dados e ícones do jogo, e o que o script de dados estima
- [docs/maintaining.md](docs/maintaining.md): deploy, automações, analytics e a sincronização com o Google AI Studio
- [AGENTS.md](AGENTS.md): regras de código para contribuidores e agentes de IA

No app, a aba "Como calculamos" explica o modelo em português.

## Feedback

Informe um número errado ou sugira um recurso em [Issues](../../issues/new/choose). O modelo "Resultado errado" pede o atacante, o chefe, o que o Raid Lab mostrou e o que você esperava, com uma fonte.

## Autor

Feito por Hiago Yanes ([@hiagoyanes](https://github.com/hiagoyanes)) como projeto de estudo e portfólio.

## Licença e aviso

O código-fonte está sob a [Licença MIT](LICENSE). A MIT cobre apenas o código. Nomes de Pokémon e Pokémon GO, dados do jogo, ícones e artes são marcas e direitos autorais de Niantic, Nintendo, Creatures, Game Freak e The Pokémon Company; são usados aqui em um projeto de fã sem fins comerciais e não estão licenciados sob a MIT.
