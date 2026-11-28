import { describe, expect, it } from 'vitest';
import { CHARGED_MOVES, FAST_MOVES, POKEMON_MAP } from './gameData';
import { getDefaultMoveForPokemon, getPokemonNativeMoves, isEliteMove } from './moves';
import type { Pokemon } from '../types/pokemon';

const machamp = POKEMON_MAP['machamp'];

/** A Pokémon whose move ids don't exist in moves.json, to hit the fallbacks. */
const pokemonWithUnknownMoves: Pokemon = {
  ...machamp,
  id: 'fake_unknown_moves',
  quick: ['NOPE'],
  charged: ['NOPE_TOO'],
};

describe('isEliteMove', () => {
  it('flags moves listed in the elite field', () => {
    expect(isEliteMove(machamp, 'KARATE_CHOP')).toBe(true);
    expect(isEliteMove(machamp, 'COUNTER')).toBe(false);
  });

  it('is false when the Pokémon has no elite field', () => {
    expect(isEliteMove({ ...machamp, elite: undefined }, 'KARATE_CHOP')).toBe(false);
  });
});

describe('getPokemonNativeMoves', () => {
  it('resolves ids to moves of the requested category', () => {
    const fast = getPokemonNativeMoves(machamp, 'fast');
    expect(fast.map((m) => m.id)).toEqual(['BULLET_PUNCH', 'COUNTER', 'KARATE_CHOP']);
    expect(fast.every((m) => m.category === 'fast')).toBe(true);
  });

  it('can leave Elite TM moves out', () => {
    const charged = getPokemonNativeMoves(machamp, 'charged', { includeElite: false });
    expect(charged.map((m) => m.id)).not.toContain('STONE_EDGE');
    expect(charged.map((m) => m.id)).toContain('DYNAMIC_PUNCH');
  });

  it('skips unknown ids and duplicates', () => {
    const dup: Pokemon = { ...machamp, quick: ['COUNTER', 'COUNTER', 'NOPE'] };
    expect(getPokemonNativeMoves(dup, 'fast').map((m) => m.id)).toEqual(['COUNTER']);
  });
});

describe('getDefaultMoveForPokemon', () => {
  it('prefers the STAB move with the best power per second', () => {
    expect(getDefaultMoveForPokemon(machamp, 'fast')).toBe('COUNTER');
  });

  it('falls back to the first move in the data when nothing resolves', () => {
    expect(getDefaultMoveForPokemon(pokemonWithUnknownMoves, 'fast')).toBe(FAST_MOVES[0].id);
    expect(getDefaultMoveForPokemon(pokemonWithUnknownMoves, 'charged')).toBe(CHARGED_MOVES[0].id);
  });
});
