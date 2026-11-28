import { describe, expect, it } from 'vitest';
import { calculateRaidBattle } from '../engine';
import { DEFAULT_CONFIG } from './defaultConfig';

describe('DEFAULT_CONFIG', () => {
  it('is Mega Rayquaza (Dragon Tail / Dragon Ascent) vs Giratina (Origin)', () => {
    expect(DEFAULT_CONFIG.attackerId).toBe('rayquaza_mega');
    expect(DEFAULT_CONFIG.atkFastId).toBe('DRAGON_TAIL');
    expect(DEFAULT_CONFIG.atkChargedId).toBe('DRAGON_ASCENT');
    expect(DEFAULT_CONFIG.defenderId).toBe('giratina_origin');
    expect([DEFAULT_CONFIG.defType1, DEFAULT_CONFIG.defType2]).toEqual(['Ghost', 'Dragon']);
  });

  it('produces a result on first load', () => {
    expect(calculateRaidBattle(DEFAULT_CONFIG)).not.toBeNull();
  });
});
