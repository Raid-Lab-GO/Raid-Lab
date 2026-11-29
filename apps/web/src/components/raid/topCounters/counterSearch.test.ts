import { describe, expect, it } from 'vitest';
import { rankTopCounters } from '@raid-lab/engine';
import { machampVsTyranitar } from '@raid-lab/engine/testFixtures';
import { searchTopCounters } from './counterSearch';

const filters = { includeMega: true, oneMega: true, includeElite: true, includeShadow: true, includeUnreleased: false };
const ranking = rankTopCounters(machampVsTyranitar(), filters, 'er', 40, Infinity);
const identity = (name: string) => name;

describe('searchTopCounters', () => {
  it('shows the top rows when there is no query', () => {
    const rows = searchTopCounters(ranking, '  ', identity, 30);
    expect(rows).toHaveLength(30);
    expect(rows[0]).toEqual({ entry: ranking[0], rank: 1 });
  });

  // Regression: the search used to filter only the first 50 rows, so a
  // Pokémon ranked lower looked like it wasn't in the list at all.
  it('finds Pokémon ranked below the first 50, with their real rank', () => {
    expect(ranking.length).toBeGreaterThan(200);
    const deep = ranking[150];
    const rows = searchTopCounters(ranking, deep.pokemon.name, identity, 30);
    expect(rows.some((r) => r.entry === deep && r.rank === 151)).toBe(true);
  });

  it('matches the localized name and the moves', () => {
    const first = ranking[0];
    expect(searchTopCounters(ranking, 'xyz-local', () => 'XYZ-Local', 30)).toHaveLength(ranking.length);
    expect(searchTopCounters(ranking, first.fastMove.name.toUpperCase(), identity, 30).length).toBeGreaterThan(0);
  });
});
