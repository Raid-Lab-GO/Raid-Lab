export const engineeringStringsPT = {
  title: 'Por dentro do Raid Lab',
  description: 'Como o Raid Lab mantém os dados reproduzíveis, os cálculos testáveis e a interface responsiva.',
  flowTitle: 'Dos dados do jogo à simulação',
  flow: [
    {
      title: 'Validar os dados de entrada',
      text: 'Os scripts atualizam os snapshots do Game Master e verificam IDs, referências de ataques e datas. O snapshot salvo permite reproduzir o build offline.',
    },
    {
      title: 'Calcular no motor de batalha',
      text: 'O motor TypeScript usa as mesmas regras de dano e eficácia de tipos no simulador, nos testes e nas páginas estáticas.',
    },
    {
      title: 'Renderizar conforme a tarefa',
      text: 'O Astro gera a Pokédex e as páginas de referência em HTML. Os controles interativos usam ilhas React. Um Web Worker calcula o ranking de atacantes fora da thread principal da página.',
    },
  ],
  tradeoffsTitle: 'Decisões de projeto',
  tradeoffs: [
    {
      title: 'O resultado do build cresce com a Pokédex',
      text: 'Pré-renderizar os dois idiomas gera milhares de arquivos. Ao abrir a ficha de uma espécie, o visitante não precisa carregar toda a base do jogo.',
    },
    {
      title: 'As limitações do modelo ficam visíveis',
      text: 'As estimativas de dano e de Batalhas Max mostram as premissas. As medições dos chefes podem mudar entre eventos, então o resultado vale para o cenário escolhido.',
    },
    {
      title: 'Os dados privados ficam no navegador',
      text: 'Importações do Poke Genie e capturas do IV Vision são processadas localmente. As configurações de reide compartilhadas usam o fragmento da URL.',
    },
  ],
  validationTitle: 'Como verificamos as mudanças',
  validation:
    'O repositório verifica dependências entre pacotes, tipos, formatação, regressões numéricas e cobertura antes de gerar o site. Os testes no Chromium percorrem rotas interativas sob a política de conteúdo de produção.',
  methodology: 'Ler o modelo de dano',
  source: 'Ver o código-fonte',
  ci: 'Ver as execuções do CI',
} as const;
