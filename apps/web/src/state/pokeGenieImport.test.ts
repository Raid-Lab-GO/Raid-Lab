import { describe, expect, it } from 'vitest';
import type { SavedTeamPokemon } from '@raid-lab/engine/types';
import { countSkipReasons, importPokeGenieCsv, PokeGenieFormatError, teamMemberKey } from './pokeGenieImport';

// Header of a real Poke Genie export (November 2026); the rows below are made up.
const HEADER =
  'Index,Name,Form,Pokemon Number,Gender,CP,HP,Atk IV,Def IV,Sta IV,IV Avg,Level Min,Level Max,Quick Move,Charge Move,Charge Move 2,Scan Date,Original Scan Date,Catch Date,Weight,Height,Lucky,Shadow/Purified,Favorite,Dust';

interface FakeRow {
  name: string;
  form?: string;
  ivs?: [string, string, string];
  level?: string;
  fast?: string;
  charged?: string;
  charged2?: string;
  shadow?: '0' | '1' | '2';
}

function pokeGenieCsv(rows: FakeRow[]): string {
  const lines = rows.map((r, i) => {
    const [a, d, s] = r.ivs ?? ['15', '14', '13'];
    return [
      i + 1,
      r.name,
      r.form ?? '',
      '1',
      '♂',
      '2000',
      '150',
      a,
      d,
      s,
      '93.3',
      r.level ?? '30.0',
      r.level ?? '30.0',
      r.fast ?? '',
      r.charged ?? '',
      r.charged2 ?? '',
      '"2026-11-23 21:00"',
      '"2026-11-23 21:00"',
      '',
      '',
      '',
      '0',
      r.shadow ?? '0',
      '0',
      '2500',
    ].join(',');
  });
  return [HEADER, ...lines].join('\n');
}

const NOW = 1_764_000_000_000;

