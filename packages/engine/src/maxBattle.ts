import { computeDamage, getCPM } from './stats';
import { getEffectiveness, getSTAB } from './typeChart';
import type { Pokemon, PokemonType } from './types';

export type MaxMoveLevel = 1 | 2 | 3;
export type MaxMoveKind = 'dynamax' | 'gigantamax';
export type MaxAttackTurns = 1 | 2 | 3;

export interface MaxBoss {
  types: PokemonType[];
  baseDefense: number;
  defenseCpm: number;
  hp: number;
}

export interface MaxAttacker {
  pokemon: Pick<Pokemon, 'atk' | 'types'>;
  level: number;
  attackIv: number;
  type: PokemonType;
  kind: MaxMoveKind;
  moveLevel: MaxMoveLevel;
}

// Community-measured: The Silph Road Max Battle research (1gfjczs).
const MAX_POWER: Record<MaxMoveKind, Record<MaxMoveLevel, number>> = {
  dynamax: { 1: 250, 2: 300, 3: 350 },
  gigantamax: { 1: 350, 2: 400, 3: 450 },
};

/** Estimate damage while one attacker spends up to three Max turns attacking. */
export function estimateMaxPhase(attacker: MaxAttacker, boss: MaxBoss, attacks: MaxAttackTurns) {
  const attack = (attacker.pokemon.atk + attacker.attackIv) * getCPM(attacker.level);
  const defense = (boss.baseDefense + 15) * boss.defenseCpm;
  const effectiveness = getEffectiveness(attacker.type, boss.types);
  const bonus = getSTAB(attacker.type, attacker.pokemon.types) * effectiveness;
  const perAttack = computeDamage(MAX_POWER[attacker.kind][attacker.moveLevel], attack, defense, bonus);
  const phaseDamage = attacks * perAttack;
  return { perAttack, phaseDamage, bossHpShare: Math.min(1, phaseDamage / boss.hp) };
}
