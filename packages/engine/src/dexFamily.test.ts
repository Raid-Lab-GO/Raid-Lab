import { describe, expect, it } from 'vitest';
import {
  formatDexNumber,
  getConnectedDexFamily,
  getPokemonGeneration,
  isShadowForm,
  recommendMegaForCandyXl,
  resolveRaidBossName,
} from './dexFamily';
import { POKEMON_MAP } from './gameData';
import { isMegaOrPrimal } from './modifiers';

describe('Connected Pokédex & Daily Command Center engine (dexFamily)', () => {
  it('formats National Pokédex numbers and classifies generations accurately', () => {
    expect(formatDexNumber(1)).toBe('#0001');
    expect(formatDexNumber(384)).toBe('#0384');
    expect(formatDexNumber(1000)).toBe('#1000');
    expect(formatDexNumber(undefined)).toBe('#----');

    expect(getPokemonGeneration(1)).toBe('gen1');
    expect(getPokemonGeneration(151)).toBe('gen1');
    expect(getPokemonGeneration(251)).toBe('gen2');
    expect(getPokemonGeneration(386)).toBe('gen3');
    expect(getPokemonGeneration(493)).toBe('gen4');
    expect(getPokemonGeneration(649)).toBe('gen5');
    expect(getPokemonGeneration(721)).toBe('gen6');
    expect(getPokemonGeneration(809)).toBe('gen7');
    expect(getPokemonGeneration(905)).toBe('gen8');
    expect(getPokemonGeneration(1000)).toBe('gen9');
  });

  it('builds a connected 3-stage evolution tree with Megas and Shadows for Charmander / Charizard', () => {
    const charizard = POKEMON_MAP['charizard'];
    expect(charizard).toBeDefined();
    expect(isMegaOrPrimal(POKEMON_MAP['charizard_mega_y'])).toBe(true);
    expect(isShadowForm(POKEMON_MAP['charizard_shadow'])).toBe(true);

    const family = getConnectedDexFamily(charizard);
    expect(family.familyId).toBe('FAMILY_CHARMANDER');
    expect(family.stages.length).toBe(3);
    expect(family.stages[0].map((p) => p.id)).toContain('charmander');
    expect(family.stages[1].map((p) => p.id)).toContain('charmeleon');
    expect(family.stages[2].map((p) => p.id)).toContain('charizard');

    const megaIds = family.megaEvolutions.map((p) => p.id);
    expect(megaIds).toContain('charizard_mega_x');
    expect(megaIds).toContain('charizard_mega_y');
    expect(family.shadowForms.map((p) => p.id)).toContain('charizard_shadow');

    const firstLink = family.links.find((l) => l.fromId === 'charmander' && l.to.id === 'charmeleon');
    expect(firstLink?.candy).toBe(25);
  });

  it('connects branching evolutions (Eevee) and alternate forms (Deoxys / Giratina)', () => {
    const eeveeFamily = getConnectedDexFamily(POKEMON_MAP['eevee']);
    expect(eeveeFamily.stages.length).toBe(2);
    expect(eeveeFamily.stages[1].length).toBeGreaterThanOrEqual(8);

    const deoxysFamily = getConnectedDexFamily(POKEMON_MAP['deoxys_normal'] ?? POKEMON_MAP['deoxys_attack']);
    expect(deoxysFamily.alternateForms.length).toBeGreaterThanOrEqual(3);
  });

  it('resolves ScrapedDuck raid boss titles (Megas, Primals, Shadows, forms, costumes) to canonical Pokemon', () => {
    const megaBeedrill = resolveRaidBossName('Mega Beedrill', 'Mega Raids', true);
    expect(megaBeedrill.pokemon?.id).toBe('beedrill_mega');
    expect(megaBeedrill.raidTierCode).toBe('4');

    const megaCharX = resolveRaidBossName('Mega Charizard X', 'Mega Raids');
    expect(megaCharX.pokemon?.id).toBe('charizard_mega_x');

    const primalKyogre = resolveRaidBossName('Primal Kyogre', 'Super Mega Raids');
    expect(primalKyogre.pokemon?.id).toBe('kyogre_primal');
    expect(primalKyogre.raidTierCode).toBe('7');

    const shadowTornadus = resolveRaidBossName('Shadow Tornadus (Incarnate)', '5-Star Raids', true);
    expect(shadowTornadus.isShadow).toBe(true);
    expect(shadowTornadus.pokemon?.id).toBe('tornadus_incarnate_shadow');
    expect(shadowTornadus.raidTierCode).toBe('5');

    const alolanRaichu = resolveRaidBossName('Alolan Raichu', '3-Star Raids');
    expect(alolanRaichu.pokemon?.id).toBe('raichu_alolan');
    expect(alolanRaichu.raidTierCode).toBe('3');

    const costumedPikachu = resolveRaidBossName('Sun Crown Pikachu', '1-Star Raids', true);
    expect(costumedPikachu.pokemon?.id).toBe('pikachu');
    expect(costumedPikachu.raidTierCode).toBe('1');

    const scarfEspeon = resolveRaidBossName('Espeon wearing a sun scarf', '3-Star Raids');
    expect(scarfEspeon.pokemon?.id).toBe('espeon');

    const unknownBoss = resolveRaidBossName('Completely Nonexistent Monster', 'Custom Tier');
    expect(unknownBoss.pokemon).toBeNull();
  });

  it('recommends the optimal Mega / Primal evolution to maximize Candy XL across active raid bosses', () => {
    expect(recommendMegaForCandyXl([])).toEqual([]);

    const deoxysNormal = resolveRaidBossName('Deoxys (Normal)', '5-Star Raids', true);
    expect(deoxysNormal.pokemon?.id).toBe('deoxys');

    const bosses = [
      POKEMON_MAP['deoxys'],
      POKEMON_MAP['deoxys_attack'],
      POKEMON_MAP['espeon'],
      POKEMON_MAP['tornadus_incarnate_shadow'],
      POKEMON_MAP['piloswine_shadow'],
    ].filter(Boolean);

    const recs = recommendMegaForCandyXl(bosses, 3);
    expect(recs.length).toBe(3);
    // Mega Rayquaza boosts Dragon, Flying, and Psychic — covering Deoxys (Normal & Attack), Espeon, and Tornadus!
    expect(recs[0].mega.id).toBe('rayquaza_mega');
    expect(recs[0].coveredCount).toBe(4);
    expect(recs[0].sharedTypes).toContain('Psychic');
    expect(recs[0].sharedTypes).toContain('Flying');
  });
});
