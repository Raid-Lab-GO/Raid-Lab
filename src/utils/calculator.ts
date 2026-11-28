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

const CPM_TABLE: Record<number, number> = {
  1: 0.094,
  2: 0.135,
  3: 0.166,
  4: 0.192,
  5: 0.215,
  6: 0.236,
  7: 0.255,
  8: 0.273,
  9: 0.29,
  10: 0.306,
  15: 0.398,
  20: 0.479,
  25: 0.55,
  30: 0.597,
  35: 0.667,
  40: 0.7903,
  41: 0.7953,
  45: 0.815,
  50: 0.8403,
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

export function getCPM(level: number): number {
  let closest = 40;
  for (const key of Object.keys(CPM_TABLE)) {
    const l = parseFloat(key);
    if (Math.abs(l - level) < Math.abs(closest - level)) {
      closest = l;
    }
  }
  return CPM_TABLE[closest] || 0.79;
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
  const fastDmg =
    Math.floor(
      0.5 *
        fastMove.power *
        (atkStat / bossDef) *
        fastSTAB *
        fastEff *
        config.weather *
        config.friendship *
        config.megaBoost *
        adventureAtkMult
    ) + 1;

  const chargedDmgBase =
    Math.floor(
      0.5 *
        chargedMove.power *
        (atkStat / bossDef) *
        chargedSTAB *
        chargedEff *
        config.weather *
        config.friendship *
        config.megaBoost *
        adventureAtkMult
    ) + 1;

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
  const bossFastDmg = Math.floor(0.5 * defFast.power * (bossAtk / defStat) * bossFastEff) + 1;
  const bossChargedDmg =
    Math.floor(0.5 * defCharged.power * (bossAtk / defStat) * bossChargedEff * config.dodgeBoss) + 1;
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

  const baseAtkFactor =
    0.5 * config.weather * config.friendship * config.megaBoost * adventureAtkMult;

  const results: TopCounterEntry[] = [];

  for (let i = 0; i < POKEMON_LIST.length; i++) {
    const p = POKEMON_LIST[i];
    if (p.quick.length === 0 || p.charged.length === 0) continue;

    if (!filters.includeUnreleased && !p.released) continue;

    const isShadow = p.id.endsWith('_shadow');
    if (!filters.includeShadow && isShadow) continue;

    const isMegaOrPrimal = p.id.includes('_mega') || p.id.includes('_primal');
    if (!filters.includeMega && isMegaOrPrimal) continue;

    let atkStat = (p.atk + 15) * cpm;
    let defStat = (p.def + 15) * cpm * adventureDefMult;
    const staStat = Math.max(1, Math.floor((p.sta + 15) * cpm));

    if (isShadow) {
      atkStat *= 1.2;
      defStat *= 0.833;
    }

    const bossFastEff = getEffectiveness(defFast.type, p.types);
    const bossChargedEff = getEffectiveness(defCharged.type, p.types);
    const bossFastDmg = Math.floor(0.5 * defFast.power * (bossAtk / defStat) * bossFastEff) + 1;
    const bossChargedDmg =
      Math.floor(
        0.5 * defCharged.power * (bossAtk / defStat) * bossChargedEff * config.dodgeBoss
      ) + 1;
    const bossCycleDmg = bossFastsNeeded * bossFastDmg + bossChargedDmg;
    const bossDps = bossCycleDmg / bossCycleTime;
    const ttf = staStat / Math.max(bossDps, 0.01);

    const atkRatio = atkStat / bossDef;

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
      const fastDmg =
        Math.floor(baseAtkFactor * fastMove.power * atkRatio * fastSTAB * fastEff) + 1;
      const energyPerFast = fastMove.energy || 5;

      for (let c = 0; c < chargedMoves.length; c++) {
        const chargedMove = chargedMoves[c];
        const chargedEff = getEffectiveness(chargedMove.type, defTypes);
        const chargedSTAB = getSTAB(chargedMove.type, p.types);
        const chargedDmgBase =
          Math.floor(baseAtkFactor * chargedMove.power * atkRatio * chargedSTAB * chargedEff) + 1;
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

