import type { TopCounterEntry } from '@raid-lab/engine/types';

export interface RankedCounter {
  entry: TopCounterEntry;
  /** Position in the full ranking (1 = best), kept when a search hides the others. */
  rank: number;
}

/**
 * The rows to show: the top `limit` with no query, or every match in the whole
 * ranking (not just the top rows) with its real rank.
 */
export function searchTopCounters(
  ranking: TopCounterEntry[],
  query: string,
  localizeName: (name: string) => string,
  limit: number
): RankedCounter[] {
  const ranked = ranking.map((entry, i) => ({ entry, rank: i + 1 }));
  const q = query.trim().toLowerCase();
  if (!q) return ranked.slice(0, limit);
  return ranked.filter(({ entry }) =>
    [entry.pokemon.name, localizeName(entry.pokemon.name), entry.fastMove.name, entry.chargedMove.name].some((text) =>
      text.toLowerCase().includes(q)
    )
  );
}
