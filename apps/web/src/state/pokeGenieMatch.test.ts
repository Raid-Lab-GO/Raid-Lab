import { describe, expect, it } from 'vitest';
import { POKEMON_MAP } from '@raid-lab/engine';
import { resolvePokeGenieMove, resolvePokeGeniePokemon, shadowVariantOf, toIdSlug } from './pokeGenieMatch';

describe('toIdSlug', () => {
  it('turns English display names into the shape of the app ids', () => {
    expect(toIdSlug('Mr. Mime')).toBe('mr_mime');
    expect(toIdSlug("Farfetch'd")).toBe('farfetchd');
    expect(toIdSlug('Nidoran♀')).toBe('nidoran_female');
    expect(toIdSlug('Flabébé')).toBe('flabebe');
    expect(toIdSlug('Ho-Oh')).toBe('ho_oh');
    expect(toIdSlug('Type: Null')).toBe('type_null');
    expect(toIdSlug('10%')).toBe('10');
  });
});

describe('resolvePokeGeniePokemon', () => {
  const idOf = (name: string, form = '') => resolvePokeGeniePokemon(name, form)?.id;

  it('maps the plain and "Normal" forms to the base id', () => {
    expect(idOf('Machamp')).toBe('machamp');
    expect(idOf('Machamp', 'Normal')).toBe('machamp');
  });

  it('maps region words to the regional forms', () => {
    expect(idOf('Exeggutor', 'Alola')).toBe('exeggutor_alolan');
    expect(idOf('Meowth', 'Galar')).toBe('meowth_galarian');
    expect(idOf('Growlithe', 'Hisui')).toBe('growlithe_hisuian');
    expect(idOf('Wooper', 'Paldea')).toBe('wooper_paldean');
  });

  it('picks the default form when the species has no bare id', () => {
    // The game master only has landorus_incarnate / landorus_therian.
    expect(idOf('Landorus')).toBe('landorus_incarnate');
    expect(idOf('Landorus', 'Therian')).toBe('landorus_therian');
    expect(idOf('Keldeo', 'Normal')).toBe('keldeo_ordinary');
  });

  it('matches a form word inside a longer form id', () => {
    expect(idOf('Zamazenta', 'Shield')).toBe('zamazenta_crowned_shield');
    expect(idOf('Zygarde', '10%')).toBe('zygarde_10');
    expect(idOf('Kyurem', 'White')).toBe('kyurem_white');
  });

  it('stores a Pokémon scanned while Mega Evolved as its base form', () => {
    expect(idOf('Chandelure', 'Mega')).toBe('chandelure');
  });

  it('handles names with punctuation and gender symbols', () => {
    expect(idOf('Mr. Mime')).toBe('mr_mime');
    expect(idOf('Mr. Mime', 'Galar')).toBe('mr_mime_galarian');
    expect(idOf('Nidoran♀')).toBe('nidoran_female');
  });

  it('returns undefined for unknown species or forms', () => {
    expect(idOf('Missingno')).toBeUndefined();
    expect(idOf('Machamp', 'Banana')).toBeUndefined();
  });
});

describe('shadowVariantOf', () => {
  it('finds the shadow entry, or nothing when the data has none', () => {
    expect(shadowVariantOf(POKEMON_MAP['machamp'])?.id).toBe('machamp_shadow');
    expect(shadowVariantOf(POKEMON_MAP['rayquaza'])).toBeUndefined();
  });
});

describe('resolvePokeGenieMove', () => {
  const machamp = POKEMON_MAP['machamp'];

  it('matches English move names to ids of the right category', () => {
    expect(resolvePokeGenieMove('Counter', 'fast', machamp)?.id).toBe('COUNTER');
    expect(resolvePokeGenieMove('Dynamic Punch', 'charged', machamp)?.id).toBe('DYNAMIC_PUNCH');
    expect(resolvePokeGenieMove('Mud-Slap', 'fast', POKEMON_MAP['mamoswine'])?.id).toBe('MUD_SLAP');
  });

  it('rejects a move of the wrong category or an unknown name', () => {
    expect(resolvePokeGenieMove('Counter', 'charged', machamp)).toBeUndefined();
    expect(resolvePokeGenieMove('Banana Punch', 'fast', machamp)).toBeUndefined();
    expect(resolvePokeGenieMove('', 'fast', machamp)).toBeUndefined();
  });

  it('accepts a real move the Pokémon does not learn (Poke Genie knows the actual moveset)', () => {
    expect(resolvePokeGenieMove('Thunder Shock', 'fast', machamp)?.id).toBe('THUNDER_SHOCK');
  });

  it('resolves a typed move to the variant this Pokémon learns', () => {
    expect(resolvePokeGenieMove('Weather Ball', 'charged', POKEMON_MAP['abomasnow'])?.id).toBe('WEATHER_BALL_ICE');
    expect(resolvePokeGenieMove('Hidden Power Fire', 'fast', POKEMON_MAP['alomomola'])?.id).toBe('HIDDEN_POWER_FIRE');
  });
});
