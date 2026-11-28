import pokemonJson from '../data/pokemon.json';
import movesJson from '../data/moves.json';
import type {
  BattleConfig,
  CalculationResult,
  Move,
  MovesetRankEntry,
  Pokemon,
  PokemonType,
  RaidTier,
  TopCounterEntry,
  TopCounterFilters,
  TopCounterSort,
  WeatherCondition,
} from '../types/pokemon';

export const POKEMON_LIST: Pokemon[] = pokemonJson as Pokemon[];
export const MOVES_LIST: Move[] = movesJson as Move[];

export const POKEMON_MAP: Record<string, Pokemon> = Object.fromEntries(
  POKEMON_LIST.map((p) => [p.id, p])
);

export const MOVES_MAP: Record<string, Move> = Object.fromEntries(
  MOVES_LIST.map((m) => [m.id, m])
);

export const FAST_MOVES: Move[] = MOVES_LIST.filter((m) => m.category === 'fast');
export const CHARGED_MOVES: Move[] = MOVES_LIST.filter((m) => m.category === 'charged');

export const ALL_TYPES: PokemonType[] = [
  'Normal',
  'Fire',
  'Water',
  'Grass',
  'Electric',
  'Ice',
  'Fighting',
  'Poison',
  'Ground',
  'Flying',
  'Psychic',
  'Bug',
  'Rock',
  'Ghost',
  'Dragon',
  'Dark',
  'Steel',
  'Fairy',
];

export const TYPE_CHART: Record<PokemonType, Partial<Record<PokemonType, number>>> = {
  Normal: { Rock: 0.625, Ghost: 0.390625, Steel: 0.625 },
  Fire: { Fire: 0.625, Water: 0.625, Grass: 1.6, Ice: 1.6, Bug: 1.6, Rock: 0.625, Dragon: 0.625, Steel: 1.6 },
  Water: { Fire: 1.6, Water: 0.625, Grass: 0.625, Ground: 1.6, Rock: 1.6, Dragon: 0.625 },
  Grass: {
    Fire: 0.625,
    Water: 1.6,
    Grass: 0.625,
    Poison: 0.625,
    Ground: 1.6,
    Flying: 0.625,
    Bug: 0.625,
    Rock: 1.6,
    Dragon: 0.625,
    Steel: 0.625,
  },
  Electric: { Water: 1.6, Electric: 0.625, Grass: 0.625, Ground: 0.390625, Flying: 1.6, Dragon: 0.625 },
  Ice: { Fire: 0.625, Water: 0.625, Grass: 1.6, Ice: 0.625, Ground: 1.6, Flying: 1.6, Dragon: 1.6, Steel: 0.625 },
  Fighting: {
    Normal: 1.6,
    Ice: 1.6,
    Poison: 0.625,
    Flying: 0.625,
    Psychic: 0.625,
    Bug: 0.625,
    Rock: 1.6,
    Ghost: 0.390625,
    Dark: 1.6,
    Steel: 1.6,
    Fairy: 0.625,
  },
  Poison: { Grass: 1.6, Poison: 0.625, Ground: 0.625, Rock: 0.625, Ghost: 0.625, Steel: 0.390625, Fairy: 1.6 },
  Ground: { Fire: 1.6, Electric: 1.6, Grass: 0.625, Poison: 1.6, Flying: 0.390625, Bug: 0.625, Rock: 1.6, Steel: 1.6 },
  Flying: { Electric: 0.625, Grass: 1.6, Fighting: 1.6, Bug: 1.6, Rock: 0.625, Steel: 0.625 },
  Psychic: { Fighting: 1.6, Poison: 1.6, Psychic: 0.625, Dark: 0.390625, Steel: 0.625 },
  Bug: {
    Fire: 0.625,
    Grass: 1.6,
    Fighting: 0.625,
    Poison: 0.625,
    Flying: 0.625,
    Psychic: 1.6,
    Ghost: 0.625,
    Dark: 1.6,
    Steel: 0.625,
    Fairy: 0.625,
  },
  Rock: { Fire: 1.6, Ice: 1.6, Fighting: 0.625, Ground: 0.625, Flying: 1.6, Bug: 1.6, Steel: 0.625 },
  Ghost: { Normal: 0.390625, Psychic: 1.6, Ghost: 1.6, Dark: 0.625 },
  Dragon: { Dragon: 1.6, Steel: 0.625, Fairy: 0.390625 },
  Dark: { Fighting: 0.625, Psychic: 1.6, Ghost: 1.6, Dark: 0.625, Fairy: 0.625 },
  Steel: { Fire: 0.625, Water: 0.625, Electric: 0.625, Ice: 1.6, Rock: 1.6, Steel: 0.625, Fairy: 1.6 },
  Fairy: { Fire: 0.625, Fighting: 1.6, Poison: 0.625, Dragon: 1.6, Dark: 1.6, Steel: 0.625 },
};

