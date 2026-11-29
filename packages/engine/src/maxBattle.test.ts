import { describe, expect, it } from 'vitest';
import { estimateMaxPhase, type MaxAttacker, type MaxBoss } from './maxBattle';

const attacker: MaxAttacker = {
  // Level 40 Game Master CPM 0.7903. The fixture is intentionally independent of the roster.
  pokemon: { atk: 200, types: ['Grass'] },
  level: 40,
  attackIv: 15,
  type: 'Grass',
  kind: 'dynamax',
  moveLevel: 3,
};
const boss: MaxBoss = { baseDefense: 142, types: ['Water'], hp: 100_000, defenseCpm: 0.9 };

describe('estimateMaxPhase', () => {
  it('applies STAB and weakness to the sourced level 3 Max Attack power', () => {
    // floor(0.5 * 350 * (215 * 0.7903) / (157 * 0.9) * 1.2 * 1.6) + 1
    expect(estimateMaxPhase(attacker, boss, 3)).toEqual({ perAttack: 405, phaseDamage: 1215, bossHpShare: 0.01215 });
  });

  it('uses the sourced Gigantamax power and counts only the chosen attack turns', () => {
    // G-Max level 1 has the same 350 power as Dynamax level 3.
    const gmax = { ...attacker, kind: 'gigantamax', moveLevel: 1 } as const;
    expect(estimateMaxPhase(gmax, boss, 2).phaseDamage).toBe(810);
  });

  it('caps the reported share of boss HP at 100%', () => {
    expect(estimateMaxPhase(attacker, { ...boss, hp: 400 }, 1).bossHpShare).toBe(1);
  });
});