describe('importPokeGenieCsv', () => {
  it('imports rows with all three IVs and both moves', () => {
    const csv = pokeGenieCsv([
      {
        name: 'Machamp',
        form: 'Normal',
        ivs: ['15', '15', '15'],
        level: '40.0',
        fast: 'Counter',
        charged: 'Dynamic Punch',
      },
      { name: 'Landorus', level: '25.5', fast: 'Mud Shot', charged: 'Earth Power' },
    ]);
    const result = importPokeGenieCsv(csv, [], NOW);
    expect(result.totalRows).toBe(2);
    expect(result.skipped).toEqual([]);
    expect(result.members).toEqual([
      {
        id: `pg-${NOW}-2`,
        pokemonId: 'machamp',
        level: 40,
        atkIV: 15,
        defIV: 15,
        staIV: 15,
        fastMoveId: 'COUNTER',
        chargedMoveId: 'DYNAMIC_PUNCH',
        isShadow: false,
        createdAt: NOW,
      },
      expect.objectContaining({ pokemonId: 'landorus_incarnate', level: 25.5, atkIV: 15, defIV: 14, staIV: 13 }),
    ]);
    expect(result.members[1].createdAt).toBe(NOW - 1);
  });

  it('skips rows without IVs or moves and says why', () => {
    const csv = pokeGenieCsv([
      { name: 'Drampa', ivs: ['', '', ''], fast: 'Dragon Breath', charged: 'Outrage' },
      { name: 'Drampa', ivs: ['15', '', '14'], fast: 'Dragon Breath', charged: 'Outrage' },
      { name: 'Drampa' },
      { name: 'Drampa', charged: 'Outrage' },
      { name: 'Drampa', fast: 'Dragon Breath' },
      { name: 'Missingno', fast: 'Tackle', charged: 'Struggle' },
      { name: 'Machamp', fast: 'Banana Punch', charged: 'Dynamic Punch' },
      { name: 'Machamp', fast: 'Counter', charged: 'Banana Beam' },
      { name: 'Machamp', fast: 'Counter', charged: 'Dynamic Punch', level: '' },
      { name: 'Machamp', fast: 'Counter', charged: 'Dynamic Punch', level: '30.3' },
    ]);
    const result = importPokeGenieCsv(csv, [], NOW);
    expect(result.members).toEqual([]);
    expect(result.skipped.map((s) => [s.row, s.reason, s.detail])).toEqual([
      [2, 'missingIvs', undefined],
      [3, 'missingIvs', undefined],
      [4, 'missingMoves', undefined],
      [5, 'missingFastMove', undefined],
      [6, 'missingChargedMove', undefined],
      [7, 'unknownPokemon', 'Missingno'],
      [8, 'unknownMove', 'Banana Punch'],
      [9, 'unknownMove', 'Banana Beam'],
      [10, 'invalidLevel', ''],
      [11, 'invalidLevel', '30.3'],
    ]);
  });

  it('rejects IVs outside 0–15', () => {
    const csv = pokeGenieCsv([{ name: 'Machamp', ivs: ['16', '0', '0'], fast: 'Counter', charged: 'Dynamic Punch' }]);
    expect(importPokeGenieCsv(csv, [], NOW).skipped[0].reason).toBe('missingIvs');
  });

  it('uses the second charged move when the first is empty', () => {
    const csv = pokeGenieCsv([{ name: 'Machamp', fast: 'Counter', charged2: 'Close Combat' }]);
    const member = importPokeGenieCsv(csv, [], NOW).members[0];
    expect(member.chargedMoveId).toBe('CLOSE_COMBAT');
    expect(member.secondChargedMoveId).toBeUndefined();
  });

  it('stores Charge Move 2 when both charged moves are present', () => {
    const csv = pokeGenieCsv([
      { name: 'Machamp', fast: 'Counter', charged: 'Dynamic Punch', charged2: 'Rock Slide' },
      { name: 'Machamp', fast: 'Counter', charged: 'Dynamic Punch', charged2: 'Banana Beam' },
    ]);
    const result = importPokeGenieCsv(csv, [], NOW);
    expect(result.members).toHaveLength(1);
    expect(result.members[0].chargedMoveId).toBe('DYNAMIC_PUNCH');
    expect(result.members[0].secondChargedMoveId).toBe('ROCK_SLIDE');
    expect(result.skipped).toEqual([{ row: 3, name: 'Machamp', reason: 'unknownMove', detail: 'Banana Beam' }]);
  });

  it('imports Shadow Pokémon as their shadow entry, and Purified as normal', () => {
    const csv = pokeGenieCsv([
      { name: 'Machamp', fast: 'Counter', charged: 'Dynamic Punch', shadow: '1' },
      { name: 'Machamp', fast: 'Bullet Punch', charged: 'Dynamic Punch', shadow: '2' },
    ]);
    const [shadow, purified] = importPokeGenieCsv(csv, [], NOW).members;
    expect(shadow).toMatchObject({ pokemonId: 'machamp_shadow', isShadow: true });
    expect(purified).toMatchObject({ pokemonId: 'machamp', isShadow: false });
  });

  it('skips Pokémon already in the team and repeats within the file', () => {
    const row: FakeRow = { name: 'Machamp', fast: 'Counter', charged: 'Dynamic Punch' };
    const first = importPokeGenieCsv(pokeGenieCsv([row]), [], NOW).members;
    const again = importPokeGenieCsv(pokeGenieCsv([row, row]), first, NOW + 1);
    expect(again.members).toEqual([]);
    expect(again.skipped.map((s) => s.reason)).toEqual(['duplicate', 'duplicate']);

    const twice = importPokeGenieCsv(pokeGenieCsv([row, row]), [], NOW);
    expect(twice.members).toHaveLength(1);
    expect(twice.skipped).toEqual([{ row: 3, name: 'Machamp', reason: 'duplicate', detail: undefined }]);
  });

  it('throws PokeGenieFormatError for files that are not Poke Genie exports', () => {
    expect(() => importPokeGenieCsv('', [], NOW)).toThrow(PokeGenieFormatError);
    expect(() => importPokeGenieCsv('Name,CP\nMachamp,2000', [], NOW)).toThrow(/missing columns: Form/);
  });

  it('returns an empty result for an export with no rows', () => {
    expect(importPokeGenieCsv(HEADER, [], NOW)).toEqual({ members: [], skipped: [], totalRows: 0 });
  });
});

describe('teamMemberKey', () => {
  it('ignores id, nickname and save time', () => {
    const base: SavedTeamPokemon = {
      id: 'a',
      pokemonId: 'machamp',
      level: 40,
      atkIV: 15,
      defIV: 15,
      staIV: 15,
      fastMoveId: 'COUNTER',
      chargedMoveId: 'DYNAMIC_PUNCH',
      isShadow: false,
      createdAt: 1,
    };
    const renamed: SavedTeamPokemon = { ...base, id: 'b', nickname: 'Champ', createdAt: 2 };
    expect(teamMemberKey(base)).toBe(teamMemberKey(renamed));
    expect(teamMemberKey(base)).not.toBe(teamMemberKey({ ...base, isShadow: true }));
    expect(teamMemberKey(base)).not.toBe(teamMemberKey({ ...base, secondChargedMoveId: 'ROCK_SLIDE' }));
  });
});

describe('countSkipReasons', () => {
  it('counts each reason once, in display order', () => {
    expect(
      countSkipReasons([
        { row: 2, name: 'A', reason: 'duplicate' },
        { row: 3, name: 'B', reason: 'missingIvs' },
        { row: 4, name: 'C', reason: 'missingIvs' },
      ])
    ).toEqual([
      { reason: 'missingIvs', count: 2 },
      { reason: 'duplicate', count: 1 },
    ]);
  });
});
