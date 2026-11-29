// The battle model: boss pressure, attacker energy/DPS, solo and group timelines.
// docs/dps-model.md explains every step; keep the two in sync.
import { getMegaMultiplier, getWeatherMultiplier } from './modifiers';
import { BATTLE, getRaidTierInfo } from './raidTiers';
import { computeDamage, getCPM } from './stats';
import { getEffectiveness, getSTAB } from './typeChart';
import type { BattleConfig, Move, Pokemon, PokemonType, WeatherCondition } from './types';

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
    (1 - p) * (bossFast.duration + BATTLE.bossAttackDelay) + p * (bossCharged.duration + BATTLE.bossAttackDelay);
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
  const safeHp = Number.isFinite(hp) && hp > 0 ? hp : 1;
  const safeDps = Number.isFinite(dps) && dps > 0.01 ? dps : 0.01;
  const safeTdo = Number.isFinite(tdo) && tdo > 1 ? tdo : 1;
  const pokemonUsed = Math.max(1, Math.ceil(safeHp / safeTdo));
  const faints = pokemonUsed - 1;
  const relobbies = Math.floor(faints / BATTLE.partySize);
  const overhead = (faints - relobbies) * BATTLE.swapSeconds + relobbies * BATTLE.relobbySeconds;
  const fightTime = safeHp / safeDps;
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

export interface AttackerContext {
  pokemon: Pokemon;
  atkStat: number;
  defStat: number;
  hp: number;
}

export interface MatchupContext {
  bossAtk: number;
  bossDef: number;
  defTypes: PokemonType[];
  weather: WeatherCondition;
  dodging: boolean;
  /** friendship × adventure effect */
  sharedAtkMult: number;
  /** Boost from a Mega ally: 1 (none), 1.1 or 1.3. */
  megaAllyBoost: number;
  partyPower: number;
}

export type BossPressure = ReturnType<typeof bossPressure>;

export function evaluate(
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
  const fastMega = getMegaMultiplier(fastMove.type, att.pokemon, ctx.megaAllyBoost);
  const chargedMega = getMegaMultiplier(chargedMove.type, att.pokemon, ctx.megaAllyBoost);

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
  const dodgeTimeFraction = ctx.dodging ? Math.min(0.5, boss.chargedPerSec * BATTLE.dodgeSeconds) : 0;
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

export function attackerContext(
  pokemon: Pokemon,
  level: number,
  ivs: [number, number, number],
  shadow: boolean,
  defMult: number
): AttackerContext {
  const cpm = getCPM(level);
  const clampIv = (v: number) => (Number.isFinite(v) ? Math.min(15, Math.max(0, v)) : 0);
  const safeDefMult = Number.isFinite(defMult) && defMult > 0 ? defMult : 1;
  let atkStat = (pokemon.atk + clampIv(ivs[0])) * cpm;
  let defStat = (pokemon.def + clampIv(ivs[1])) * cpm * safeDefMult;
  if (shadow) {
    atkStat *= BATTLE.shadowAtkMult;
    defStat *= BATTLE.shadowDefMult;
  }
  const hp = Math.max(10, Math.floor((pokemon.sta + clampIv(ivs[2])) * cpm));
  return { pokemon, atkStat, defStat, hp };
}

export function matchupContext(config: BattleConfig, defender: Pokemon): MatchupContext {
  const tier = getRaidTierInfo(config.raidTier, config.customHp);
  const defTypes: PokemonType[] = [config.defType1];
  if (config.defType2 && config.defType2 !== config.defType1) defTypes.push(config.defType2);
  const adventureAtkMult = config.adventureEffect === 'blade' ? 1.1 : 1;
  const safeFriendship = Number.isFinite(config.friendship) ? Math.min(1.5, Math.max(1, config.friendship)) : 1;
  const safeMegaAlly = Number.isFinite(config.megaAllyBoost) ? Math.min(1.5, Math.max(1, config.megaAllyBoost)) : 1;
  const safePartyPower = Number.isFinite(config.partyPower) ? Math.min(2, Math.max(1, config.partyPower)) : 1;
  return {
    bossAtk: (defender.atk + 15) * tier.cpm * (config.bossShadow ? BATTLE.shadowAtkMult : 1),
    bossDef: (defender.def + 15) * tier.cpm,
    defTypes,
    weather: config.weather,
    dodging: Number.isFinite(config.dodgeBoss) && config.dodgeBoss > 0 && config.dodgeBoss < 1,
    sharedAtkMult: safeFriendship * adventureAtkMult,
    megaAllyBoost: safeMegaAlly,
    partyPower: safePartyPower,
  };
}

export const adventureDefMult = (config: BattleConfig) => (config.adventureEffect === 'bash' ? 1.1 : 1);