// Official CP multipliers. Whole levels come from the game master
// (PLAYER_LEVEL_SETTINGS.cpMultiplier); half levels use the game's own rule:
// cpm(L + 0.5) = sqrt((cpm(L)^2 + cpm(L + 1)^2) / 2).
export const CPM_TABLE: Record<number, number> = {
  1: 0.094,
  1.5: 0.13513743,
  2: 0.16639787,
  2.5: 0.19265091,
  3: 0.21573247,
  3.5: 0.23657266,
  4: 0.25572005,
  4.5: 0.27353038,
  5: 0.29024988,
  5.5: 0.30605738,
  6: 0.3210876,
  6.5: 0.33544503,
  7: 0.34921268,
  7.5: 0.36245776,
  8: 0.3752356,
  8.5: 0.38759242,
  9: 0.39956728,
  9.5: 0.41119354,
  10: 0.4225,
  10.5: 0.43292641,
  11: 0.44310755,
  11.5: 0.45305996,
  12: 0.4627984,
  12.5: 0.47233608,
  13: 0.48168495,
  13.5: 0.49085581,
  14: 0.49985844,
  14.5: 0.50870176,
  15: 0.51739395,
  15.5: 0.5259425,
  16: 0.5343543,
  16.5: 0.54263575,
  17: 0.5507927,
  17.5: 0.55883059,
  18: 0.5667545,
  18.5: 0.57456913,
  19: 0.5822789,
  19.5: 0.5898879,
  20: 0.5974,
  20.5: 0.60482366,
  21: 0.6121573,
  21.5: 0.61940411,
  22: 0.6265671,
  22.5: 0.63364917,
  23: 0.64065295,
  23.5: 0.64758096,
  24: 0.65443563,
  24.5: 0.66121926,
  25: 0.667934,
  25.5: 0.67458189,
  26: 0.6811649,
  26.5: 0.68768489,
  27: 0.69414365,
  27.5: 0.70054289,
  28: 0.7068842,
  28.5: 0.7131691,
  29: 0.7193991,
  29.5: 0.72557562,
  30: 0.7317,
  30.5: 0.73474102,
  31: 0.7377695,
  31.5: 0.74078558,
  32: 0.74378943,
  32.5: 0.7467812,
  33: 0.74976104,
  33.5: 0.7527291,
  34: 0.7556855,
  34.5: 0.75863036,
  35: 0.76156384,
  35.5: 0.76448607,
  36: 0.76739717,
  36.5: 0.77029727,
  37: 0.7731865,
  37.5: 0.77606494,
  38: 0.77893275,
  38.5: 0.78179008,
  39: 0.784637,
  39.5: 0.78747359,
  40: 0.7903,
  40.5: 0.79280394,
  41: 0.7953,
  41.5: 0.79780392,
  42: 0.8003,
  42.5: 0.80280389,
  43: 0.8053,
  43.5: 0.80780387,
  44: 0.8103,
  44.5: 0.81280384,
  45: 0.8153,
  45.5: 0.81780382,
  46: 0.8203,
  46.5: 0.8228038,
  47: 0.8253,
  47.5: 0.82780378,
  48: 0.8303,
  48.5: 0.83280375,
  49: 0.8353,
  49.5: 0.83780373,
  50: 0.8403,
  50.5: 0.84280371,
  51: 0.8453,
};

export function normalizeType(type: string): PokemonType {
  const formatted = (type.charAt(0).toUpperCase() + type.slice(1).toLowerCase()) as PokemonType;
  return ALL_TYPES.includes(formatted) ? formatted : 'Normal';
}

export function getEffectiveness(moveType: string, defTypes: PokemonType[]): number {
  let eff = 1;
  const mt = normalizeType(moveType);
  for (const dt of defTypes) {
    const key = normalizeType(dt);
    const mult = TYPE_CHART[mt]?.[key];
    if (mult !== undefined) {
      eff *= mult;
    }
  }
  return eff;
}

