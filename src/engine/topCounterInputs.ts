// Which parts of the config the Top Counters ranking depends on.
import type { BattleConfig } from '../types/pokemon';

// rankTopCounters builds its own 15/15/15 attackers at the tab's level, so the
// simulator's attacker never changes the ranking. Ranking every Pokémon is the
// slowest thing the app does; this lets the UI skip it when only these change.
const ATTACKER_ONLY_FIELDS = [
  'attackerId',
  'atkLevel',
  'atkIV',
  'defIV',
  'staIV',
  'atkFastId',
  'atkChargedId',
  'atkShadow',
] as const satisfies readonly (keyof BattleConfig)[];

/** A string that changes only when the Top Counters ranking can change. */
export function topCountersInputKey(config: BattleConfig): string {
  const relevant: Partial<BattleConfig> = { ...config };
  for (const field of ATTACKER_ONLY_FIELDS) delete relevant[field];
  return JSON.stringify(relevant, Object.keys(relevant).sort());
}
