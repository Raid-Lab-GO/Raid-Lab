import { describe, expect, it } from 'vitest';
import { calculateRaidBattle } from './raidBattle';
import { getBossMovesets } from './moves';
import { POKEMON_MAP } from './gameData';
import { machampVsTyranitar } from './testFixtures';
import { attackerContext, matchupContext } from './battleModel';
import { bossMovesetScenarios } from './bossScenarios';

describe('bossMovesetScenarios', () => {
  const result = calculateRaidBattle(machampVsTyranitar())!;
  const scenarios = result.bossScenarios!;

  it('covers every boss moveset', () => {
    expect(scenarios.movesetCount).toBe(getBossMovesets(POKEMON_MAP.tyranitar).length);
  });

  it('orders best <= average <= worst', () => {
    expect(scenarios.best.totalTime).toBeLessThanOrEqual(scenarios.averageTime);
    expect(scenarios.averageTime).toBeLessThanOrEqual(scenarios.worst.totalTime);
    expect(scenarios.best.totalTime).toBeLessThan(scenarios.worst.totalTime);
  });

  it('the picked boss moves fall inside the range', () => {
    expect(result.totalTimeWithRelobby).toBeGreaterThanOrEqual(scenarios.best.totalTime - 1e-9);
    expect(result.totalTimeWithRelobby).toBeLessThanOrEqual(scenarios.worst.totalTime + 1e-9);
  });

  it('best and worst use moves Tyranitar can actually have', () => {
    const ids = [...POKEMON_MAP.tyranitar.quick, ...POKEMON_MAP.tyranitar.charged];
    for (const s of [scenarios.best, scenarios.worst]) {
      expect(ids).toContain(s.fast.id);
      expect(ids).toContain(s.charged.id);
    }
  });

  it('returns null for a boss with no moves', () => {
    const att = attackerContext(POKEMON_MAP.machamp, 40, [15, 15, 15], false, 1);
    const ctx = matchupContext(machampVsTyranitar(), POKEMON_MAP.tyranitar);
    const empty = { ...POKEMON_MAP.tyranitar, quick: [], charged: [] };
    expect(bossMovesetScenarios(att, result.fastMove, result.chargedMove, empty, ctx, 15000)).toBeNull();
  });
});