export function getDefensiveWeaknesses(defTypes: PokemonType[]): {
  doubleWeakTypes: PokemonType[];
  weakTypes: PokemonType[];
} {
  const doubleWeakTypes: PokemonType[] = [];
  const weakTypes: PokemonType[] = [];

  for (const atkType of ALL_TYPES) {
    const eff = getEffectiveness(atkType, defTypes);
    if (eff >= 2.5) doubleWeakTypes.push(atkType);
    else if (eff >= 1.5) weakTypes.push(atkType);
  }

  return { doubleWeakTypes, weakTypes };
}

export function getSTAB(moveType: string, atkTypes: PokemonType[]): number {
  const mt = moveType.toLowerCase();
  return atkTypes.some((t) => t.toLowerCase() === mt) ? 1.2 : 1;
}

export const MIN_LEVEL = 1;
export const MAX_LEVEL = 51;

/** CP multiplier for a level, snapped to the nearest half level in [1, 51]. */
export function getCPM(level: number): number {
  const safe = Number.isFinite(level) ? level : 40;
  const snapped = Math.min(MAX_LEVEL, Math.max(MIN_LEVEL, Math.round(safe * 2) / 2));
  return CPM_TABLE[snapped];
}

// Weather boost: 1.2x, only for moves whose type the current weather boosts
// (game master WEATHER_AFFINITY_* / WEATHER_BONUS_SETTINGS.attackBonusMultiplier).
export const WEATHER_BOOST_MULTIPLIER = 1.2;

export const WEATHER_CONDITIONS: WeatherCondition[] = [
  'none',
  'sunny',
  'rainy',
  'partly_cloudy',
  'cloudy',
  'windy',
  'snow',
  'fog',
];

export const WEATHER_BOOSTED_TYPES: Record<WeatherCondition, PokemonType[]> = {
  none: [],
  sunny: ['Fire', 'Grass', 'Ground'],
  rainy: ['Water', 'Electric', 'Bug'],
  partly_cloudy: ['Normal', 'Rock'],
  cloudy: ['Fairy', 'Fighting', 'Poison'],
  windy: ['Dragon', 'Flying', 'Psychic'],
  snow: ['Ice', 'Steel'],
  fog: ['Dark', 'Ghost'],
};

export function getWeatherMultiplier(moveType: string, weather: WeatherCondition): number {
  const boosted = WEATHER_BOOSTED_TYPES[weather] ?? [];
  return boosted.includes(normalizeType(moveType)) ? WEATHER_BOOST_MULTIPLIER : 1;
}

// Mega / Primal boost (game master MEGA_EVO_SETTINGS / PRIMAL_EVO_SETTINGS):
// while a Mega is in the battle, every attacker gets 1.1x, and moves that share
// a type with the Mega get 1.3x. Primals boost a fixed set of types instead of
// their own typing. Boosts from several Megas don't stack: the best one applies.
export const MEGA_BOOST_SAME_TYPE = 1.3;
export const MEGA_BOOST_OTHER_TYPE = 1.1;

const PRIMAL_BOOST_TYPES: Record<string, PokemonType[]> = {
  kyogre_primal: ['Water', 'Electric', 'Bug'],
  groudon_primal: ['Fire', 'Grass', 'Ground'],
  rayquaza_mega: ['Dragon', 'Flying', 'Psychic'],
};

export function isMegaOrPrimal(pokemon: Pokemon): boolean {
  return pokemon.id.includes('_mega') || pokemon.id.includes('_primal');
}

/** Types that a Mega/Primal boosts to 1.3x, or null if it isn't one. */
export function getMegaBoostTypes(pokemon: Pokemon): PokemonType[] | null {
  if (!isMegaOrPrimal(pokemon)) return null;
  return PRIMAL_BOOST_TYPES[pokemon.id] ?? pokemon.types;
}

/**
 * Mega boost for one move. The attacker boosts itself when it is a Mega; an
 * ally Mega (config.megaAllyId) boosts everyone. The higher of the two applies.
 */
export function getMegaMultiplier(
  moveType: string,
  attacker: Pokemon,
  allyMega?: Pokemon | null
): number {
  const mt = normalizeType(moveType);
  let best = 1;
  for (const source of [attacker, allyMega]) {
    if (!source) continue;
    const types = getMegaBoostTypes(source);
    if (!types) continue;
    const mult = types.includes(mt) ? MEGA_BOOST_SAME_TYPE : MEGA_BOOST_OTHER_TYPE;
    if (mult > best) best = mult;
  }
  return best;
}

