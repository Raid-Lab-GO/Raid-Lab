import type { PokemonType, RaidTier, WeatherCondition } from '../types/pokemon';

export type Locale = 'pt' | 'en';

export const TYPE_NAMES: Record<Locale, Record<PokemonType, string>> = {
  pt: {
    Normal: 'Normal',
    Fire: 'Fogo',
    Water: 'Água',
    Grass: 'Planta',
    Electric: 'Elétrico',
    Ice: 'Gelo',
    Fighting: 'Lutador',
    Poison: 'Venenoso',
    Ground: 'Terrestre',
    Flying: 'Voador',
    Psychic: 'Psíquico',
    Bug: 'Inseto',
    Rock: 'Pedra',
    Ghost: 'Fantasma',
    Dragon: 'Dragão',
    Dark: 'Sombrio',
    Steel: 'Aço',
    Fairy: 'Fada',
  },
  en: {
    Normal: 'Normal',
    Fire: 'Fire',
    Water: 'Water',
    Grass: 'Grass',
    Electric: 'Electric',
    Ice: 'Ice',
    Fighting: 'Fighting',
    Poison: 'Poison',
    Ground: 'Ground',
    Flying: 'Flying',
    Psychic: 'Psychic',
    Bug: 'Bug',
    Rock: 'Rock',
    Ghost: 'Ghost',
    Dragon: 'Dragon',
    Dark: 'Dark',
    Steel: 'Steel',
    Fairy: 'Fairy',
  },
};

export function localizePokemonName(name: string, locale: Locale): string {
  if (locale === 'en') return name;
  return name
    .replace(/\(Shadow\)/g, '(Sombroso)')
    .replace(/\(Primal\)/g, '(Primitivo)')
    .replace(/\(Origin\)/g, '(Origem)')
    .replace(/\(Altered\)/g, '(Alterada)')
    .replace(/\(Crowned Sword\)/g, '(Espada Coroada)')
    .replace(/\(Crowned Shield\)/g, '(Escudo Coroado)')
    .replace(/\(Dusk Mane\)/g, '(Juba Crepuscular)')
    .replace(/\(Dawn Wings\)/g, '(Asas Alvorada)')
    .replace(/\(Alolan\)/g, '(de Alola)')
    .replace(/\(Galarian\)/g, '(de Galar)')
    .replace(/\(Hisuian\)/g, '(de Hisui)')
    .replace(/\(Paldean\)/g, '(de Paldea)')
    .replace(/\(Incarnate\)/g, '(Encarnada)')
    .replace(/\(Therian\)/g, '(Teriomorfa)')
    .replace(/\(Armored\)/g, '(Blindado)');
}

export function getRaidTierLabel(
  tier: RaidTier,
  locale: Locale
): { name: string; short: string; hpLabel: string } {
  if (locale === 'pt') {
    switch (tier) {
      case '1':
        return { name: 'Reide Nível 1', short: 'N1', hpLabel: '600 PS' };
      case '3':
        return { name: 'Reide Nível 3', short: 'N3', hpLabel: '3.600 PS' };
      case '4':
        return { name: 'Mega Reide (N4)', short: 'N4', hpLabel: '9.000 PS' };
      case '5':
        return { name: 'Reide Lendária (N5)', short: 'N5', hpLabel: '15.000 PS' };
      case '6':
        return { name: 'Mega Lendária / Primitiva', short: 'N6', hpLabel: '22.500 PS' };
      case '7':
        return { name: 'Super Mega Reide (N7)', short: 'N7', hpLabel: '25.000 PS' };
      case 'custom':
        return { name: 'PS Personalizado', short: 'Livre', hpLabel: 'Personalizado' };
    }
  }
  switch (tier) {
    case '1':
      return { name: 'Tier 1 Raid', short: 'T1', hpLabel: '600 HP' };
    case '3':
      return { name: 'Tier 3 Raid', short: 'T3', hpLabel: '3,600 HP' };
    case '4':
      return { name: 'Mega Raid (T4)', short: 'T4', hpLabel: '9,000 HP' };
    case '5':
      return { name: 'Tier 5 Legendary', short: 'T5', hpLabel: '15,000 HP' };
    case '6':
      return { name: 'Mega Legendary / Primal', short: 'T6', hpLabel: '22,500 HP' };
    case '7':
      return { name: 'Super Mega Raid (T7)', short: 'T7', hpLabel: '25,000 HP' };
    case 'custom':
      return { name: 'Custom HP', short: 'Custom', hpLabel: 'Custom' };
  }
}

