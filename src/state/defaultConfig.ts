import type { BattleConfig } from '../types/pokemon';
import { getDefaultMoveForPokemon, MOVES_MAP, POKEMON_LIST, POKEMON_MAP } from '../engine';

function createInitialConfig(): BattleConfig {
  const defaultAttacker = POKEMON_MAP['rayquaza_mega'] || POKEMON_MAP['zacian_crowned_sword'] || POKEMON_LIST[0];
  const defaultDefender = POKEMON_MAP['giratina_origin'] || POKEMON_MAP['mewtwo'] || POKEMON_LIST[0];

  const atkFastId =
    defaultAttacker.id === 'rayquaza_mega' && MOVES_MAP['DRAGON_TAIL']
      ? 'DRAGON_TAIL'
      : getDefaultMoveForPokemon(defaultAttacker, 'fast');
  const atkChargedId =
    defaultAttacker.id === 'rayquaza_mega' && MOVES_MAP['DRAGON_ASCENT']
      ? 'DRAGON_ASCENT'
      : getDefaultMoveForPokemon(defaultAttacker, 'charged');

  const defFastId =
    defaultDefender.id === 'giratina_origin' && MOVES_MAP['SHADOW_CLAW']
      ? 'SHADOW_CLAW'
      : getDefaultMoveForPokemon(defaultDefender, 'fast');
  const defChargedId =
    defaultDefender.id === 'giratina_origin' && MOVES_MAP['SHADOW_BALL']
      ? 'SHADOW_BALL'
      : getDefaultMoveForPokemon(defaultDefender, 'charged');

  return {
    attackerId: defaultAttacker.id,
    defenderId: defaultDefender.id,
    atkLevel: 40,
    atkIV: 15,
    defIV: 15,
    staIV: 15,
    atkFastId,
    atkChargedId,
    atkShadow: defaultAttacker.id.endsWith('_shadow'),
    defType1: defaultDefender.types[0] || 'Normal',
    defType2: defaultDefender.types[1] || '',
    defFastId,
    defChargedId,
    bossShadow: false,
    raidTier: '5',
    customHp: 25000,
    weather: 'none',
    friendship: 1,
    megaAllyId: '',
    partyPower: 1,
    adventureEffect: 'none',
    dodgeBoss: 1,
    bossMovesetMode: 'selected',
  };
}

/** Config for a first visit: Mega Rayquaza vs Giratina (Origin), Tier 5. */
export const DEFAULT_CONFIG = createInitialConfig();
