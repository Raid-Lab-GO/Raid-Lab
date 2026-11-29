// Stardust, Candy, and XL Candy power-up cost calculator (levels 1.0 to 50.0).
// Costs come from Pokémon GO's PLAYER_LEVEL_SETTINGS / POKEMON_UPGRADE_SETTINGS.

export type PowerUpVariant = 'normal' | 'shadow' | 'lucky' | 'purified';

export interface PowerUpStepCost {
  stardust: number;
  candy: number;
  xlCandy: number;
}

export interface PowerUpTotal {
  fromLevel: number;
  toLevel: number;
  variant: PowerUpVariant;
  steps: number;
  stardust: number;
  candy: number;
  xlCandy: number;
}

// Per-2-level (4 half-level power-up) brackets for levels 1.0..49.5 (game master POKEMON_UPGRADE_SETTINGS).
const BRACKETS: ReadonlyArray<{ maxStartHalf: number; stardust: number; candy: number; xlCandy: number }> = [
  { maxStartHalf: 5, stardust: 200, candy: 1, xlCandy: 0 }, // 1.0 - 2.5
  { maxStartHalf: 9, stardust: 400, candy: 1, xlCandy: 0 }, // 3.0 - 4.5
  { maxStartHalf: 13, stardust: 600, candy: 1, xlCandy: 0 }, // 5.0 - 6.5
  { maxStartHalf: 17, stardust: 800, candy: 1, xlCandy: 0 }, // 7.0 - 8.5
  { maxStartHalf: 21, stardust: 1000, candy: 1, xlCandy: 0 }, // 9.0 - 10.5
  { maxStartHalf: 25, stardust: 1300, candy: 2, xlCandy: 0 }, // 11.0 - 12.5
  { maxStartHalf: 29, stardust: 1600, candy: 2, xlCandy: 0 }, // 13.0 - 14.5
  { maxStartHalf: 33, stardust: 1900, candy: 2, xlCandy: 0 }, // 15.0 - 16.5
  { maxStartHalf: 37, stardust: 2200, candy: 2, xlCandy: 0 }, // 17.0 - 18.5
  { maxStartHalf: 41, stardust: 2500, candy: 2, xlCandy: 0 }, // 19.0 - 20.5
  { maxStartHalf: 45, stardust: 3000, candy: 3, xlCandy: 0 }, // 21.0 - 22.5
  { maxStartHalf: 49, stardust: 3500, candy: 3, xlCandy: 0 }, // 23.0 - 24.5
  { maxStartHalf: 51, stardust: 4000, candy: 3, xlCandy: 0 }, // 25.0 - 25.5
  { maxStartHalf: 53, stardust: 4000, candy: 4, xlCandy: 0 }, // 26.0 - 26.5
  { maxStartHalf: 57, stardust: 4500, candy: 4, xlCandy: 0 }, // 27.0 - 28.5
  { maxStartHalf: 61, stardust: 5000, candy: 4, xlCandy: 0 }, // 29.0 - 30.5
  { maxStartHalf: 65, stardust: 6000, candy: 6, xlCandy: 0 }, // 31.0 - 32.5
  { maxStartHalf: 69, stardust: 7000, candy: 8, xlCandy: 0 }, // 33.0 - 34.5
  { maxStartHalf: 73, stardust: 8000, candy: 10, xlCandy: 0 }, // 35.0 - 36.5
  { maxStartHalf: 77, stardust: 9000, candy: 12, xlCandy: 0 }, // 37.0 - 38.5
  { maxStartHalf: 79, stardust: 10000, candy: 15, xlCandy: 0 }, // 39.0 - 39.5
  { maxStartHalf: 81, stardust: 10000, candy: 0, xlCandy: 10 }, // 40.0 - 40.5
  { maxStartHalf: 83, stardust: 11000, candy: 0, xlCandy: 10 }, // 41.0 - 41.5
  { maxStartHalf: 85, stardust: 11000, candy: 0, xlCandy: 12 }, // 42.0 - 42.5
  { maxStartHalf: 87, stardust: 12000, candy: 0, xlCandy: 12 }, // 43.0 - 43.5
  { maxStartHalf: 89, stardust: 12000, candy: 0, xlCandy: 15 }, // 44.0 - 44.5
  { maxStartHalf: 91, stardust: 13000, candy: 0, xlCandy: 15 }, // 45.0 - 45.5
  { maxStartHalf: 93, stardust: 13000, candy: 0, xlCandy: 17 }, // 46.0 - 46.5
  { maxStartHalf: 95, stardust: 14000, candy: 0, xlCandy: 17 }, // 47.0 - 47.5
  { maxStartHalf: 97, stardust: 14000, candy: 0, xlCandy: 20 }, // 48.0 - 48.5
  { maxStartHalf: 99, stardust: 15000, candy: 0, xlCandy: 20 }, // 49.0 - 49.5
];

// Multipliers from game master (POKEMON_UPGRADE_SETTINGS: shadow 1.2x, lucky 0.5x dust, purified 0.9x).
const VARIANT_MULTIPLIERS: Record<PowerUpVariant, { dust: number; candy: number }> = {
  normal: { dust: 1, candy: 1 },
  shadow: { dust: 1.2, candy: 1.2 },
  lucky: { dust: 0.5, candy: 1 },
  purified: { dust: 0.9, candy: 0.9 },
};

/** Cost of a single +0.5 level power-up starting at `startLevel`. */
export function getPowerUpStepCost(startLevel: number, variant: PowerUpVariant = 'normal'): PowerUpStepCost {
  const safeLevel = Number.isFinite(startLevel) ? startLevel : 1;
  const startHalf = Math.max(2, Math.min(99, Math.round(safeLevel * 2)));
  const bracket = BRACKETS.find((b) => startHalf <= b.maxStartHalf) ?? BRACKETS[BRACKETS.length - 1];
  const mult = VARIANT_MULTIPLIERS[variant] ?? VARIANT_MULTIPLIERS.normal;
  return {
    stardust: Math.ceil(bracket.stardust * mult.dust),
    candy: Math.ceil(bracket.candy * mult.candy),
    xlCandy: Math.ceil(bracket.xlCandy * mult.candy),
  };
}

/** Total Stardust, Candy and XL Candy needed to power up from `fromLevel` to `toLevel` (clamped 1..50). */
export function calculatePowerUpCost(
  fromLevel: number,
  toLevel: number,
  variant: PowerUpVariant = 'normal'
): PowerUpTotal {
  const safeFrom = Number.isFinite(fromLevel) ? fromLevel : 1;
  const safeTo = Number.isFinite(toLevel) ? toLevel : safeFrom;
  const fromHalf = Math.max(2, Math.min(100, Math.round(safeFrom * 2)));
  const toHalf = Math.max(fromHalf, Math.min(100, Math.round(safeTo * 2)));

  let stardust = 0;
  let candy = 0;
  let xlCandy = 0;
  for (let half = fromHalf; half < toHalf; half++) {
    const step = getPowerUpStepCost(half / 2, variant);
    stardust += step.stardust;
    candy += step.candy;
    xlCandy += step.xlCandy;
  }

  return {
    fromLevel: fromHalf / 2,
    toLevel: toHalf / 2,
    variant,
    steps: toHalf - fromHalf,
    stardust,
    candy,
    xlCandy,
  };
}