export const MEGA_ALLY_OPTIONS: Pokemon[] = POKEMON_LIST.filter(
  (p) => p.released && isMegaOrPrimal(p)
).sort((a, b) => a.name.localeCompare(b.name));

export function getAllyMega(config: Pick<BattleConfig, 'megaAllyId'>): Pokemon | null {
  const p = config.megaAllyId ? POKEMON_MAP[config.megaAllyId] : undefined;
  return p && isMegaOrPrimal(p) ? p : null;
}

/** Standard GO damage per hit: floor(0.5 * power * atk / def * multipliers) + 1. */
export function computeDamage(power: number, atk: number, def: number, multiplier: number): number {
  return Math.floor(0.5 * power * (atk / def) * multiplier) + 1;
}

export function computeCp(
  pokemon: Pokemon,
  level: number,
  atkIV: number,
  defIV: number,
  staIV: number
): number {
  const cpm = getCPM(level);
  const cp = Math.floor(
    ((pokemon.atk + atkIV) *
      Math.sqrt(pokemon.def + defIV) *
      Math.sqrt(pokemon.sta + staIV) *
      cpm *
      cpm) /
      10
  );
  return Math.max(10, cp);
}

export function getRaidBossHp(tier: RaidTier, customHp: number): number {
  switch (tier) {
    case '1':
      return 600;
    case '3':
      return 3600;
    case '5':
      return 15000;
    case '6':
      return 22500;
    case '7':
      return 25000;
    case 'custom':
      return Math.max(100, customHp || 25000);
  }
}

export function getPokemonNativeMoves(pokemon: Pokemon, category: 'fast' | 'charged'): Move[] {
  const ids = category === 'fast' ? pokemon.quick : pokemon.charged;
  const resolved: Move[] = [];
  const seen = new Set<string>();
  for (const id of ids) {
    const move = MOVES_MAP[id];
    if (move && move.category === category && !seen.has(move.id)) {
      resolved.push(move);
      seen.add(move.id);
    }
  }
  return resolved;
}

export function getDefaultMoveForPokemon(pokemon: Pokemon, category: 'fast' | 'charged'): string {
  const native = getPokemonNativeMoves(pokemon, category);
  if (native.length > 0) {
    const scored = [...native].sort((a, b) => {
      const aStab = getSTAB(a.type, pokemon.types);
      const bStab = getSTAB(b.type, pokemon.types);
      const aScore = (a.power / Math.max(a.duration, 0.5)) * aStab;
      const bScore = (b.power / Math.max(b.duration, 0.5)) * bStab;
      return bScore - aScore;
    });
    return scored[0].id;
  }
  return category === 'fast' ? FAST_MOVES[0].id : CHARGED_MOVES[0].id;
}

