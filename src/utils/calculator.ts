import pokemonJson from '../data/pokemon.json';
import movesJson from '../data/moves.json';
import type {
  BattleConfig,
  BossMovesetMode,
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

// ---------------------------------------------------------------------------
// Raid tiers
// ---------------------------------------------------------------------------

export interface RaidTierInfo {
  /** Boss HP. */
  hp: number;
  /** Boss CP multiplier (raid bosses use 15/15/15 IVs). */
  cpm: number;
  /** Battle timer in seconds. */
  timer: number;
}

// Boss HP, CPM and timers are server-side (not in the game master); these are
// the values the community has measured. Tier 7 (Super Mega) HP is unverified.
export const RAID_TIERS: Record<Exclude<RaidTier, 'custom'>, RaidTierInfo> = {
  '1': { hp: 600, cpm: 0.5974, timer: 180 },
  '3': { hp: 3600, cpm: 0.73, timer: 180 },
  '4': { hp: 9000, cpm: 0.79, timer: 300 },
  '5': { hp: 15000, cpm: 0.79, timer: 300 },
  '6': { hp: 22500, cpm: 0.79, timer: 300 },
  '7': { hp: 25000, cpm: 0.79, timer: 300 },
};

export function getRaidTierInfo(tier: RaidTier, customHp: number): RaidTierInfo {
  if (tier === 'custom') {
    return { hp: Math.max(100, customHp || 25000), cpm: 0.79, timer: 300 };
  }
  return RAID_TIERS[tier] ?? RAID_TIERS['5'];
}

export function getRaidBossHp(tier: RaidTier, customHp: number): number {
  return getRaidTierInfo(tier, customHp).hp;
}

// ---------------------------------------------------------------------------
// Battle constants (game master BATTLE_SETTINGS unless noted)
// ---------------------------------------------------------------------------

export const BATTLE = {
  /** enemyAttackInterval is 1.5s; bosses wait 1.5–2.5s between moves, 2.0s on average. */
  bossAttackDelay: 2.0,
  /** Chance the boss uses its charged move when it can (it has spare energy all raid long). */
  bossChargedChance: 0.5,
  /** energyDeltaPerHealthLost */
  energyPerHpLost: 0.5,
  /** dodgeDurationMs */
  dodgeSeconds: 0.5,
  /** 1 - dodgeDamageReductionPercent */
  dodgeDamageMult: 0.25,
  /** swapDurationMs: switching to the next Pokémon after a faint. */
  swapSeconds: 1,
  /** Rejoining the lobby after the whole party of 6 has fainted (measured, not in the GM). */
  relobbySeconds: 10,
  partySize: 6,
  maxTrainers: 20,
  shadowAtkMult: 1.2,
  shadowDefMult: 0.8333333,
} as const;

// ---------------------------------------------------------------------------
// Moves
// ---------------------------------------------------------------------------

export function isEliteMove(pokemon: Pokemon, moveId: string): boolean {
  return pokemon.elite?.includes(moveId) ?? false;
}

export function getPokemonNativeMoves(
  pokemon: Pokemon,
  category: 'fast' | 'charged',
  options: { includeElite?: boolean } = {}
): Move[] {
  const includeElite = options.includeElite ?? true;
  const ids = category === 'fast' ? pokemon.quick : pokemon.charged;
  const resolved: Move[] = [];
  const seen = new Set<string>();
  for (const id of ids) {
    if (!includeElite && isEliteMove(pokemon, id)) continue;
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

/**
 * Boss movesets to evaluate. Raid bosses don't use Elite TM moves, so those are
 * left out unless they are the only option.
 */
export function getBossMovesets(defender: Pokemon): { fast: Move; charged: Move }[] {
  const pick = (cat: 'fast' | 'charged') => {
    const regular = getPokemonNativeMoves(defender, cat, { includeElite: false });
    return regular.length ? regular : getPokemonNativeMoves(defender, cat);
  };
  const out: { fast: Move; charged: Move }[] = [];
  for (const fast of pick('fast')) for (const charged of pick('charged')) out.push({ fast, charged });
  return out;
}

// ---------------------------------------------------------------------------
// Core model
// ---------------------------------------------------------------------------

/** Boss damage per second against one attacker, and how often it fires charged moves. */
export function bossPressure(
  bossAtk: number,
  attackerDef: number,
  attackerTypes: PokemonType[],
  bossFast: Move,
  bossCharged: Move,
  weather: WeatherCondition,
  dodging: boolean
): { dps: number; fastDmg: number; chargedDmg: number; chargedPerSec: number; fastEff: number; chargedEff: number } {
  const fastEff = getEffectiveness(bossFast.type, attackerTypes);
  const chargedEff = getEffectiveness(bossCharged.type, attackerTypes);
  const fastDmg = computeDamage(
    bossFast.power,
    bossAtk,
    attackerDef,
    fastEff * getWeatherMultiplier(bossFast.type, weather)
  );
  const chargedDmg = computeDamage(
    bossCharged.power,
    bossAtk,
    attackerDef,
    chargedEff * getWeatherMultiplier(bossCharged.type, weather) * (dodging ? BATTLE.dodgeDamageMult : 1)
  );
  const p = BATTLE.bossChargedChance;
  const avgInterval =
    (1 - p) * (bossFast.duration + BATTLE.bossAttackDelay) +
    p * (bossCharged.duration + BATTLE.bossAttackDelay);
  return {
    dps: ((1 - p) * fastDmg + p * chargedDmg) / avgInterval,
    fastDmg,
    chargedDmg,
    chargedPerSec: p / avgInterval,
    fastEff,
    chargedEff,
  };
}

/**
 * Attacker DPS in steady state. Energy comes from fast moves and from damage
 * taken (0.5 per HP lost); leftover energy carries over, so the rates are
 * continuous rather than whole cycles. Time spent dodging is time not attacking.
 */
export function attackerRates(
  fastMove: Move,
  fastDmg: number,
  chargedMove: Move,
  chargedDmg: number,
  incomingDps: number,
  dodgeTimeFraction: number
): { dps: number; fastPerSec: number; chargedPerSec: number; energyFromDamage: number } {
  const available = Math.max(0, 1 - dodgeTimeFraction);
  const fe = Math.max(0, fastMove.energy);
  const ce = Math.max(1, chargedMove.energy || 50);
  const fd = Math.max(0.1, fastMove.duration);
  const cd = Math.max(0.1, chargedMove.duration);
  const energyFromDamage = BATTLE.energyPerHpLost * incomingDps;

  let fastPerSec = (available - (energyFromDamage * cd) / ce) / (fd + (fe * cd) / ce);
  let chargedPerSec: number;
  if (fastPerSec <= 0) {
    // Damage taken alone fills the bar faster than charged moves can be thrown.
    fastPerSec = 0;
    chargedPerSec = available / cd;
  } else {
    chargedPerSec = (fastPerSec * fe + energyFromDamage) / ce;
  }
  return {
    dps: fastPerSec * fastDmg + chargedPerSec * chargedDmg,
    fastPerSec,
    chargedPerSec,
    energyFromDamage,
  };
}

/** Time to beat `hp` with one trainer's chain of attackers, including swaps and relobbies. */
export function soloTimeline(
  hp: number,
  dps: number,
  tdo: number
): { pokemonUsed: number; faints: number; fightTime: number; overhead: number; total: number } {
  const pokemonUsed = Math.max(1, Math.ceil(hp / Math.max(tdo, 1)));
  const faints = pokemonUsed - 1;
  const relobbies = Math.floor(faints / BATTLE.partySize);
  const overhead = (faints - relobbies) * BATTLE.swapSeconds + relobbies * BATTLE.relobbySeconds;
  const fightTime = hp / Math.max(dps, 0.01);
  return { pokemonUsed, faints, fightTime, overhead, total: fightTime + overhead };
}

/** Smallest group of identical trainers that beats the boss before the timer runs out. */
export function trainersNeeded(
  hp: number,
  dps: number,
  tdo: number,
  timer: number
): { trainers: number; faints: number; time: number } {
  let last = soloTimeline(hp, dps, tdo);
  for (let n = 1; n <= BATTLE.maxTrainers; n++) {
    last = soloTimeline(hp / n, dps, tdo);
    if (last.total <= timer) return { trainers: n, faints: last.faints, time: last.total };
  }
  return { trainers: BATTLE.maxTrainers, faints: last.faints, time: last.total };
}

interface AttackerContext {
  pokemon: Pokemon;
  atkStat: number;
  defStat: number;
  hp: number;
}

interface MatchupContext {
  bossAtk: number;
  bossDef: number;
  defTypes: PokemonType[];
  weather: WeatherCondition;
  dodging: boolean;
  /** friendship × adventure effect */
  sharedAtkMult: number;
  allyMega: Pokemon | null;
  partyPower: number;
}

type BossPressure = ReturnType<typeof bossPressure>;

function evaluate(
  att: AttackerContext,
  fastMove: Move,
  chargedMove: Move,
  bossFast: Move,
  bossCharged: Move,
  ctx: MatchupContext,
  precomputedBoss?: BossPressure
) {
  const fastEff = getEffectiveness(fastMove.type, ctx.defTypes);
  const chargedEff = getEffectiveness(chargedMove.type, ctx.defTypes);
  const fastSTAB = getSTAB(fastMove.type, att.pokemon.types);
  const chargedSTAB = getSTAB(chargedMove.type, att.pokemon.types);
  const fastWeather = getWeatherMultiplier(fastMove.type, ctx.weather);
  const chargedWeather = getWeatherMultiplier(chargedMove.type, ctx.weather);
  const fastMega = getMegaMultiplier(fastMove.type, att.pokemon, ctx.allyMega);
  const chargedMega = getMegaMultiplier(chargedMove.type, att.pokemon, ctx.allyMega);

  const fastDmg = computeDamage(
    fastMove.power,
    att.atkStat,
    ctx.bossDef,
    fastSTAB * fastEff * fastWeather * fastMega * ctx.sharedAtkMult
  );
  const chargedDmgBase = computeDamage(
    chargedMove.power,
    att.atkStat,
    ctx.bossDef,
    chargedSTAB * chargedEff * chargedWeather * chargedMega * ctx.sharedAtkMult
  );
  // partyPower is the average multiplier on charged moves (2 = every one doubled).
  const chargedDmg = chargedDmgBase * ctx.partyPower;

  const boss =
    precomputedBoss ??
    bossPressure(ctx.bossAtk, att.defStat, att.pokemon.types, bossFast, bossCharged, ctx.weather, ctx.dodging);
  const dodgeTimeFraction = ctx.dodging
    ? Math.min(0.5, boss.chargedPerSec * BATTLE.dodgeSeconds)
    : 0;
  const rates = attackerRates(fastMove, fastDmg, chargedMove, chargedDmg, boss.dps, dodgeTimeFraction);
  const ttf = att.hp / Math.max(boss.dps, 0.01);
  const tdo = rates.dps * ttf;

  return {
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
    boss,
    rates,
    dodgeTimeFraction,
    dps: rates.dps,
    ttf,
    tdo,
  };
}

function attackerContext(
  pokemon: Pokemon,
  level: number,
  ivs: [number, number, number],
  shadow: boolean,
  defMult: number
): AttackerContext {
  const cpm = getCPM(level);
  let atkStat = (pokemon.atk + ivs[0]) * cpm;
  let defStat = (pokemon.def + ivs[1]) * cpm * defMult;
  if (shadow) {
    atkStat *= BATTLE.shadowAtkMult;
    defStat *= BATTLE.shadowDefMult;
  }
  const hp = Math.max(10, Math.floor((pokemon.sta + ivs[2]) * cpm));
  return { pokemon, atkStat, defStat, hp };
}

function matchupContext(config: BattleConfig, defender: Pokemon): MatchupContext {
  const tier = getRaidTierInfo(config.raidTier, config.customHp);
  const defTypes: PokemonType[] = [config.defType1];
  if (config.defType2 && config.defType2 !== config.defType1) defTypes.push(config.defType2);
  const adventureAtkMult = config.adventureEffect === 'blade' ? 1.1 : 1;
  return {
    bossAtk: (defender.atk + 15) * tier.cpm * (config.bossShadow ? BATTLE.shadowAtkMult : 1),
    bossDef: (defender.def + 15) * tier.cpm,
    defTypes,
    weather: config.weather,
    dodging: config.dodgeBoss < 1,
    sharedAtkMult: config.friendship * adventureAtkMult,
    allyMega: getAllyMega(config),
    partyPower: config.partyPower || 1,
  };
}

const adventureDefMult = (config: BattleConfig) => (config.adventureEffect === 'bash' ? 1.1 : 1);

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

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

  const att = attackerContext(
    attacker,
    config.atkLevel,
    [config.atkIV, config.defIV, config.staIV],
    config.atkShadow,
    adventureDefMult(config)
  );
  const ctx = matchupContext(config, defender);
  const tier = getRaidTierInfo(config.raidTier, config.customHp);
  const ev = evaluate(att, fastMove, chargedMove, defFast, defCharged, ctx);
  const { doubleWeakTypes, weakTypes } = getDefensiveWeaknesses(ctx.defTypes);

  const solo = soloTimeline(tier.hp, ev.dps, ev.tdo);
  const group = trainersNeeded(tier.hp, ev.dps, ev.tdo, tier.timer);

  // A whole cycle (enough fast moves for one charged move, ignoring damage-taken
  // energy) is still shown as a readable breakdown.
  const fastsNeeded = Math.ceil(Math.max(1, chargedMove.energy || 50) / Math.max(1, fastMove.energy || 1));
  const cycleTime = fastsNeeded * fastMove.duration + chargedMove.duration;
  const cycleDmg = fastsNeeded * ev.fastDmg + ev.chargedDmg;

  return {
    attacker,
    defender,
    fastMove,
    chargedMove,
    defFast,
    defCharged,
    attackerCp: computeCp(attacker, config.atkLevel, config.atkIV, config.defIV, config.staIV),
    atkStat: att.atkStat,
    defStat: att.defStat,
    staStat: att.hp,
    fastDmg: ev.fastDmg,
    chargedDmgBase: ev.chargedDmgBase,
    chargedDmg: ev.chargedDmg,
    fastEff: ev.fastEff,
    chargedEff: ev.chargedEff,
    fastSTAB: ev.fastSTAB,
    chargedSTAB: ev.chargedSTAB,
    fastWeather: ev.fastWeather,
    chargedWeather: ev.chargedWeather,
    fastMega: ev.fastMega,
    chargedMega: ev.chargedMega,
    bossFastEff: ev.boss.fastEff,
    bossChargedEff: ev.boss.chargedEff,
    fastsNeeded,
    cycleDmg,
    cycleTime,
    dps: ev.dps,
    bossDps: ev.boss.dps,
    ttf: ev.ttf,
    tdo: ev.tdo,
    bossHp: tier.hp,
    timeToWin: solo.fightTime,
    faintsSolo: solo.faints,
    faintsTeam: group.faints,
    teamSize: group.trainers,
    teamTime: group.time,
    dodgeTimeFraction: ev.dodgeTimeFraction,
    energyFromDamagePerSec: ev.rates.energyFromDamage,
    totalTimeWithRelobby: solo.total,
    raidTime: tier.timer,
    canSolo: solo.total <= tier.timer,
    recommended: group.trainers,
    doubleWeakTypes,
    weakTypes,
  };
}

/** Boss movesets used for ranking, per the config's bossMovesetMode. */
function bossMovesetsFor(config: BattleConfig, defender: Pokemon): { fast: Move; charged: Move }[] {
  const selectedFast = MOVES_MAP[config.defFastId];
  const selectedCharged = MOVES_MAP[config.defChargedId];
  if (config.bossMovesetMode === 'selected' || !config.bossMovesetMode) {
    return selectedFast && selectedCharged ? [{ fast: selectedFast, charged: selectedCharged }] : [];
  }
  const all = getBossMovesets(defender);
  return all.length ? all : selectedFast && selectedCharged ? [{ fast: selectedFast, charged: selectedCharged }] : [];
}

const erOf = (dps: number, tdo: number) => Math.pow(Math.max(0, dps * dps * dps * tdo), 0.25);

/** Average (or worst case) of an attacker moveset over the boss movesets. */
function pressuresFor(att: AttackerContext, bossSets: { fast: Move; charged: Move }[], ctx: MatchupContext) {
  return bossSets.map((b) =>
    bossPressure(ctx.bossAtk, att.defStat, att.pokemon.types, b.fast, b.charged, ctx.weather, ctx.dodging)
  );
}

function aggregateOverBoss(
  att: AttackerContext,
  fastMove: Move,
  chargedMove: Move,
  bossSets: { fast: Move; charged: Move }[],
  ctx: MatchupContext,
  mode: BossMovesetMode,
  sortBy: TopCounterSort,
  pressures: BossPressure[]
) {
  let sumDps = 0;
  let sumTdo = 0;
  let worst: ReturnType<typeof evaluate> | null = null;
  let worstScore = Infinity;
  let first: ReturnType<typeof evaluate> | null = null;
  for (let i = 0; i < bossSets.length; i++) {
    const b = bossSets[i];
    const ev = evaluate(att, fastMove, chargedMove, b.fast, b.charged, ctx, pressures[i]);
    if (!first) first = ev;
    sumDps += ev.dps;
    sumTdo += ev.tdo;
    const score = sortBy === 'dps' ? ev.dps : sortBy === 'tdo' ? ev.tdo : erOf(ev.dps, ev.tdo);
    if (score < worstScore) {
      worstScore = score;
      worst = ev;
    }
  }
  const base = first!;
  if (mode === 'worst' && worst) return { ev: worst, dps: worst.dps, tdo: worst.tdo };
  const n = bossSets.length;
  return { ev: base, dps: sumDps / n, tdo: sumTdo / n };
}

export function rankAttackerMovesets(config: BattleConfig): MovesetRankEntry[] {
  const attacker = POKEMON_MAP[config.attackerId];
  const defender = POKEMON_MAP[config.defenderId];
  if (!attacker || !defender) return [];

  const fastList = getPokemonNativeMoves(attacker, 'fast');
  const chargedList = getPokemonNativeMoves(attacker, 'charged');
  if (fastList.length === 0 || chargedList.length === 0) return [];

  const bossSets = bossMovesetsFor(config, defender);
  if (bossSets.length === 0) return [];
  const att = attackerContext(
    attacker,
    config.atkLevel,
    [config.atkIV, config.defIV, config.staIV],
    config.atkShadow,
    adventureDefMult(config)
  );
  const ctx = matchupContext(config, defender);
  const tier = getRaidTierInfo(config.raidTier, config.customHp);

  const pressures = pressuresFor(att, bossSets, ctx);
  const entries: MovesetRankEntry[] = [];
  for (const fast of fastList) {
    for (const charged of chargedList) {
      const agg = aggregateOverBoss(att, fast, charged, bossSets, ctx, config.bossMovesetMode, 'dps', pressures);
      const solo = soloTimeline(tier.hp, agg.dps, agg.tdo);
      entries.push({
        fastMove: fast,
        chargedMove: charged,
        dps: agg.dps,
        tdo: agg.tdo,
        timeToWin: solo.fightTime,
        canSolo: solo.total <= tier.timer,
        fastEff: agg.ev.fastEff,
        chargedEff: agg.ev.chargedEff,
        fastSTAB: agg.ev.fastSTAB,
        chargedSTAB: agg.ev.chargedSTAB,
        usesElite: isEliteMove(attacker, fast.id) || isEliteMove(attacker, charged.id),
        isCurrent: fast.id === config.atkFastId && charged.id === config.atkChargedId,
      });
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
  if (!defender) return [];
  const bossSets = bossMovesetsFor(config, defender);
  if (bossSets.length === 0) return [];

  const ctx = matchupContext(config, defender);
  const tier = getRaidTierInfo(config.raidTier, config.customHp);
  const defMult = adventureDefMult(config);
  const includeElite = filters.includeElite ?? true;
  const results: TopCounterEntry[] = [];

  for (const p of POKEMON_LIST) {
    if (p.quick.length === 0 || p.charged.length === 0) continue;
    if (!filters.includeUnreleased && !p.released) continue;
    const isShadow = p.id.endsWith('_shadow');
    if (!filters.includeShadow && isShadow) continue;
    if (!filters.includeMega && isMegaOrPrimal(p)) continue;

    let fastMoves = getPokemonNativeMoves(p, 'fast', { includeElite });
    // Hidden Power's type depends on hidden IVs, so don't let the ranking pick
    // the ideal type for free unless the Pokémon has nothing else.
    const nonHidden = fastMoves.filter((m) => !m.id.startsWith('HIDDEN_POWER'));
    if (nonHidden.length) fastMoves = nonHidden;
    const chargedMoves = getPokemonNativeMoves(p, 'charged', { includeElite });
    if (fastMoves.length === 0 || chargedMoves.length === 0) continue;

    const att = attackerContext(p, counterLevel, [15, 15, 15], isShadow, defMult);
    const pressures = pressuresFor(att, bossSets, ctx);
    let best: TopCounterEntry | null = null;
    let bestScore = -1;

    for (const fastMove of fastMoves) {
      for (const chargedMove of chargedMoves) {
        const agg = aggregateOverBoss(att, fastMove, chargedMove, bossSets, ctx, config.bossMovesetMode, sortBy, pressures);
        const er = erOf(agg.dps, agg.tdo);
        const score = sortBy === 'dps' ? agg.dps : sortBy === 'tdo' ? agg.tdo : er;
        if (score <= bestScore) continue;
        bestScore = score;
        best = {
          pokemon: p,
          fastMove,
          chargedMove,
          isShadow,
          usesElite: isEliteMove(p, fastMove.id) || isEliteMove(p, chargedMove.id),
          attackerCp: computeCp(p, counterLevel, 15, 15, 15),
          dps: agg.dps,
          tdo: agg.tdo,
          er,
          timeToWin: 0,
          totalTimeWithRelobby: 0,
          recommended: 1,
          canSolo: false,
          fastEff: agg.ev.fastEff,
          chargedEff: agg.ev.chargedEff,
          fastSTAB: agg.ev.fastSTAB,
          chargedSTAB: agg.ev.chargedSTAB,
        };
      }
    }
    if (best) {
      const solo = soloTimeline(tier.hp, best.dps, best.tdo);
      best.timeToWin = solo.fightTime;
      best.totalTimeWithRelobby = solo.total;
      best.canSolo = solo.total <= tier.timer;
      best.recommended = trainersNeeded(tier.hp, best.dps, best.tdo, tier.timer).trainers;
      results.push(best);
    }
  }

  results.sort((a, b) => {
    if (sortBy === 'dps') return b.dps - a.dps;
    if (sortBy === 'tdo') return b.tdo - a.tdo;
    return b.er - a.er;
  });

  if (filters.oneMega) {
    let megaSeen = false;
    return results
      .filter((e) => {
        if (!isMegaOrPrimal(e.pokemon)) return true;
        if (megaSeen) return false;
        megaSeen = true;
        return true;
      })
      .slice(0, limit);
  }
  return results.slice(0, limit);
}
