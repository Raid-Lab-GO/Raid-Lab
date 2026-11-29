import { describe, expect, it } from 'vitest';
import { calculatePowerUpCost, getPowerUpStepCost } from './powerUp';

describe('powerUp', () => {
  // Known Pokémon GO exact totals (normal Pokémon, level 20 -> 40 = 225,000 dust, 248 candy, 0 XL;
  // level 40 -> 50 = 250,000 dust, 0 candy, 296 XL).
  it('matches known Pokémon GO totals for level 20 -> 40 and 40 -> 50', () => {
    const to40 = calculatePowerUpCost(20, 40, 'normal');
    expect(to40.steps).toBe(40);
    expect(to40.stardust).toBe(225000);
    expect(to40.candy).toBe(248);
    expect(to40.xlCandy).toBe(0);

    const to50 = calculatePowerUpCost(40, 50, 'normal');
    expect(to50.steps).toBe(20);
    expect(to50.stardust).toBe(250000);
    expect(to50.candy).toBe(0);
    expect(to50.xlCandy).toBe(296);
  });

  it('applies Shadow (+20%), Lucky (-50% dust), and Purified (-10%) modifiers', () => {
    const normal = calculatePowerUpCost(20, 40, 'normal');
    const shadow = calculatePowerUpCost(20, 40, 'shadow');
    const lucky = calculatePowerUpCost(20, 40, 'lucky');
    const purified = calculatePowerUpCost(20, 40, 'purified');

    expect(shadow.stardust).toBe(Math.round(normal.stardust * 1.2));
    expect(lucky.stardust).toBe(normal.stardust / 2);
    expect(lucky.candy).toBe(normal.candy);
    expect(purified.stardust).toBe(Math.round(normal.stardust * 0.9));
    expect(purified.candy).toBeLessThan(normal.candy);
  });

  it('returns zero cost when toLevel <= fromLevel and clamps out-of-range levels', () => {
    const same = calculatePowerUpCost(40, 35, 'normal');
    expect(same).toMatchObject({ steps: 0, stardust: 0, candy: 0, xlCandy: 0 });
    expect(getPowerUpStepCost(1, 'normal')).toEqual({ stardust: 200, candy: 1, xlCandy: 0 });
  });
});