export function formatLocalizedEffectiveness(
  eff: number,
  locale: Locale
): { label: string; tone: 'super' | 'neutral' | 'resist' } {
  if (locale === 'pt') {
    if (eff >= 2.5) return { label: '2.56× Super eficaz', tone: 'super' };
    if (eff >= 1.5) return { label: '1.6× Super eficaz', tone: 'super' };
    if (eff <= 0.45) return { label: '0.39× Resiste (2×)', tone: 'resist' };
    if (eff <= 0.7) return { label: '0.625× Não muito eficaz', tone: 'resist' };
    return { label: '1.0× Neutro', tone: 'neutral' };
  }
  if (eff >= 2.5) return { label: '2.56× Super Effective', tone: 'super' };
  if (eff >= 1.5) return { label: '1.6× Super Effective', tone: 'super' };
  if (eff <= 0.45) return { label: '0.39× Double Resisted', tone: 'resist' };
  if (eff <= 0.7) return { label: '0.625× Not Very Effective', tone: 'resist' };
  return { label: '1.0× Neutral', tone: 'neutral' };
}

export const TRANSLATIONS = {
  pt: {
    appTitle: 'Calculadora de DPS para Reides',
    navSimulator: 'Simulador',
    navTopCounters: 'Top Counters',
    navTeam: 'Time',
    navMovesets: 'Golpes',
    navCompare: 'Comparar',
    navTopCountersShort: 'Counters',
    navMethod: 'Como calculamos',
    navMethodShort: 'Método',
    copyLinkTooltip: 'Copiar link desta simulação',
    linkCopied: 'Link copiado',
    soloOk: 'Dá para fazer solo',
    swapTooltip: 'Inverter Atacante e Chefe',
    resetTooltip: 'Restaurar padrão',
    lightModeTooltip: 'Ativar modo claro',
    darkModeTooltip: 'Ativar modo escuro',
    langToggleTooltip: 'Mudar idioma para Inglês',

    // Stats / units
    cp: 'PC',
    hp: 'PS',
    atkShort: 'ATQ',
    defShort: 'DEF',
    staShort: 'PS',
    lvShort: 'Nv',
    pwrShort: 'pod',
    dmgShort: 'dano',
    numberLocale: 'pt-BR',

    // Attacker
    attackerTitle: 'Atacante',
    searchAttacker: 'Buscar atacante (Zacian, Mega Rayquaza...)',
    levelLabel: 'Nível',
    levelAria: 'Nível numérico',
    ivsLabel: 'IVs (0–15)',
    setHundo: '15/15/15',
    atkIv: 'ATQ',
    defIv: 'DEF',
    staIv: 'PS',
    fastAttack: 'Ataque Ágil',
    chargedAttack: 'Ataque Carregado',
    shadowTitle: 'Bônus Sombroso',
    shadowDesc: '1.2× Ataque · 0.833× Defesa',
    unreleased: 'Não lançado',
    saveToTeamBtn: 'Salvar no Time',
    savedToTeamBtn: 'Salvo no Time',

    // Defender
    defenderTitle: 'Chefe de Reide',
    searchDefender: 'Buscar Chefe (Giratina, Mewtwo, Kyogre...)',
    changeBossButton: 'Trocar Chefe de Reide',
    bossFastAttack: 'Ataque Ágil do Chefe',
    bossChargedAttack: 'Ataque Carregado do Chefe',
    raidTierLabel: 'Nível da Reide',
    customHpLabel: 'PS Personalizado',
    overrideTypesBtn: 'Alterar tipagem',
    overrideTypesActive: 'Tipagem alterada',
    resetTypesBtn: 'Restaurar',
    shadowRaidBtn: 'Reide Sombrosa',
    shadowRaidActive: 'Chefe Sombroso (+20% ATQ)',
    type1: 'Tipo 1',
    type2: 'Tipo 2',
    none: 'Nenhum',

    // Pickers
    all: 'Todos',
    pokemonMoves: 'Do Pokémon',
    allMoves: 'Todos',
    nativeTag: 'Nativo',
    filterMovesPlaceholder: 'Filtrar por nome ou tipo...',
    clearSearch: 'Limpar busca',
    noPokemonFound: 'Nenhum Pokémon encontrado.',
    noMoveFound: 'Nenhum ataque encontrado.',

    // Modifiers
    modifiersAria: 'Modificadores da Batalha',
    weatherBoost: 'Bônus de Clima',
    weatherNone: 'Nenhum',
    weatherNames: {
      none: 'Nenhum',
      sunny: 'Ensolarado',
      rainy: 'Chuvoso',
      partly_cloudy: 'Parcialmente nublado',
      cloudy: 'Nublado',
      windy: 'Ventania',
      snow: 'Neve',
      fog: 'Neblina',
    } as Record<WeatherCondition, string>,
    friendship: 'Amizade',
    friendshipNone: 'Nenhuma (1.0×)',
    friendshipGood: 'Boa Amizade (1.03×)',
    friendshipGreat: 'Grande Amizade (1.05×)',
    friendshipUltra: 'Ultra-amizade (1.07×)',
    friendshipBest: 'Amizade sem Igual (1.10×)',
    friendshipForever: 'Amigos para Sempre (1.12×)',
    megaAllyBoost: 'Bônus de Megaevolução',
    megaOff: 'Não',
    megaAllyNote: 'Megas atacantes já se impulsionam sozinhas (1.3× mesmo tipo, 1.1× demais).',
    partyPower: 'Poder de Grupo',
    energyFromDamageLabel: 'Energia por dano recebido',
    dodgeTimeLabel: 'Tempo gasto esquivando',
    filterOneMega: 'Só 1 Mega',
    filterOneMegaNote: 'Mostra só a melhor Mega/Primitiva: na raide só uma fica ativa por vez.',
    filterElite: 'Golpes legados',
    filterEliteNote: 'Inclui golpes de evento/MT Elite. Desligue para ver só o que dá para ensinar com MT comum.',
    eliteBadge: 'Elite',
    eliteMoveTooltip: 'Golpe legado: só com MT Elite ou de evento.',
    partyOff: 'Desligado',
    partyOneInThree: '1 em 3',
    partyOneInTwo: '1 em 2',
    partyOn: 'Todos',
    partyAllNote: 'Teto otimista: dobra todos os ataques carregados.',
    partyNote: 'Fração dos ataques carregados que saem dobrados. Depende do tamanho do grupo; a taxa exata não é pública.',
    dodgeNote: 'Esquivar reduz 75% do dano do carregado do chefe, mas custa 0,5s sem atacar.',
    bossMovesetMode: 'Golpes do chefe (rankings)',
    bossMovesetSelected: 'Os escolhidos',
    bossMovesetAverage: 'Média de todos',
    bossMovesetWorst: 'Pior caso',
    bossMovesetNote: 'Vale para Top Counters e ranking de Golpes. O Simulador usa sempre os golpes escolhidos.',
    adventureEffect: 'Efeito de Aventura',
    adventureNone: 'Nenhum',
    adventureBlade: 'Espada (+10% ATQ)',
    adventureBash: 'Escudo (+10% DEF)',
    adventureShort: 'Aventura',
    dodgeCharged: 'Esquivar Carregado',
    no: 'Não',
    yesDodge: 'Sim (0.25×)',

    // Results
    resultsEyebrow: 'Resultado da Simulação',
    soloYes: 'Solo possível',
    needsTrainers: (n: number) => `Requer ${n}+ treinadores`,
    pinToCompare: 'Comparar',
    pinnedToCompare: 'Salvo',
    dpsCycle: 'DPS (ciclo)',
    tdoLabel: 'TDO (Dano Total)',
    survives: (s: string) => `Sobrevive ${s}s`,
    timeToWin: 'Tempo p/ Vencer',
    withRelobby: (s: string) => `c/ trocas e retorno: ${s}s`,
    recommendedTrainers: 'Treinadores Rec.',
    inGroupOf: (t: string, n: number) => `~${t}s em grupo de ${n}`,
    raidClockLabel: 'Tempo solo vs limite da reide',
    weaknessesLabel: 'Fraquezas do Chefe',
    ttfLabel: 'Tempo até desmaiar (TTF)',
    dmgPerCycleLabel: 'Dano por ciclo',
    cycleTimeLabel: 'Tempo de ciclo',
    cycleFormula: (n: number) => `${n} ágil + 1 carreg.`,
    bossHpLabel: 'PS do Chefe',
    faintsSoloLabel: 'Desmaios (solo)',
    faintsTeamLabel: (n: number) => `Desmaios (grupo de ${n})`,
    totalRelobbyLabel: 'Tempo total c/ trocas e retorno',
    bossDpsLabel: 'DPS do Chefe',
    weatherShort: 'Clima',
    friendshipShort: 'Amizade',
    megaShort: 'Mega',
    partyShort: 'Grupo',
    dodgeShort: 'Esquiva',
    superMegaNoteTitle: 'Super Mega Reide (Nível 7):',
    superMegaNoteBody:
      'PS de 25.000 ainda não confirmado, + 7–10 escudos (cada treinador quebra 1 escudo com Ataque Carregado Mega). Os escudos não entram no cálculo: o tempo real será maior.',
    shadowRaidNoteTitle: 'Reide Sombrosa (Enfurecido):',
    shadowRaidNoteBody:
      'O Chefe Sombroso causa 20% mais dano e fica enfurecido perto de 60% de PS. São necessárias 8 Joias Purificadas (máx. 5 por treinador) para acalmá-lo.',

    // Ranking
    rankingEyebrow: 'Ranking de Ataques Nativos',
    rankingTitle: (atk: string, def: string) => `${atk} contra ${def}`,
    rankingSub: (n: number) => `${n} combinações · Clique para aplicar`,
    rankingEmpty: 'Este Pokémon não possui ataques nativos suficientes para gerar ranking.',
    colFast: 'Ataque Ágil',
    colCharged: 'Ataque Carregado',
    colBestPct: '% Melhor',
    colAction: 'Ação',
    active: 'Ativo',
    apply: 'Aplicar',

    // Compare
    compareEyebrow: 'Comparador de Cenários',
    compareTitle: 'Comparação lado a lado',
    saveCurrent: 'Salvar Simulação Atual',
    clearAll: 'Limpar Tudo',
    compareEmptyTitle: 'Nenhum cenário salvo ainda.',
    compareEmptyBody:
      'Salve a simulação atual para comparar atacantes, Sombroso vs Mega, ou o impacto de Poder de Grupo e Efeitos de Aventura.',
    colAttacker: 'Atacante',
    colMoveset: 'Ataques',
    colBossMods: 'Chefe e Modificadores',
    colTtwRelobby: 'TTW (Retorno)',
    colTrainers: 'Treinadores',
    colActions: 'Ações',
    bestDps: 'Melhor DPS',
    load: 'Carregar',
    removeScenario: 'Remover cenário',

    // Top Counters
    topCountersEyebrow: 'Melhores Counters para o Chefe',
    topCountersTitle: (boss: string) => `Top Counters contra ${boss}`,
    topCountersSub: (level: number, tier: string) =>
      `Calculado no Nv ${level} (15/15/15) · ${tier} · Modificadores ativos do Simulador`,
    topCountersLevelLabel: 'Nível',
    topCountersSortLabel: 'Ordenar por',
    sortDps: 'DPS',
    sortEr: 'ER (Equilíbrio)',
    sortTdo: 'TDO',
    filterMega: 'Mega / Primitivo',
    filterShadow: 'Sombroso',
    filterUnreleased: 'Não lançados',
    filterSearchPlaceholder: 'Filtrar counter por nome...',
    colCounter: 'Pokémon',
    colBestMoveset: 'Melhor Moveset',
    colEr: 'ER',
    useAsAttacker: 'Usar',
    addToTeamTooltip: 'Salvar no Time',
    addedToTeamTooltip: 'Salvo no Time',
    topCountersEmpty: 'Nenhum counter encontrado com os filtros selecionados.',
    showingTopCount: (n: number) => `Exibindo Top ${n} counters`,

    // Team
    teamEyebrow: 'Seu Time de Reide',
    teamTitle: 'Pokémon Salvos',
    teamSub: (count: number, boss: string, tier: string) =>
      `${count} salvos · Desempenho calculado contra ${boss} (${tier})`,
    teamSaveCurrentTitle: 'Salvar Atacante atual no Time',
    teamNicknamePlaceholder: 'Apelido opcional (ex: Ray 100%, Time Gelo...)',
    teamSaveButton: 'Salvar no Time',
    teamSavedToast: 'Salvo!',
    teamSortLabel: 'Ordenar',
    teamSortDps: 'Melhor DPS vs Chefe',
    teamSortCp: 'Maior PC',
    teamSortRecent: 'Recentes',
    teamEmptyTitle: 'Seu Time ainda está vazio.',
    teamEmptyBody:
      'Salve seus Pokémon com Nível, IVs, ataques e status Sombroso para carregá-los no Simulador com 1 clique e ver o DPS ao vivo contra qualquer Chefe.',
    teamLoadBtn: 'Carregar no Atacante',
    teamActiveInSim: 'No Simulador',
    teamDeleteTooltip: 'Remover do Time',
    teamClearAll: 'Limpar Time',
    teamVsBossLabel: (boss: string) => `vs ${boss}`,

    // Footer
    footerMeta: (pokemonCount: string, moveCount: number) =>
      `${pokemonCount} Pokémon · ${moveCount} ataques · Formas Mega, Primitiva e Coroada · Reide N7 Super Mega · Amigos para Sempre (+12%) · Efeitos de Aventura`,
    footerLegend:
      'Bônus de Megaevolução aplica 1.1× geral ou 1.3× no mesmo tipo · Poder de Grupo dobra o próximo Ataque Carregado · Efeitos de Aventura: Lâmina (+10% ATQ) ou Escudo (+10% DEF)',
  },
  en: {
    appTitle: 'Raid DPS Calculator',
    navSimulator: 'Simulator',
    navTopCounters: 'Top Counters',
    navTeam: 'Team',
    navMovesets: 'Movesets',
    navCompare: 'Compare',
    navTopCountersShort: 'Counters',
    navMethod: 'How we calculate',
    navMethodShort: 'Method',
    copyLinkTooltip: 'Copy a link to this simulation',
    linkCopied: 'Link copied',
    soloOk: 'Soloable',
    swapTooltip: 'Swap Attacker & Boss',
    resetTooltip: 'Reset defaults',
    lightModeTooltip: 'Switch to Light Mode',
    darkModeTooltip: 'Switch to Dark Mode',
    langToggleTooltip: 'Switch language to Portuguese',

    // Stats / units
    cp: 'CP',
    hp: 'HP',
    atkShort: 'ATK',
    defShort: 'DEF',
    staShort: 'HP',
    lvShort: 'Lv',
    pwrShort: 'pwr',
    dmgShort: 'dmg',
    numberLocale: 'en-US',

    // Attacker
    attackerTitle: 'Attacker',
    searchAttacker: 'Search attacker (Zacian, Mega Rayquaza...)',
    levelLabel: 'Level',
    levelAria: 'Numeric level',
    ivsLabel: 'IVs (0–15)',
    setHundo: '15/15/15',
    atkIv: 'ATK',
    defIv: 'DEF',
    staIv: 'HP',
    fastAttack: 'Fast Attack',
    chargedAttack: 'Charged Attack',
    shadowTitle: 'Shadow Bonus',
    shadowDesc: '1.2× Attack · 0.833× Defense',
    unreleased: 'Unreleased',
    saveToTeamBtn: 'Save to Team',
    savedToTeamBtn: 'Saved to Team',

    // Defender
    defenderTitle: 'Raid Boss',
    searchDefender: 'Search Boss (Giratina, Mewtwo, Kyogre...)',
    changeBossButton: 'Change Raid Boss',
    bossFastAttack: 'Boss Fast Attack',
    bossChargedAttack: 'Boss Charged Attack',
    raidTierLabel: 'Raid Tier',
    customHpLabel: 'Custom Boss HP',
    overrideTypesBtn: 'Override types',
    overrideTypesActive: 'Types overridden',
    resetTypesBtn: 'Reset',
    shadowRaidBtn: 'Shadow Raid',
    shadowRaidActive: 'Shadow Boss (+20% ATK)',
    type1: 'Type 1',
    type2: 'Type 2',
    none: 'None',

    // Pickers
    all: 'All',
    pokemonMoves: 'Learnset',
    allMoves: 'All Moves',
    nativeTag: 'Learnset',
    filterMovesPlaceholder: 'Filter by name or type...',
    clearSearch: 'Clear search',
    noPokemonFound: 'No Pokémon found.',
    noMoveFound: 'No attacks found.',

    // Modifiers
    modifiersAria: 'Battle Modifiers',
    weatherBoost: 'Weather Boost',
    weatherNone: 'None',
    weatherNames: {
      none: 'None',
      sunny: 'Sunny / Clear',
      rainy: 'Rainy',
      partly_cloudy: 'Partly Cloudy',
      cloudy: 'Cloudy',
      windy: 'Windy',
      snow: 'Snow',
      fog: 'Fog',
    } as Record<WeatherCondition, string>,
    friendship: 'Friendship',
    friendshipNone: 'None (1.0×)',
    friendshipGood: 'Good Friend (1.03×)',
    friendshipGreat: 'Great Friend (1.05×)',
    friendshipUltra: 'Ultra Friend (1.07×)',
    friendshipBest: 'Best Friend (1.10×)',
    friendshipForever: 'Forever Friend (1.12×)',
    megaAllyBoost: 'Mega Ally Boost',
    megaOff: 'Off',
    megaAllyNote: 'Mega attackers boost themselves automatically (1.3× same type, 1.1× others).',
    partyPower: 'Party Power',
    energyFromDamageLabel: 'Energy from damage taken',
    dodgeTimeLabel: 'Time spent dodging',
    filterOneMega: 'Only 1 Mega',
    filterOneMegaNote: 'Shows only the best Mega/Primal: only one can be active in a raid.',
    filterElite: 'Legacy moves',
    filterEliteNote: 'Includes event/Elite TM moves. Turn off to see only regular-TM movesets.',
    eliteBadge: 'Elite',
    eliteMoveTooltip: 'Legacy move: Elite TM or event only.',
    partyOff: 'Off',
    partyOneInThree: '1 in 3',
    partyOneInTwo: '1 in 2',
    partyOn: 'All',
    partyAllNote: 'Optimistic ceiling: every charged move is doubled.',
    partyNote: 'Share of charged moves that land doubled. Depends on party size; the exact charge rate is not public.',
    dodgeNote: 'Dodging cuts the boss charged move damage by 75% but costs 0.5s of attack time.',
    bossMovesetMode: 'Boss moves (rankings)',
    bossMovesetSelected: 'Selected',
    bossMovesetAverage: 'Average of all',
    bossMovesetWorst: 'Worst case',
    bossMovesetNote: 'Applies to Top Counters and the Movesets ranking. The Simulator always uses the selected moves.',
    adventureEffect: 'Adventure Effect',
    adventureNone: 'None',
    adventureBlade: 'Blade (+10% ATK)',
    adventureBash: 'Bash (+10% DEF)',
    adventureShort: 'Adv. Effect',
    dodgeCharged: 'Dodge Charged',
    no: 'No',
    yesDodge: 'Yes (0.25×)',

    // Results
    resultsEyebrow: 'Simulation Output',
    soloYes: 'Soloable',
    needsTrainers: (n: number) => `Needs ${n}+ trainers`,
    pinToCompare: 'Compare',
    pinnedToCompare: 'Saved',
    dpsCycle: 'Cycle DPS',
    tdoLabel: 'TDO (Total Damage)',
    survives: (s: string) => `Survives ${s}s`,
    timeToWin: 'Time to Win',
    withRelobby: (s: string) => `w/ swaps & relobby: ${s}s`,
    recommendedTrainers: 'Rec. Trainers',
    inGroupOf: (t: string, n: number) => `~${t}s in group of ${n}`,
    raidClockLabel: 'Solo time vs raid timer',
    weaknessesLabel: 'Boss Weaknesses',
    ttfLabel: 'Time to Faint (TTF)',
    dmgPerCycleLabel: 'Damage per Cycle',
    cycleTimeLabel: 'Cycle Time',
    cycleFormula: (n: number) => `${n} fast + 1 charged`,
    bossHpLabel: 'Boss HP',
    faintsSoloLabel: 'Faints (Solo)',
    faintsTeamLabel: (n: number) => `Faints (Team of ${n})`,
    totalRelobbyLabel: 'Total time w/ swaps & relobby',
    bossDpsLabel: 'Boss DPS',
    weatherShort: 'Weather',
    friendshipShort: 'Friend',
    megaShort: 'Mega',
    partyShort: 'Party',
    dodgeShort: 'Dodge',
    superMegaNoteTitle: 'Super Mega Raid (Tier 7):',
    superMegaNoteBody:
      '25,000 HP not confirmed yet, + 7–10 shields (each trainer breaks 1 shield with a Mega Charged Attack). Shields are not modeled: real time will be longer.',
    shadowRaidNoteTitle: 'Shadow Raid Boss (Enraged):',
    shadowRaidNoteBody:
      'Shadow Bosses deal +20% damage and become Enraged around 60% HP. 8 Purified Gems (max 5 per trainer) are needed to subdue them.',

    // Ranking
    rankingEyebrow: 'Learnset Moveset Ranking',
    rankingTitle: (atk: string, def: string) => `${atk} vs ${def}`,
    rankingSub: (n: number) => `${n} combinations · Click to apply`,
    rankingEmpty: 'This Pokémon does not have enough learnset moves to rank.',
    colFast: 'Fast Attack',
    colCharged: 'Charged Attack',
    colBestPct: '% of Best',
    colAction: 'Action',
    active: 'Active',
    apply: 'Apply',

    // Compare
    compareEyebrow: 'Scenario Comparison',
    compareTitle: 'Side-by-Side Comparison',
    saveCurrent: 'Pin Current Setup',
    clearAll: 'Clear All',
    compareEmptyTitle: 'No scenarios saved yet.',
    compareEmptyBody:
      'Save your current simulation to compare attackers, Shadow vs Mega, or the impact of Party Power and Adventure Effects.',
    colAttacker: 'Attacker',
    colMoveset: 'Moveset',
    colBossMods: 'Boss & Modifiers',
    colTtwRelobby: 'TTW (Relobby)',
    colTrainers: 'Trainers',
    colActions: 'Actions',
    bestDps: 'Best DPS',
    load: 'Load',
    removeScenario: 'Remove scenario',

    // Top Counters
    topCountersEyebrow: 'Best Raid Boss Counters',
    topCountersTitle: (boss: string) => `Top Counters vs ${boss}`,
    topCountersSub: (level: number, tier: string) =>
      `Simulated at Lv ${level} (15/15/15) · ${tier} · Uses active Simulator modifiers`,
    topCountersLevelLabel: 'Level',
    topCountersSortLabel: 'Sort by',
    sortDps: 'DPS',
    sortEr: 'ER (Balanced)',
    sortTdo: 'TDO',
    filterMega: 'Mega / Primal',
    filterShadow: 'Shadow',
    filterUnreleased: 'Unreleased',
    filterSearchPlaceholder: 'Filter counter by name...',
    colCounter: 'Pokémon',
    colBestMoveset: 'Best Moveset',
    colEr: 'ER',
    useAsAttacker: 'Use',
    addToTeamTooltip: 'Save to Team',
    addedToTeamTooltip: 'Saved to Team',
    topCountersEmpty: 'No counters match the selected filters.',
    showingTopCount: (n: number) => `Showing Top ${n} counters`,

    // Team
    teamEyebrow: 'Your Raid Team',
    teamTitle: 'Saved Pokémon',
    teamSub: (count: number, boss: string, tier: string) =>
      `${count} saved · Live performance vs ${boss} (${tier})`,
    teamSaveCurrentTitle: 'Save current Attacker to Team',
    teamNicknamePlaceholder: 'Optional nickname (e.g. Hundo Ray, Ice Team...)',
    teamSaveButton: 'Save to Team',
    teamSavedToast: 'Saved!',
    teamSortLabel: 'Sort',
    teamSortDps: 'Best DPS vs Boss',
    teamSortCp: 'Highest CP',
    teamSortRecent: 'Recently Added',
    teamEmptyTitle: 'Your Team is empty.',
    teamEmptyBody:
      'Save your Pokémon with Level, IVs, moveset, and Shadow status to load them into the Simulator in 1 click and see live DPS against any Raid Boss.',
    teamLoadBtn: 'Load as Attacker',
    teamActiveInSim: 'In Simulator',
    teamDeleteTooltip: 'Remove from Team',
    teamClearAll: 'Clear Team',
    teamVsBossLabel: (boss: string) => `vs ${boss}`,

    // Footer
    footerMeta: (pokemonCount: string, moveCount: number) =>
      `${pokemonCount} Pokémon · ${moveCount} moves · Mega, Primal & Crowned forms · Tier 7 Super Mega · Forever Friends (+12%) · Adventure Effects`,
    footerLegend:
      'Mega Ally Boost applies 1.1× overall or 1.3× same-type · Party Power doubles the next Charged Attack · Adventure Effects: Behemoth Blade (+10% ATK) or Bash (+10% DEF)',
  },
} as const;
