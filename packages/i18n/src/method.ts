import type { Locale } from './translations';

export interface MethodSection {
  title: string;
  paragraphs: string[];
  formula?: string;
}

// "How we calculate" page. Numbers here must match packages/engine/src/ (battleModel.ts, raidTiers.ts, modifiers.ts).
export const METHOD: Record<Locale, { title: string; intro: string; sections: MethodSection[]; sourcesTitle: string }> =
  {
    pt: {
      title: 'Como calculamos',
      intro:
        'O Raid Lab estima quanto dano um atacante causa por segundo (DPS), quanto dano total ele causa antes de desmaiar (TDO) e quantos treinadores são necessários. Os números saem do game master do Pokémon GO; o que não está lá vem de medições da comunidade e está marcado abaixo.',
      sourcesTitle: 'Fontes',
      sections: [
        {
          title: 'Dano por ataque',
          formula: 'dano = ⌊0,5 × poder × ATK ÷ DEF × multiplicadores⌋ + 1',
          paragraphs: [
            'ATK e DEF já incluem o multiplicador de CP do nível (tabela completa de 1 a 51, com meios níveis). O chefe usa IVs 15/15/15 e o multiplicador do nível da reide.',
            'Multiplicadores: STAB 1,2×; eficácia de tipo (1,6× ou 0,625× por tipo); clima 1,2× só para os tipos que o clima favorece (vale para o chefe também); amizade de 1,03× a 1,12×; Mega 1,3× no mesmo tipo e 1,1× nos demais; Sombroso 1,2× de ataque e 0,833× de defesa.',
          ],
        },
        {
          title: 'Energia e DPS',
          paragraphs: [
            'O atacante ganha energia com os Ataques Ágeis e com o dano recebido (0,5 de energia por PS perdido). A energia que sobra passa para o próximo carregado, então o DPS é uma média contínua, sem ciclos inteiros.',
            'Se você escolher esquivar, cada carregado do chefe causa 75% menos dano, mas custa 0,5s sem atacar.',
            'Poder de Grupo é tratado como a fração dos carregados que saem dobrados. "Todos" é o teto otimista; a taxa real depende do tamanho do grupo e não é pública.',
          ],
        },
        {
          title: 'O chefe',
          paragraphs: [
            'Depois de cada ataque o Chefe espera de 1,5s a 2,5s (2s em média). Ele usa o carregado metade das vezes, porque passa a reide inteira com energia sobrando.',
            'Os rankings (Top Counters e Ataques) usam os ataques do Chefe escolhidos no Simulador. A barra de tempo do Simulador marca o melhor caso, a média e o pior caso entre todos os conjuntos de ataques do Chefe. Ataques de MT Elite ficam de fora dos conjuntos do Chefe.',
          ],
        },
        {
          title: 'Tempo e treinadores',
          paragraphs: [
            'Tempo solo = PS do chefe ÷ DPS, mais 1s de troca a cada desmaio e 10s para voltar ao lobby a cada 6 desmaios.',
            'Limite: 180s nas reides N1 e N3, 300s nas demais. Treinadores recomendados é o menor grupo de treinadores iguais a você em que cada um termina sua parte antes do limite.',
          ],
        },
        {
          title: 'Números da comunidade',
          paragraphs: [
            'PS e multiplicador dos chefes não estão no game master: N1 600 PS, N3 3.600, Mega (N4) 9.000, N5 15.000, Mega Lendária/Primitiva 22.500. O PS de 25.000 da Super Mega (N7) ainda não foi confirmado.',
            'O tempo para voltar ao lobby (10s) também é uma estimativa.',
          ],
        },
      ],
    },
    en: {
      title: 'How we calculate',
      intro:
        'Raid Lab estimates how much damage an attacker deals per second (DPS), how much it deals before fainting (TDO) and how many trainers you need. Numbers come from the Pokémon GO game master; anything that is not there comes from community measurements and is flagged below.',
      sourcesTitle: 'Sources',
      sections: [
        {
          title: 'Damage per hit',
          formula: 'damage = ⌊0.5 × power × ATK ÷ DEF × multipliers⌋ + 1',
          paragraphs: [
            'ATK and DEF include the CP multiplier for the level (full table from 1 to 51, half levels included). The boss uses 15/15/15 IVs and the raid tier multiplier.',
            'Multipliers: STAB 1.2×; type effectiveness (1.6× or 0.625× per type); weather 1.2× only for the types it boosts (bosses too); friendship 1.03× to 1.12×; Mega 1.3× same type and 1.1× otherwise; Shadow 1.2× attack and 0.833× defense.',
          ],
        },
        {
          title: 'Energy and DPS',
          paragraphs: [
            'The attacker gains energy from fast moves and from damage taken (0.5 energy per HP lost). Leftover energy carries over, so DPS is a continuous average rather than whole cycles.',
            'If you dodge, each boss charged move deals 75% less damage but costs 0.5s of attack time.',
            'Party Power is the share of charged moves that land doubled. "All" is the optimistic ceiling; the real rate depends on party size and is not public.',
          ],
        },
        {
          title: 'The boss',
          paragraphs: [
            'After each move the boss waits 1.5s to 2.5s (2s on average). It uses its charged move half the time, since it has spare energy all raid long.',
            'Rankings (Top Counters and Movesets) use the boss moves picked in the Simulator. The Simulator time bar marks the best case, the average and the worst case across every boss moveset. Elite TM moves are left out of boss movesets.',
          ],
        },
        {
          title: 'Time and trainers',
          paragraphs: [
            'Solo time = boss HP ÷ DPS, plus a 1s swap after each faint and 10s to rejoin the lobby every 6 faints.',
            'Timer: 180s for T1 and T3 raids, 300s for the rest. Recommended trainers is the smallest group of trainers like you where each finishes their share before the timer.',
          ],
        },
        {
          title: 'Community numbers',
          paragraphs: [
            'Boss HP and multipliers are not in the game master: T1 600 HP, T3 3,600, Mega (T4) 9,000, T5 15,000, Mega Legendary/Primal 22,500. The 25,000 HP for Super Mega (T7) is not confirmed yet.',
            'The 10s relobby time is also an estimate.',
          ],
        },
      ],
    },
  };

export const METHOD_SOURCES: { label: string; url: string }[] = [
  { label: 'Game master (alexelgt/game_masters)', url: 'https://github.com/alexelgt/game_masters' },
  { label: 'PvPoke game master (released / legacy moves)', url: 'https://github.com/pvpoke/pvpoke' },
  { label: 'Pokémon GO Wiki: Raid Battle', url: 'https://pokemongo.fandom.com/wiki/Raid_Battle' },
];

export const MAX_METHOD_SOURCE = 'https://github.com/MocTalox/Max-Battle-Tests#max-battles-boss-stats-values';

export const MAX_SUPPORT_SOURCE = 'https://www.reddit.com/r/TheSilphRoad/comments/1nmx8fb/';