export function calculateRaidBattle(config: BattleConfig): CalculationResult | null {
  const attacker = POKEMON_MAP[config.attackerId];
  const defender = POKEMON_MAP[config.defenderId];
  const fastMove = MOVES_MAP[config.atkFastId];
  const chargedMove = MOVES_MAP[config.atkChargedId];
  const defFast = MOVES_MAP[config.defFastId];
  const defCharged = MOVES_MAP[config.defChargedId];

  if (!attacker || !defender || !fastMove || !chargedMove || !defFast || !defCharged) {
    return null;
  }

  const cpm = getCPM(config.atkLevel);
  let atkStat = (attacker.atk + config.atkIV) * cpm;
  let defStat = (attacker.def + config.defIV) * cpm;
  const staStat = Math.max(1, Math.floor((attacker.sta + config.staIV) * cpm));

  if (config.atkShadow) {
    atkStat *= 1.2;
    defStat *= 0.833;
  }

  // Adventure Effect: Behemoth Blade (+10% Raid ATK) / Behemoth Bash (+10% Raid DEF)
  const adventureAtkMult = config.adventureEffect === 'blade' ? 1.1 : 1;
  if (config.adventureEffect === 'bash') {
    defStat *= 1.1;
  }

  const defTypes: PokemonType[] = [config.defType1];
  if (config.defType2 && config.defType2 !== config.defType1) {
    defTypes.push(config.defType2);
  }

  const { doubleWeakTypes, weakTypes } = getDefensiveWeaknesses(defTypes);

  const fastEff = getEffectiveness(fastMove.type, defTypes);
  const chargedEff = getEffectiveness(chargedMove.type, defTypes);
  const fastSTAB = getSTAB(fastMove.type, attacker.types);
  const chargedSTAB = getSTAB(chargedMove.type, attacker.types);

  let bossMultiplier = 0.79;
  if (config.raidTier === '1') bossMultiplier = 0.5974;
  else if (config.raidTier === '3') bossMultiplier = 0.73;

  const bossDef = (defender.def + 15) * bossMultiplier;
  const allyMega = getAllyMega(config);
  const fastWeather = getWeatherMultiplier(fastMove.type, config.weather);
  const chargedWeather = getWeatherMultiplier(chargedMove.type, config.weather);
  const fastMega = getMegaMultiplier(fastMove.type, attacker, allyMega);
  const chargedMega = getMegaMultiplier(chargedMove.type, attacker, allyMega);
  const sharedAtkMult = config.friendship * adventureAtkMult;

  const fastDmg = computeDamage(
    fastMove.power,
    atkStat,
    bossDef,
    fastSTAB * fastEff * fastWeather * fastMega * sharedAtkMult
  );

  const chargedDmgBase = computeDamage(
    chargedMove.power,
    atkStat,
    bossDef,
    chargedSTAB * chargedEff * chargedWeather * chargedMega * sharedAtkMult
  );

  const chargedDmg = chargedDmgBase * config.partyPower;

  const energyPerFast = fastMove.energy || 5;
  const energyCost = chargedMove.energy || 50;
  const fastsNeeded = Math.ceil(energyCost / energyPerFast);
  const cycleTime = fastsNeeded * fastMove.duration + chargedMove.duration;
  const cycleDmg = fastsNeeded * fastDmg + chargedDmg;
  const dps = cycleDmg / cycleTime;

  const atkTypes = attacker.types;
  const bossFastEff = getEffectiveness(defFast.type, atkTypes);
  const bossChargedEff = getEffectiveness(defCharged.type, atkTypes);
  const bossShadowAtkMult = config.bossShadow ? 1.2 : 1;
  const bossAtk = (defender.atk + 15) * bossMultiplier * bossShadowAtkMult;
  // Weather boosts the boss's moves too.
  const bossFastMult = bossFastEff * getWeatherMultiplier(defFast.type, config.weather);
  const bossChargedMult =
    bossChargedEff * getWeatherMultiplier(defCharged.type, config.weather) * config.dodgeBoss;
  const bossFastDmg = computeDamage(defFast.power, bossAtk, defStat, bossFastMult);
  const bossChargedDmg = computeDamage(defCharged.power, bossAtk, defStat, bossChargedMult);
  const bossFastsNeeded = Math.ceil((defCharged.energy || 50) / (defFast.energy || 5));
  const bossCycleTime = bossFastsNeeded * defFast.duration + defCharged.duration;
  const bossCycleDmg = bossFastsNeeded * bossFastDmg + bossChargedDmg;
  const bossDps = bossCycleDmg / bossCycleTime;

  const ttf = staStat / Math.max(bossDps, 0.01);
  const tdo = dps * ttf;

  const bossHp = getRaidBossHp(config.raidTier, config.customHp);
  const timeToWin = bossHp / Math.max(dps, 0.01);
  const faintsSolo = Math.ceil(bossHp / Math.max(tdo, 1));
  const relobby = 10;
  const totalTimeWithRelobby = timeToWin + Math.max(0, faintsSolo - 1) * relobby;
  const raidTime = 300;
  const canSolo = totalTimeWithRelobby <= raidTime && faintsSolo <= 6;
  const recommended = Math.max(1, Math.ceil(totalTimeWithRelobby / raidTime));
  const teamSize = Math.max(recommended, 1);
  const teamTime = bossHp / Math.max(dps * teamSize, 0.01);
  const faintsTeam = Math.max(1, Math.ceil(teamTime / Math.max(ttf, 0.1)));

  const attackerCp = computeCp(attacker, config.atkLevel, config.atkIV, config.defIV, config.staIV);

  return {
    attacker,
    defender,
    fastMove,
    chargedMove,
    defFast,
    defCharged,
    attackerCp,
    atkStat,
    defStat,
    staStat,
    fastDmg,
    chargedDmgBase,
    chargedDmg,
    fastEff,
    chargedEff,
    fastSTAB,
    chargedSTAB,
    fastWeather,
    chargedWeather,
    fastMega,
    chargedMega,
    bossFastEff,
    bossChargedEff,
    fastsNeeded,
    cycleDmg,
    cycleTime,
    dps,
    bossDps,
    ttf,
    tdo,
    bossHp,
    timeToWin,
    faintsSolo,
    faintsTeam,
    teamSize,
    totalTimeWithRelobby,
    raidTime,
    canSolo,
    recommended,
    doubleWeakTypes,
    weakTypes,
  };
}

