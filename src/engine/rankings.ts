// Rankings: best movesets for one attacker, and top counters for a boss.
import {
  adventureDefMult,
  attackerContext,
  bossPressure,
  evaluate,
  matchupContext,
  soloTimeline,
  trainersNeeded,
  type AttackerContext,
  type BossPressure,
  type MatchupContext,
} from './battleModel';
import { MOVES_MAP, POKEMON_LIST, POKEMON_MAP } from './gameData';
import { isMegaOrPrimal } from './modifiers';
import { getBossMovesets, getPokemonNativeMoves, isEliteMove, type BossMoveset } from './moves';
import { getRaidTierInfo } from './raidTiers';
import { computeCp } from './stats';
import type {
  BattleConfig,
  BossMovesetMode,
  Move,
  MovesetRankEntry,
  Pokemon,
  TopCounterEntry,
  TopCounterFilters,
  TopCounterSort,
} from '../types/pokemon';

/** Boss movesets used for ranking, per the config's bossMovesetMode. */
function bossMovesetsFor(config: BattleConfig, defender: Pokemon): BossMoveset[] {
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
function pressuresFor(att: AttackerContext, bossSets: BossMoveset[], ctx: MatchupContext) {
  return bossSets.map((b) =>
    bossPressure(ctx.bossAtk, att.defStat, att.pokemon.types, b.fast, b.charged, ctx.weather, ctx.dodging)
  );
}

function aggregateOverBoss(
  att: AttackerContext,
  fastMove: Move,
  chargedMove: Move,
  bossSets: BossMoveset[],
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
        const agg = aggregateOverBoss(
          att,
          fastMove,
          chargedMove,
          bossSets,
          ctx,
          config.bossMovesetMode,
          sortBy,
          pressures
        );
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
