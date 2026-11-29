import { describe, expect, it } from 'vitest';
import { getPokemonSpriteUrls, toShowdownSlug } from './localSprites';

describe('localSprites slug & fallback chain', () => {
  it('maps special, regional, Mega, Primal, and Shadow species to Showdown slugs', () => {
    expect(toShowdownSlug('zacian_crowned_sword')).toBe('zacian-crowned');
    expect(toShowdownSlug('raichu_alolan_shadow')).toBe('raichu-alola');
    expect(toShowdownSlug('weezing_galarian')).toBe('weezing-galar');
    expect(toShowdownSlug('typhlosion_hisuian')).toBe('typhlosion-hisui');
    expect(toShowdownSlug('wooper_paldean')).toBe('wooper-paldea');
    expect(toShowdownSlug('charizard_mega_y')).toBe('charizard-megay');
    expect(toShowdownSlug('rayquaza_mega')).toBe('rayquaza-mega');
    expect(toShowdownSlug('kyogre_primal')).toBe('kyogre-primal');
    expect(toShowdownSlug('giratina_origin')).toBe('giratina-origin');
    expect(toShowdownSlug('landorus_therian')).toBe('landorus-therian');
    expect(toShowdownSlug('lycanroc_midnight')).toBe('lycanroc-midnight');
    expect(toShowdownSlug('oricorio_sensu')).toBe('oricorio-sensu');
    expect(toShowdownSlug('unfezant_female')).toBe('unfezant-f');
  });

  it('builds local WebP + Showdown HOME/dex fallback URLs', () => {
    const rayUrls = getPokemonSpriteUrls('rayquaza_mega');
    expect(rayUrls[0]).toMatch(/^\/sprites\/.*\.webp$/);
    expect(rayUrls).toContain('https://play.pokemonshowdown.com/sprites/home/rayquaza-mega.png');
    expect(rayUrls).toContain('https://play.pokemonshowdown.com/sprites/home/rayquaza.png');
    expect(rayUrls).toContain('https://play.pokemonshowdown.com/sprites/dex/rayquaza-mega.png');

    const shadowUrls = getPokemonSpriteUrls('mewtwo_shadow');
    expect(shadowUrls[0]).toMatch(/^\/sprites\/.*\.webp$/);
  });
});
