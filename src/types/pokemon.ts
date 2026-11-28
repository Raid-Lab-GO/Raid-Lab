export type PokemonType =
  | 'Normal'
  | 'Fire'
  | 'Water'
  | 'Grass'
  | 'Electric'
  | 'Ice'
  | 'Fighting'
  | 'Poison'
  | 'Ground'
  | 'Flying'
  | 'Psychic'
  | 'Bug'
  | 'Rock'
  | 'Ghost'
  | 'Dragon'
  | 'Dark'
  | 'Steel'
  | 'Fairy';

export interface Pokemon {
  id: string;
  name: string;
  types: PokemonType[];
  atk: number;
  def: number;
  sta: number;
  quick: string[];
  charged: string[];
  released: boolean;
}

export interface Move {
  id: string;
  name: string;
  type: string;
  power: number;
  energy: number;
  duration: number;
  category: 'fast' | 'charged';
}

export type RaidTier = '1' | '3' | '5' | '6' | '7' | 'custom';
export type AdventureEffect = 'none' | 'blade' | 'bash';
export type WeatherCondition =
  | 'none'
  | 'sunny'
  | 'rainy'
  | 'partly_cloudy'
  | 'cloudy'
  | 'windy'
  | 'snow'
  | 'fog';

export interface BattleConfig {
  attackerId: string;
  defenderId: string;
  atkLevel: number;
  atkIV: number;
  defIV: number;
  staIV: number;
  atkFastId: string;
  atkChargedId: string;
  atkShadow: boolean;
  defType1: PokemonType;
  defType2: PokemonType | '';
  defFastId: string;
  defChargedId: string;
  bossShadow: boolean;
  raidTier: RaidTier;
  customHp: number;
  weather: WeatherCondition;
  friendship: number;
  /** Id of a Mega/Primal ally in the raid, or '' for none. Megas boost themselves automatically. */
  megaAllyId: string;
  partyPower: number;
  adventureEffect: AdventureEffect;
  dodgeBoss: number;
}

export interface CalculationResult {
  attacker: Pokemon;
  defender: Pokemon;
  fastMove: Move;
  chargedMove: Move;
  defFast: Move;
  defCharged: Move;
  attackerCp: number;
  atkStat: number;
  defStat: number;
  staStat: number;
  fastDmg: number;
  chargedDmgBase: number;
  chargedDmg: number;
  fastEff: number;
  chargedEff: number;
  fastSTAB: number;
  chargedSTAB: number;
  fastWeather: number;
  chargedWeather: number;
  fastMega: number;
  chargedMega: number;
  bossFastEff: number;
  bossChargedEff: number;
  fastsNeeded: number;
  cycleDmg: number;
  cycleTime: number;
  dps: number;
  bossDps: number;
  ttf: number;
  tdo: number;
  bossHp: number;
  timeToWin: number;
  faintsSolo: number;
  faintsTeam: number;
  teamSize: number;
  totalTimeWithRelobby: number;
  raidTime: number;
  canSolo: boolean;
  recommended: number;
  doubleWeakTypes: PokemonType[];
  weakTypes: PokemonType[];
}

export interface MovesetRankEntry {
  fastMove: Move;
  chargedMove: Move;
  dps: number;
  tdo: number;
  timeToWin: number;
  canSolo: boolean;
  fastEff: number;
  chargedEff: number;
  fastSTAB: number;
  chargedSTAB: number;
  isCurrent: boolean;
}

export interface ComparisonSnapshot {
  id: string;
  label: string;
  config: BattleConfig;
  result: CalculationResult;
}

export type TopCounterSort = 'dps' | 'tdo' | 'er';

export interface TopCounterFilters {
  includeMega: boolean;
  includeShadow: boolean;
  includeUnreleased: boolean;
}

export interface TopCounterEntry {
  pokemon: Pokemon;
  fastMove: Move;
  chargedMove: Move;
  isShadow: boolean;
  attackerCp: number;
  dps: number;
  tdo: number;
  er: number;
  timeToWin: number;
  totalTimeWithRelobby: number;
  recommended: number;
  canSolo: boolean;
  fastEff: number;
  chargedEff: number;
  fastSTAB: number;
  chargedSTAB: number;
}

export interface SavedTeamPokemon {
  id: string;
  nickname?: string;
  pokemonId: string;
  level: number;
  atkIV: number;
  defIV: number;
  staIV: number;
  fastMoveId: string;
  chargedMoveId: string;
  isShadow: boolean;
  createdAt: number;
}
