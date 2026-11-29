import { describe, expect, it } from 'vitest';
import { calculateRaidBattle, getPokemonNativeMoves, POKEMON_MAP } from '@raid-lab/engine';
import { DEFAULT_CONFIG } from './defaultConfig';

const learns = (pokemonId: string, moveId: string, kind: 'fast' | 'charged') =>
  getPokemonNativeMoves(POKEMON_MAP[pokemonId], kind).some((m) => m.id === moveId);

describe('DEFAULT_CONFIG', () => {
  it('is Mega Rayquaza (Dragon Tail / Dragon Ascent) vs Giratina (Origin)', () => {
    expect(DEFAULT_CONFIG.attackerId).toBe('rayquaza_mega');
    expect(DEFAULT_CONFIG.atkFastId).toBe('DRAGON_TAIL');
    expect(DEFAULT_CONFIG.atkChargedId).toBe('DRAGON_ASCENT');
    expect(DEFAULT_CONFIG.defenderId).toBe('giratina_origin');
    expect([DEFAULT_CONFIG.defType1, DEFAULT_CONFIG.defType2]).toEqual(['Ghost', 'Dragon']);
  });

  // The ids are fixed in defaultConfig.ts, so a data refresh that renames or
  // drops one has to fail here rather than break the first visit.
  it('uses Pokémon and moves that exist in the data, with learnable moves', () => {
    const { attackerId, defenderId, atkFastId, atkChargedId, defFastId, defChargedId } = DEFAULT_CONFIG;
    expect(learns(attackerId, atkFastId, 'fast')).toBe(true);
    expect(learns(attackerId, atkChargedId, 'charged')).toBe(true);
    expect(learns(defenderId, defFastId, 'fast')).toBe(true);
    expect(learns(defenderId, defChargedId, 'charged')).toBe(true);
  });

  it('produces a result on first load', () => {
    expect(calculateRaidBattle(DEFAULT_CONFIG)).not.toBeNull();
  });
});
