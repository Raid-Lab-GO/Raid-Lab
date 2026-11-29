// PvP IV Stat Product ranking for Great League (1500), Ultra League (2500), and Master League.
// Formulas match Pokémon GO's stat & CP calculation (see stats.ts for CPM table sources).
import type { Pokemon } from './types';
import { computeCp, getCPM } from './stats';

export type PvpLeague = 'great' | 'ultra' | 'master';

export const PVP_LEAGUE_CAPS: Record<PvpLeague, number> = {
  great: 1500,
  ultra: 2500,
  master: Infinity,
};

export interface PvpSpreadMetrics {
  atkIV: number;
  defIV: number;
  staIV: number;
  level: number;
  cp: number;
  atk: number;
  def: number;
  sta: number;
  statProduct: number;
}

export interface PvpRankResult {
  league: PvpLeague;
  cpCap: number;
  rank: number;
  totalSpreads: number;
  percentOfMax: number;
  spread: PvpSpreadMetrics;
  bestSpread: PvpSpreadMetrics;
}

/** Finds the highest half-level (up to maxLevel) whose CP fits within cpCap. */
export function evaluatePvpSpread(
  pokemon: Pokemon,
  atkIV: number,
  defIV: number,
  staIV: number,
  cpCap: number,
  maxLevel: number = 50
): PvpSpreadMetrics {
  let chosenLevel = 1;
  let chosenCp = computeCp(pokemon, 1, atkIV, defIV, staIV);

  // Step down from maxLevel in 0.5-level increments; first level <= cpCap is optimal.
  for (let half = Math.round(maxLevel * 2); half >= 2; half--) {
    const lv = half / 2;
    const cp = computeCp(pokemon, lv, atkIV, defIV, staIV);
    if (cp <= cpCap) {
      chosenLevel = lv;
      chosenCp = cp;
      break;
    }
  }

  const cpm = getCPM(chosenLevel);
  const atk = (pokemon.atk + atkIV) * cpm;
  const def = (pokemon.def + defIV) * cpm;
  // Game Master: HP is floored to an integer (minimum 10).
  const sta = Math.max(10, Math.floor((pokemon.sta + staIV) * cpm));
  const statProduct = atk * def * sta;

  return {
    atkIV,
    defIV,
    staIV,
    level: chosenLevel,
    cp: chosenCp,
    atk,
    def,
    sta,
    statProduct,
  };
}

/**
 * Ranks an IV spread among all valid combinations (ivFloor..15) for a given league.
 * Higher stat product ranks better (Rank 1 = highest possible stat product).
 */
export function rankPvpSpread(
  pokemon: Pokemon,
  atkIV: number,
  defIV: number,
  staIV: number,
  league: PvpLeague,
  maxLevel: number = 50,
  ivFloor: number = 0
): PvpRankResult {
  const cpCap = PVP_LEAGUE_CAPS[league];
  const floor = Math.max(0, Math.min(15, Math.floor(ivFloor)));
  const target = evaluatePvpSpread(pokemon, atkIV, defIV, staIV, cpCap, maxLevel);

  let best: PvpSpreadMetrics = target;
  let betterCount = 0;
  let totalSpreads = 0;

  for (let a = floor; a <= 15; a++) {
    for (let d = floor; d <= 15; d++) {
      for (let s = floor; s <= 15; s++) {
        totalSpreads++;
        const cand = evaluatePvpSpread(pokemon, a, d, s, cpCap, maxLevel);
        if (cand.statProduct > best.statProduct) best = cand;
        if (cand.statProduct > target.statProduct + 1e-6) betterCount++;
      }
    }
  }

  return {
    league,
    cpCap,
    rank: betterCount + 1,
    totalSpreads,
    percentOfMax: best.statProduct > 0 ? (target.statProduct / best.statProduct) * 100 : 100,
    spread: target,
    bestSpread: best,
  };
}