export function rankAttackerMovesets(config: BattleConfig): MovesetRankEntry[] {
  const attacker = POKEMON_MAP[config.attackerId];
  if (!attacker) return [];

  const fastList = getPokemonNativeMoves(attacker, 'fast');
  const chargedList = getPokemonNativeMoves(attacker, 'charged');

  if (fastList.length === 0 || chargedList.length === 0) return [];

  const entries: MovesetRankEntry[] = [];
  for (const fast of fastList) {
    for (const charged of chargedList) {
      const res = calculateRaidBattle({
        ...config,
        atkFastId: fast.id,
        atkChargedId: charged.id,
      });
      if (res) {
        entries.push({
          fastMove: fast,
          chargedMove: charged,
          dps: res.dps,
          tdo: res.tdo,
          timeToWin: res.timeToWin,
          canSolo: res.canSolo,
          fastEff: res.fastEff,
          chargedEff: res.chargedEff,
          fastSTAB: res.fastSTAB,
          chargedSTAB: res.chargedSTAB,
          isCurrent: fast.id === config.atkFastId && charged.id === config.atkChargedId,
        });
      }
    }
  }

  return entries.sort((a, b) => b.dps - a.dps);
}

export function rankTopCounters(
  config: BattleConfig,
  filters: TopCounterFilters,
  sortBy: TopCounterSort,
  counterLevel: number,
  limit = 30
): TopCounterEntry[] {
  const defender = POKEMON_MAP[config.defenderId];
  const defFast = MOVES_MAP[config.defFastId];
  const defCharged = MOVES_MAP[config.defChargedId];

  if (!defender || !defFast || !defCharged) return [];

  const cpm = getCPM(counterLevel);
  const adventureAtkMult = config.adventureEffect === 'blade' ? 1.1 : 1;
  const adventureDefMult = config.adventureEffect === 'bash' ? 1.1 : 1;

  const defTypes: PokemonType[] = [config.defType1];
  if (config.defType2 && config.defType2 !== config.defType1) {
    defTypes.push(config.defType2);
  }

  let bossMultiplier = 0.79;
  if (config.raidTier === '1') bossMultiplier = 0.5974;
  else if (config.raidTier === '3') bossMultiplier = 0.73;

  const bossDef = (defender.def + 15) * bossMultiplier;
  const bossShadowAtkMult = config.bossShadow ? 1.2 : 1;
  const bossAtk = (defender.atk + 15) * bossMultiplier * bossShadowAtkMult;
  const bossFastsNeeded = Math.ceil((defCharged.energy || 50) / (defFast.energy || 5));
  const bossCycleTime = bossFastsNeeded * defFast.duration + defCharged.duration;
  const bossHp = getRaidBossHp(config.raidTier, config.customHp);
  const raidTime = 300;
  const relobby = 10;

  const sharedAtkMult = config.friendship * adventureAtkMult;
  const allyMega = getAllyMega(config);
  const bossFastWeather = getWeatherMultiplier(defFast.type, config.weather);
  const bossChargedWeather = getWeatherMultiplier(defCharged.type, config.weather);

  const results: TopCounterEntry[] = [];

  for (let i = 0; i < POKEMON_LIST.length; i++) {
    const p = POKEMON_LIST[i];
    if (p.quick.length === 0 || p.charged.length === 0) continue;

    if (!filters.includeUnreleased && !p.released) continue;

    const isShadow = p.id.endsWith('_shadow');
    if (!filters.includeShadow && isShadow) continue;

    if (!filters.includeMega && isMegaOrPrimal(p)) continue;

    let atkStat = (p.atk + 15) * cpm;
    let defStat = (p.def + 15) * cpm * adventureDefMult;
    const staStat = Math.max(1, Math.floor((p.sta + 15) * cpm));

    if (isShadow) {
      atkStat *= 1.2;
      defStat *= 0.833;
    }

    const bossFastEff = getEffectiveness(defFast.type, p.types);
    const bossChargedEff = getEffectiveness(defCharged.type, p.types);
    const bossFastDmg = computeDamage(defFast.power, bossAtk, defStat, bossFastEff * bossFastWeather);
    const bossChargedDmg = computeDamage(
      defCharged.power,
      bossAtk,
      defStat,
      bossChargedEff * bossChargedWeather * config.dodgeBoss
    );
    const bossCycleDmg = bossFastsNeeded * bossFastDmg + bossChargedDmg;
    const bossDps = bossCycleDmg / bossCycleTime;
    const ttf = staStat / Math.max(bossDps, 0.01);

    // Resolve native fast & charged moves
    const fastMoves: Move[] = [];
    for (let f = 0; f < p.quick.length; f++) {
      const m = MOVES_MAP[p.quick[f]];
      if (m && m.category === 'fast') fastMoves.push(m);
    }
    if (fastMoves.length === 0) continue;

    const chargedMoves: Move[] = [];
    for (let c = 0; c < p.charged.length; c++) {
      const m = MOVES_MAP[p.charged[c]];
      if (m && m.category === 'charged') chargedMoves.push(m);
    }
    if (chargedMoves.length === 0) continue;

    let bestScore = -1;
    let bestEntry: TopCounterEntry | null = null;

    for (let f = 0; f < fastMoves.length; f++) {
      const fastMove = fastMoves[f];
      const fastEff = getEffectiveness(fastMove.type, defTypes);
      const fastSTAB = getSTAB(fastMove.type, p.types);
      const fastDmg = computeDamage(
        fastMove.power,
        atkStat,
        bossDef,
        fastSTAB *
          fastEff *
          getWeatherMultiplier(fastMove.type, config.weather) *
          getMegaMultiplier(fastMove.type, p, allyMega) *
          sharedAtkMult
      );
      const energyPerFast = fastMove.energy || 5;

      for (let c = 0; c < chargedMoves.length; c++) {
        const chargedMove = chargedMoves[c];
        const chargedEff = getEffectiveness(chargedMove.type, defTypes);
        const chargedSTAB = getSTAB(chargedMove.type, p.types);
        const chargedDmgBase = computeDamage(
          chargedMove.power,
          atkStat,
          bossDef,
          chargedSTAB *
            chargedEff *
            getWeatherMultiplier(chargedMove.type, config.weather) *
            getMegaMultiplier(chargedMove.type, p, allyMega) *
            sharedAtkMult
        );
        const chargedDmg = chargedDmgBase * config.partyPower;

        const fastsNeeded = Math.ceil((chargedMove.energy || 50) / energyPerFast);
        const cycleTime = fastsNeeded * fastMove.duration + chargedMove.duration;
        const cycleDmg = fastsNeeded * fastDmg + chargedDmg;
        const dps = cycleDmg / cycleTime;
        const tdo = dps * ttf;
        const er = Math.pow(dps * dps * dps * tdo, 0.25);

        const score = sortBy === 'dps' ? dps : sortBy === 'tdo' ? tdo : er;

        if (score > bestScore) {
          bestScore = score;
          const timeToWin = bossHp / Math.max(dps, 0.01);
          const faintsSolo = Math.ceil(bossHp / Math.max(tdo, 1));
          const totalTimeWithRelobby = timeToWin + Math.max(0, faintsSolo - 1) * relobby;
          const canSolo = totalTimeWithRelobby <= raidTime && faintsSolo <= 6;
          const recommended = Math.max(1, Math.ceil(totalTimeWithRelobby / raidTime));

          bestEntry = {
            pokemon: p,
            fastMove,
            chargedMove,
            isShadow,
            attackerCp: computeCp(p, counterLevel, 15, 15, 15),
            dps,
            tdo,
            er,
            timeToWin,
            totalTimeWithRelobby,
            recommended,
            canSolo,
            fastEff,
            chargedEff,
            fastSTAB,
            chargedSTAB,
          };
        }
      }
    }

    if (bestEntry) {
      results.push(bestEntry);
    }
  }

  results.sort((a, b) => {
    if (sortBy === 'dps') return b.dps - a.dps;
    if (sortBy === 'tdo') return b.tdo - a.tdo;
    return b.er - a.er;
  });

  return results.slice(0, limit);
}

