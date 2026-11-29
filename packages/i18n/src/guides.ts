export const GUIDE_STRINGS = {
  pt: {
    title: 'Guias de Pokémon GO',
    description: 'Calcule o custo de fortalecer um Pokémon e monte filtros para a sua coleção.',
    powerUp: {
      title: 'Quanto custa fortalecer um Pokémon?',
      intro:
        'Para planejar um fortalecimento, compare o nível atual com o nível que você quer atingir. Cada fortalecimento aumenta o nível em meio ponto.',
      example: 'Exemplo com um Pokémon comum do nível 39 ao 41',
      resources: ['Poeira Estelar', 'Doce', 'Doce GG'],
      note: 'Neste exemplo, os dois primeiros fortalecimentos usam Doce. A partir do nível 40, os dois seguintes usam Doce GG. Na ferramenta, selecione a variante do seu Pokémon para ver o custo correspondente.',
    },
    search: {
      title: 'Como combinar filtros na coleção',
      intro:
        'Para encontrar Pokémon Sombrosos de três estrelas dos tipos Fogo ou Gelo, cole a sequência a seguir na busca da sua coleção.',
      note: 'O & exige que as condições sejam atendidas juntas. A vírgula entre os tipos aceita Fogo ou Gelo. Veja os resultados no jogo antes de fazer alterações na coleção.',
    },
    openTools: 'Abrir ferramentas',
  },
  en: {
    title: 'Pokémon GO guides',
    description: 'Calculate the cost of powering up a Pokémon and build filters for your collection.',
    powerUp: {
      title: 'How much does it cost to power up a Pokémon?',
      intro:
        'To plan a power-up, compare the current level with the level you want to reach. Each power-up raises the level by half a point.',
      example: 'Example for a regular Pokémon from level 39 to 41',
      resources: ['Stardust', 'Candy', 'Candy XL'],
      note: 'In this example, the first two power-ups use Candy. From level 40, the next two use Candy XL. Select your Pokémon’s variant in the calculator to see its cost.',
    },
    search: {
      title: 'How to combine collection filters',
      intro:
        'To find three-star Shadow Pokémon that are Fire or Ice type, paste the following string into your collection search.',
      note: 'The & requires the conditions to match together. The comma between the types accepts Fire or Ice. Check the results in-game before making changes to your collection.',
    },
    openTools: 'Open tools',
  },
} as const;
