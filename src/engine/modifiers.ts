// Battle-wide multipliers: weather boost and Mega/Primal boost.
import { POKEMON_LIST, POKEMON_MAP } from './gameData';
import { normalizeType } from './typeChart';
import type {
  BattleConfig,
  Pokemon,
  PokemonType,
  WeatherCondition,
} from '../types/pokemon';

// Weather boost: 1.2x, only for moves whose type the current weather boosts
// (game master WEATHER_AFFINITY_* / WEATHER_BONUS_SETTINGS.attackBonusMultiplier).
export const WEATHER_BOOST_MULTIPLIER = 1.2;

export const WEATHER_CONDITIONS: WeatherCondition[] = [
  'none',
  'sunny',
  'rainy',
  'partly_cloudy',
  'cloudy',
  'windy',
  'snow',
  'fog',
];

export const WEATHER_BOOSTED_TYPES: Record<WeatherCondition, PokemonType[]> = {
  none: [],
  sunny: ['Fire', 'Grass', 'Ground'],
  rainy: ['Water', 'Electric', 'Bug'],
  partly_cloudy: ['Normal', 'Rock'],
  cloudy: ['Fairy', 'Fighting', 'Poison'],
  windy: ['Dragon', 'Flying', 'Psychic'],
  snow: ['Ice', 'Steel'],
  fog: ['Dark', 'Ghost'],
};

export function getWeatherMultiplier(moveType: string, weather: WeatherCondition): number {
  const boosted = WEATHER_BOOSTED_TYPES[weather] ?? [];
  return boosted.includes(normalizeType(moveType)) ? WEATHER_BOOST_MULTIPLIER : 1;
}

// Mega / Primal boost (game master MEGA_EVO_SETTINGS / PRIMAL_EVO_SETTINGS):
// while a Mega is in the battle, every attacker gets 1.1x, and moves that share
// a type with the Mega get 1.3x. Primals boost a fixed set of types instead of
// their own typing. Boosts from several Megas don't stack: the best one applies.
export const MEGA_BOOST_SAME_TYPE = 1.3;
export const MEGA_BOOST_OTHER_TYPE = 1.1;

const PRIMAL_BOOST_TYPES: Record<string, PokemonType[]> = {
  kyogre_primal: ['Water', 'Electric', 'Bug'],
  groudon_primal: ['Fire', 'Grass', 'Ground'],
  rayquaza_mega: ['Dragon', 'Flying', 'Psychic'],
};

export function isMegaOrPrimal(pokemon: Pokemon): boolean {
  return pokemon.id.includes('_mega') || pokemon.id.includes('_primal');
}

/** Types that a Mega/Primal boosts to 1.3x, or null if it isn't one. */
export function getMegaBoostTypes(pokemon: Pokemon): PokemonType[] | null {
  if (!isMegaOrPrimal(pokemon)) return null;
  return PRIMAL_BOOST_TYPES[pokemon.id] ?? pokemon.types;
}

/**
 * Mega boost for one move. The attacker boosts itself when it is a Mega; an
 * ally Mega (config.megaAllyId) boosts everyone. The higher of the two applies.
 */
export function getMegaMultiplier(
  moveType: string,
  attacker: Pokemon,
  allyMega?: Pokemon | null
): number {
  const mt = normalizeType(moveType);
  let best = 1;
  for (const source of [attacker, allyMega]) {
    if (!source) continue;
    const types = getMegaBoostTypes(source);
    if (!types) continue;
    const mult = types.includes(mt) ? MEGA_BOOST_SAME_TYPE : MEGA_BOOST_OTHER_TYPE;
    if (mult > best) best = mult;
  }
  return best;
}

export const MEGA_ALLY_OPTIONS: Pokemon[] = POKEMON_LIST.filter(
  (p) => p.released && isMegaOrPrimal(p)
).sort((a, b) => a.name.localeCompare(b.name));

export function getAllyMega(config: Pick<BattleConfig, 'megaAllyId'>): Pokemon | null {
  const p = config.megaAllyId ? POKEMON_MAP[config.megaAllyId] : undefined;
  return p && isMegaOrPrimal(p) ? p : null;
}
