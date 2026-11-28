// Type effectiveness and STAB. GO multipliers: 1.6 super effective,
// 0.625 not very effective, 0.390625 "immune" (double resist).
import type { PokemonType } from '../types/pokemon';

export const ALL_TYPES: PokemonType[] = [
  'Normal',
  'Fire',
  'Water',
  'Grass',
  'Electric',
  'Ice',
  'Fighting',
  'Poison',
  'Ground',
  'Flying',
  'Psychic',
  'Bug',
  'Rock',
  'Ghost',
  'Dragon',
  'Dark',
  'Steel',
  'Fairy',
];

export const TYPE_CHART: Record<PokemonType, Partial<Record<PokemonType, number>>> = {
  Normal: { Rock: 0.625, Ghost: 0.390625, Steel: 0.625 },
  Fire: { Fire: 0.625, Water: 0.625, Grass: 1.6, Ice: 1.6, Bug: 1.6, Rock: 0.625, Dragon: 0.625, Steel: 1.6 },
  Water: { Fire: 1.6, Water: 0.625, Grass: 0.625, Ground: 1.6, Rock: 1.6, Dragon: 0.625 },
  Grass: {
    Fire: 0.625,
    Water: 1.6,
    Grass: 0.625,
    Poison: 0.625,
    Ground: 1.6,
    Flying: 0.625,
    Bug: 0.625,
    Rock: 1.6,
    Dragon: 0.625,
    Steel: 0.625,
  },
  Electric: { Water: 1.6, Electric: 0.625, Grass: 0.625, Ground: 0.390625, Flying: 1.6, Dragon: 0.625 },
  Ice: { Fire: 0.625, Water: 0.625, Grass: 1.6, Ice: 0.625, Ground: 1.6, Flying: 1.6, Dragon: 1.6, Steel: 0.625 },
  Fighting: {
    Normal: 1.6,
    Ice: 1.6,
    Poison: 0.625,
    Flying: 0.625,
    Psychic: 0.625,
    Bug: 0.625,
    Rock: 1.6,
    Ghost: 0.390625,
    Dark: 1.6,
    Steel: 1.6,
    Fairy: 0.625,
  },
  Poison: { Grass: 1.6, Poison: 0.625, Ground: 0.625, Rock: 0.625, Ghost: 0.625, Steel: 0.390625, Fairy: 1.6 },
  Ground: { Fire: 1.6, Electric: 1.6, Grass: 0.625, Poison: 1.6, Flying: 0.390625, Bug: 0.625, Rock: 1.6, Steel: 1.6 },
  Flying: { Electric: 0.625, Grass: 1.6, Fighting: 1.6, Bug: 1.6, Rock: 0.625, Steel: 0.625 },
  Psychic: { Fighting: 1.6, Poison: 1.6, Psychic: 0.625, Dark: 0.390625, Steel: 0.625 },
  Bug: {
    Fire: 0.625,
    Grass: 1.6,
    Fighting: 0.625,
    Poison: 0.625,
    Flying: 0.625,
    Psychic: 1.6,
    Ghost: 0.625,
    Dark: 1.6,
    Steel: 0.625,
    Fairy: 0.625,
  },
  Rock: { Fire: 1.6, Ice: 1.6, Fighting: 0.625, Ground: 0.625, Flying: 1.6, Bug: 1.6, Steel: 0.625 },
  Ghost: { Normal: 0.390625, Psychic: 1.6, Ghost: 1.6, Dark: 0.625 },
  Dragon: { Dragon: 1.6, Steel: 0.625, Fairy: 0.390625 },
  Dark: { Fighting: 0.625, Psychic: 1.6, Ghost: 1.6, Dark: 0.625, Fairy: 0.625 },
  Steel: { Fire: 0.625, Water: 0.625, Electric: 0.625, Ice: 1.6, Rock: 1.6, Steel: 0.625, Fairy: 1.6 },
  Fairy: { Fire: 0.625, Fighting: 1.6, Poison: 0.625, Dragon: 1.6, Dark: 1.6, Steel: 0.625 },
};

export function normalizeType(type: string): PokemonType {
  const formatted = (type.charAt(0).toUpperCase() + type.slice(1).toLowerCase()) as PokemonType;
  return ALL_TYPES.includes(formatted) ? formatted : 'Normal';
}

export function getEffectiveness(moveType: string, defTypes: PokemonType[]): number {
  let eff = 1;
  const mt = normalizeType(moveType);
  for (const dt of defTypes) {
    const key = normalizeType(dt);
    const mult = TYPE_CHART[mt]?.[key];
    if (mult !== undefined) {
      eff *= mult;
    }
  }
  return eff;
}

export function getDefensiveWeaknesses(defTypes: PokemonType[]): {
  doubleWeakTypes: PokemonType[];
  weakTypes: PokemonType[];
} {
  const doubleWeakTypes: PokemonType[] = [];
  const weakTypes: PokemonType[] = [];

  for (const atkType of ALL_TYPES) {
    const eff = getEffectiveness(atkType, defTypes);
    if (eff >= 2.5) doubleWeakTypes.push(atkType);
    else if (eff >= 1.5) weakTypes.push(atkType);
  }

  return { doubleWeakTypes, weakTypes };
}

export function getSTAB(moveType: string, atkTypes: PokemonType[]): number {
  const mt = moveType.toLowerCase();
  return atkTypes.some((t) => t.toLowerCase() === mt) ? 1.2 : 1;
}
