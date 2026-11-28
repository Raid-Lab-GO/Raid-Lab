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
    .replace(/\(Dawn Wings\)/g, '(Asas da Alvorada)')
    .replace(/\(Alolan\)/g, '(de Alola)')
    .replace(/\(Galarian\)/g, '(de Galar)')
    .replace(/\(Hisuian\)/g, '(de Hisui)')
    .replace(/\(Paldean\)/g, '(de Paldea)')
    .replace(/\(Incarnate\)/g, '(Encarnada)')
    .replace(/\(Therian\)/g, '(Teriomorfa)')
    .replace(/\(Armored\)/g, '(Blindado)')
    .replace(/\(Black\)/g, '(Negro)')
    .replace(/\(White\)/g, '(Branco)');
}

export function getRaidTierLabel(tier: RaidTier, locale: Locale): { name: string; short: string; hpLabel: string } {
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
    navMovesets: 'Ataques',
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
    friendshipNone: 'Sem amizade',
    friendshipGood: 'Bom amigo',
    friendshipGreat: 'Ótimo amigo',
    friendshipUltra: 'Ultra-amigo',
    friendshipBest: 'Melhor amigo',
    friendshipForever: 'Amigo para sempre',
    megaAllyBoost: 'Mega aliada',
    megaOff: 'Desligado',
    partyPower: 'Poder de Grupo',
    energyFromDamageLabel: 'Energia por dano recebido',
    dodgeTimeLabel: 'Tempo gasto esquivando',
    filterOneMega: 'Só 1 Mega',
    filterOneMegaNote: 'Mostra só a melhor Mega/Primitiva: na raide só uma fica ativa por vez.',
    filterElite: 'Ataques legados',
    filterEliteNote: 'Inclui ataques de evento e de MT Elite. Desligue para ver só o que dá para ensinar com MT comum.',
    legacyBadge: 'Legado',
    legacyMoveTooltip: 'Ataque legado: só com MT Elite ou em eventos.',
    partyOff: 'Desligado',
    partyOneInThree: '1 em 3',
    partyOneInTwo: '1 em 2',
    partyOn: 'Todos',
    partyAllNote: 'Teto otimista: dobra todos os ataques carregados.',
    adventureEffect: 'Efeito de Aventura',
    adventureNone: 'Nenhum',
    adventureBlade: 'Espada',
    adventureBash: 'Escudo',
    adventureShort: 'Aventura',
    dodgeCharged: 'Esquivar Carregado',
    no: 'Não',
    yesDodge: 'Sim (0.25×)',

    // Results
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
    rankingTitle: (atk: string, def: string) => `${atk} contra ${def}`,
    rankingEmpty: 'Este Pokémon não possui ataques nativos suficientes para gerar ranking.',
    colFast: 'Ataque Ágil',
    colCharged: 'Ataque Carregado',
    colBestPct: '% Melhor',
    colAction: 'Ação',
    active: 'Ativo',
    apply: 'Aplicar',

    // Compare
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
    topCountersTitle: (boss: string) => `Top Counters contra ${boss}`,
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
    teamTitle: 'Pokémon Salvos',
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

    // Time bar
    bestCase: 'Melhor',
    averageCase: 'Média',
    worstCase: 'Pior',
    raidLimit: 'Limite',
    bossMovesetsCount: (n: number) => `${n} conjuntos de ataques do Chefe`,
    infoAbout: (label: string) => `Sobre: ${label}`,
    resultsTitle: 'Resultado',

    // Field explanations (the "i" bubbles)
    info: {
      level: 'Nível do Pokémon. Acima do 40 é preciso Doce GG; o 51 vem do bônus de Melhor Companheiro.',
      ivs: 'Avaliação de 0 a 15 em Ataque, Defesa e PS. 15/15/15 é o Pokémon perfeito.',
      fastAttack: 'Ataque rápido. Cada uso causa pouco dano e enche a barra de energia.',
      chargedAttack: 'Gasta energia para causar muito dano de uma vez.',
      shadow: 'Pokémon Sombroso causa 20% mais dano, mas recebe 20% mais dano (1,2× Ataque, 0,833× Defesa).',
      bossMoves: 'Ataques que o Chefe usa contra você. Mudam o dano recebido e quanto tempo seu Pokémon aguenta.',
      raidTier: 'Define os PS do Chefe e o tempo limite da reide.',
      weather: 'Ataques dos tipos favorecidos pelo clima causam 20% a mais de dano, inclusive os do Chefe.',
      friendship: 'Batalhar na mesma reide com um amigo dá bônus de dano conforme o nível de amizade.',
      megaAlly:
        'Uma Mega ou Primitiva na reide dá 1,1× de dano a todos, ou 1,3× aos ataques do mesmo tipo dela. Se o seu atacante já é Mega, o bônus dele é automático.',
      partyPower:
        'Jogando em grupo, o Poder de Grupo dobra o próximo Ataque Carregado. Escolha com que frequência isso acontece; a taxa exata não é pública.',
      adventure:
        'Efeitos de Aventura de Zacian e Zamazenta: +10% de Ataque (Espada) ou +10% de Defesa (Escudo) para seus Pokémon na reide.',
      dodge: 'Esquivar reduz em 75% o dano do Ataque Carregado do Chefe, mas custa 0,5s sem atacar.',
      dps: 'Dano por segundo do seu atacante contra este Chefe, contando o tempo dos Ataques Ágeis e Carregados.',
      tdo: 'Dano total que o atacante causa antes de desmaiar.',
      timeToWin: 'Tempo para derrotar o Chefe sozinho, só lutando (sem contar as trocas de Pokémon).',
      trainers: 'Quantos treinadores com este mesmo Pokémon vencem dentro do tempo da reide.',
      raidClock:
        'Tempo solo com trocas e retornos, comparado ao limite da reide. Os marcadores mostram o melhor caso, a média e o pior caso entre todos os ataques que o Chefe pode ter.',
      topCounters:
        'Pokémon 15/15/15 no nível escolhido, com os modificadores do Simulador e os ataques do Chefe escolhidos lá.',
      sortEr: 'ER (taxa de eficiência) equilibra DPS e TDO: favorece quem causa muito dano rápido sem desmaiar logo.',
      movesetRanking:
        'Todas as combinações de ataques que este Pokémon aprende, ordenadas por DPS. Toque em uma para usá-la.',
      team: 'Seus Pokémon salvos, calculados contra o Chefe e a reide atuais.',
    },

    // Footer
    footerMeta: (pokemonCount: string, moveCount: number) => `${pokemonCount} Pokémon · ${moveCount} ataques`,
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
    friendshipNone: 'Not friends',
    friendshipGood: 'Good Friend',
    friendshipGreat: 'Great Friend',
    friendshipUltra: 'Ultra Friend',
    friendshipBest: 'Best Friend',
    friendshipForever: 'Forever Friend',
    megaAllyBoost: 'Mega ally',
    megaOff: 'Off',
    partyPower: 'Party Power',
    energyFromDamageLabel: 'Energy from damage taken',
    dodgeTimeLabel: 'Time spent dodging',
    filterOneMega: 'Only 1 Mega',
    filterOneMegaNote: 'Shows only the best Mega/Primal: only one can be active in a raid.',
    filterElite: 'Legacy moves',
    filterEliteNote: 'Includes event/Elite TM moves. Turn off to see only regular-TM movesets.',
    legacyBadge: 'Legacy',
    legacyMoveTooltip: 'Legacy move: Elite TM or event only.',
    partyOff: 'Off',
    partyOneInThree: '1 in 3',
    partyOneInTwo: '1 in 2',
    partyOn: 'All',
    partyAllNote: 'Optimistic ceiling: every charged move is doubled.',
    adventureEffect: 'Adventure Effect',
    adventureNone: 'None',
    adventureBlade: 'Blade',
    adventureBash: 'Bash',
    adventureShort: 'Adv. Effect',
    dodgeCharged: 'Dodge Charged',
    no: 'No',
    yesDodge: 'Yes (0.25×)',

    // Results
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
    rankingTitle: (atk: string, def: string) => `${atk} vs ${def}`,
    rankingEmpty: 'This Pokémon does not have enough learnset moves to rank.',
    colFast: 'Fast Attack',
    colCharged: 'Charged Attack',
    colBestPct: '% of Best',
    colAction: 'Action',
    active: 'Active',
    apply: 'Apply',

    // Compare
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
    topCountersTitle: (boss: string) => `Top Counters vs ${boss}`,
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
    teamTitle: 'Saved Pokémon',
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

    // Time bar
    bestCase: 'Best',
    averageCase: 'Average',
    worstCase: 'Worst',
    raidLimit: 'Limit',
    bossMovesetsCount: (n: number) => `${n} boss movesets`,
    infoAbout: (label: string) => `About: ${label}`,
    resultsTitle: 'Result',

    // Field explanations (the "i" bubbles)
    info: {
      level: 'Pokémon level. Above 40 needs Candy XL; 51 comes from the Best Buddy boost.',
      ivs: 'Appraisal from 0 to 15 for Attack, Defense and HP. 15/15/15 is a perfect Pokémon.',
      fastAttack: 'Quick move. Each use deals a little damage and fills the energy bar.',
      chargedAttack: 'Spends energy to deal a lot of damage at once.',
      shadow: 'Shadow Pokémon deal 20% more damage but also take 20% more (1.2× Attack, 0.833× Defense).',
      bossMoves:
        'The moves the boss uses against you. They change the damage you take and how long your Pokémon lasts.',
      raidTier: 'Sets the boss HP and the raid time limit.',
      weather: 'Moves of the weather-boosted types deal 20% more damage, the boss included.',
      friendship: 'Battling in the same raid as a friend boosts damage based on your friendship level.',
      megaAlly:
        'A Mega or Primal in the raid gives everyone 1.1× damage, or 1.3× to moves that share its type. If your attacker is a Mega, its own boost is automatic.',
      partyPower:
        'In Party Play, Party Power doubles the next Charged Attack. Pick how often that happens; the exact charge rate is not public.',
      adventure:
        'Zacian and Zamazenta Adventure Effects: +10% Attack (Blade) or +10% Defense (Bash) for your Pokémon in the raid.',
      dodge: 'Dodging cuts the boss charged move damage by 75% but costs 0.5s of attack time.',
      dps: 'Damage per second your attacker deals to this boss, counting the time of Fast and Charged Attacks.',
      tdo: 'Total damage the attacker deals before it faints.',
      timeToWin: 'Time to beat the boss solo, fighting only (Pokémon swaps not counted).',
      trainers: 'How many trainers with this same Pokémon win within the raid timer.',
      raidClock:
        'Solo time with swaps and relobbies against the raid timer. The markers show the best case, the average and the worst case across every moveset the boss can have.',
      topCounters:
        '15/15/15 Pokémon at the chosen level, with the Simulator modifiers and the boss moves picked there.',
      sortEr:
        'ER (efficiency rating) balances DPS and TDO: it favors Pokémon that deal damage fast without fainting early.',
      movesetRanking: 'Every moveset this Pokémon learns, sorted by DPS. Tap one to use it.',
      team: 'Your saved Pokémon, calculated against the current boss and raid.',
    },

    // Footer
    footerMeta: (pokemonCount: string, moveCount: number) => `${pokemonCount} Pokémon · ${moveCount} moves`,
  },
} as const;
