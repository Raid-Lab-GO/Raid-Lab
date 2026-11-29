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

function clampIv(iv: number, minIv: number = 0): number {
  const lo = Math.max(0, Math.min(15, Math.floor(minIv)));
  return Number.isFinite(iv) ? Math.min(15, Math.max(lo, Math.round(iv))) : lo;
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
  const a = clampIv(atkIV, 0);
  const d = clampIv(defIV, 0);
  const s = clampIv(staIV, 0);
  const safeMaxHalf = Math.max(2, Math.min(102, Math.round((Number.isFinite(maxLevel) ? maxLevel : 50) * 2)));

  let chosenLevel = 1;
  let chosenCp = computeCp(pokemon, 1, a, d, s);

  // Step down from maxLevel in 0.5-level increments; first level <= cpCap is optimal.
  for (let half = safeMaxHalf; half >= 2; half--) {
    const lv = half / 2;
    const cp = computeCp(pokemon, lv, a, d, s);
    if (cp <= cpCap) {
      chosenLevel = lv;
      chosenCp = cp;
      break;
    }
  }

  const cpm = getCPM(chosenLevel);
  const atk = (pokemon.atk + a) * cpm;
  const def = (pokemon.def + d) * cpm;
  // Game Master: HP is floored to an integer (minimum 10).
  const sta = Math.max(10, Math.floor((pokemon.sta + s) * cpm));
  const statProduct = atk * def * sta;

  return {
    atkIV: a,
    defIV: d,
    staIV: s,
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
 * Target IVs below `ivFloor` are clamped into `[ivFloor, 15]` so `spread` and `bestSpread`
 * always belong to the legal `[ivFloor..15]^3` space (`1 <= rank <= totalSpreads`).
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
  const cpCap = PVP_LEAGUE_CAPS[league] ?? Infinity;
  const floor = Number.isFinite(ivFloor) ? Math.max(0, Math.min(15, Math.floor(ivFloor))) : 0;
  const target = evaluatePvpSpread(
    pokemon,
    clampIv(atkIV, floor),
    clampIv(defIV, floor),
    clampIv(staIV, floor),
    cpCap,
    maxLevel
  );

  let best: PvpSpreadMetrics | null = null;
  let betterCount = 0;
  let totalSpreads = 0;

  for (let a = floor; a <= 15; a++) {
    for (let d = floor; d <= 15; d++) {
      for (let s = floor; s <= 15; s++) {
        totalSpreads++;
        const cand = evaluatePvpSpread(pokemon, a, d, s, cpCap, maxLevel);
        if (!best || cand.statProduct > best.statProduct) best = cand;
        if (cand.statProduct > target.statProduct + 1e-6) betterCount++;
      }
    }
  }

  const bestSpread = best ?? target;
  return {
    league,
    cpCap,
    rank: Math.min(totalSpreads, betterCount + 1),
    totalSpreads,
    percentOfMax: bestSpread.statProduct > 0 ? (target.statProduct / bestSpread.statProduct) * 100 : 100,
    spread: target,
    bestSpread,
  };
}
