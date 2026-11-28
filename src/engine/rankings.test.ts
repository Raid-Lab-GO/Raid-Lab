import { describe, expect, it } from 'vitest';
import { rankAttackerMovesets } from './rankings';
import { machampVsTyranitar } from './testFixtures';

describe('rankAttackerMovesets', () => {
  const ranking = rankAttackerMovesets(machampVsTyranitar());

  it('lists every fast × charged pair, best DPS first', () => {
    expect(ranking.length).toBe(3 * 8);
    for (let i = 1; i < ranking.length; i++) expect(ranking[i - 1].dps).toBeGreaterThanOrEqual(ranking[i].dps);
  });

  it('marks the selected moveset and Elite TM moves', () => {
    const current = ranking.filter((e) => e.isCurrent);
    expect(current).toHaveLength(1);
    expect(current[0].fastMove.id).toBe('COUNTER');
    expect(current[0].chargedMove.id).toBe('DYNAMIC_PUNCH');
    expect(ranking.find((e) => e.fastMove.id === 'KARATE_CHOP')?.usesElite).toBe(true);
  });

  it('puts a Fighting moveset on top against Tyranitar', () => {
    expect(ranking[0].fastMove.type.toLowerCase()).toBe('fighting');
    expect(ranking[0].chargedMove.type.toLowerCase()).toBe('fighting');
  });

  it('averages over boss movesets when asked', () => {
    const avg = rankAttackerMovesets(machampVsTyranitar({ bossMovesetMode: 'average' }));
    const worst = rankAttackerMovesets(machampVsTyranitar({ bossMovesetMode: 'worst' }));
    expect(avg).toHaveLength(ranking.length);
    // Moveset ranking sorts by DPS, so "worst" picks the boss moveset that hurts DPS most.
    const dpsOf = (list: typeof ranking) => list.find((e) => e.isCurrent)!.dps;
    expect(dpsOf(worst)).toBeLessThanOrEqual(dpsOf(avg));
  });

  it('returns nothing for unknown Pokémon or boss moves', () => {
    expect(rankAttackerMovesets(machampVsTyranitar({ attackerId: 'nope' }))).toEqual([]);
    expect(rankAttackerMovesets(machampVsTyranitar({ defFastId: 'NOPE' }))).toEqual([]);
  });
});
