// Turns a Poke Genie CSV export into saved team members. Everything runs in
// the browser: the file is read locally and only the resulting team is kept,
// in localStorage, like any other saved Pokémon.
import type { Pokemon, SavedTeamPokemon } from '@raid-lab/engine/types';
import { parseCsvRows } from './csv';
import { resolvePokeGenieMove, resolvePokeGeniePokemon, shadowVariantOf } from './pokeGenieMatch';

/** Why a row of the export was not imported. */
export type PokeGenieSkipReason =
  | 'missingIvs'
  | 'missingMoves'
  | 'missingFastMove'
  | 'missingChargedMove'
  | 'unknownPokemon'
  | 'unknownMove'
  | 'invalidLevel'
  | 'duplicate';

export interface PokeGenieSkippedRow {
  /** 1-based row number in the file, counting the header as row 1. */
  row: number;
  name: string;
  reason: PokeGenieSkipReason;
  /** The value that could not be matched (a move or form name), if any. */
  detail?: string;
}

export interface PokeGenieImportResult {
  members: SavedTeamPokemon[];
  skipped: PokeGenieSkippedRow[];
  /** Data rows read from the file. */
  totalRows: number;
}

export class PokeGenieFormatError extends Error {}

// Columns of Poke Genie's "Export to CSV" (checked against an export from November 2026).
const REQUIRED_COLUMNS = ['Name', 'Form', 'Atk IV', 'Def IV', 'Sta IV', 'Level Min', 'Quick Move', 'Charge Move'];

// Shadow/Purified column: 0 normal, 1 Shadow, 2 Purified.
const SHADOW_FLAG = '1';

type PokeGenieRecord = Record<string, string>;
type RowOutcome =
  { member: Omit<SavedTeamPokemon, 'id' | 'createdAt'> } | { reason: PokeGenieSkipReason; detail?: string };

function readIv(value: string): number | null {
  if (!/^\d{1,2}$/.test(value)) return null;
  const iv = Number(value);
  return iv <= 15 ? iv : null;
}

// Levels go from 1 to 51 in half-level steps (51 = Best Buddy on a level 50).
function readLevel(value: string): number | null {
  const level = Number(value);
  if (!value || !Number.isFinite(level) || level < 1 || level > 51 || (level * 2) % 1 !== 0) return null;
  return level;
}

function resolveSpecies(record: PokeGenieRecord): { pokemon: Pokemon; isShadow: boolean } | null {
  const base = resolvePokeGeniePokemon(record['Name'], record['Form']);
  if (!base) return null;
  const isShadow = record['Shadow/Purified'] === SHADOW_FLAG;
  return { pokemon: (isShadow && shadowVariantOf(base)) || base, isShadow };
}

function readRow(record: PokeGenieRecord): RowOutcome {
  const ivs = [record['Atk IV'], record['Def IV'], record['Sta IV']].map(readIv);
  if (ivs.some((iv) => iv === null)) return { reason: 'missingIvs' };
  const fastName = record['Quick Move'];
  const primaryChargedName = record['Charge Move'] || '';
  const secondaryChargedName = record['Charge Move 2'] || '';
  // If the first slot is empty, promote Charge Move 2 to the primary slot.
  const chargedName = primaryChargedName || secondaryChargedName;
  const extraChargedName = primaryChargedName && secondaryChargedName ? secondaryChargedName : '';
  // Poke Genie only knows the moves of Pokémon scanned from their detail screen.
  if (!fastName && !chargedName) return { reason: 'missingMoves' };
  if (!fastName) return { reason: 'missingFastMove' };
  if (!chargedName) return { reason: 'missingChargedMove' };
  const level = readLevel(record['Level Min']);
  if (level === null) return { reason: 'invalidLevel', detail: record['Level Min'] };

  const species = resolveSpecies(record);
  if (!species) return { reason: 'unknownPokemon', detail: [record['Name'], record['Form']].filter(Boolean).join(' ') };
  const fast = resolvePokeGenieMove(fastName, 'fast', species.pokemon);
  if (!fast) return { reason: 'unknownMove', detail: fastName };
  const charged = resolvePokeGenieMove(chargedName, 'charged', species.pokemon);
  if (!charged) return { reason: 'unknownMove', detail: chargedName };
  let secondChargedMoveId: string | undefined;
  if (extraChargedName) {
    const secondCharged = resolvePokeGenieMove(extraChargedName, 'charged', species.pokemon);
    if (!secondCharged) return { reason: 'unknownMove', detail: extraChargedName };
    if (secondCharged.id !== charged.id) secondChargedMoveId = secondCharged.id;
  }

  const [atkIV, defIV, staIV] = ivs as number[];
  return {
    member: {
      pokemonId: species.pokemon.id,
      level,
      atkIV,
      defIV,
      staIV,
      fastMoveId: fast.id,
      chargedMoveId: charged.id,
      ...(secondChargedMoveId ? { secondChargedMoveId } : {}),
      isShadow: species.isShadow,
    },
  };
}

/** Same Pokémon, level, IVs, moves and Shadow status: importing the file twice adds nothing. */
export function teamMemberKey(member: Omit<SavedTeamPokemon, 'id' | 'createdAt'>): string {
  return [
    member.pokemonId,
    member.level,
    member.atkIV,
    member.defIV,
    member.staIV,
    member.fastMoveId,
    member.chargedMoveId,
    member.secondChargedMoveId ?? '',
    member.isShadow,
  ].join('|');
}

/**
 * Reads a Poke Genie export and returns the Pokémon worth adding: all three
 * IVs known, a fast and a charged move, and a species and moves the app
 * knows. Rows already in `existingTeam` are skipped as duplicates.
 * Throws PokeGenieFormatError when the file isn't a Poke Genie export.
 */
export function importPokeGenieCsv(
  csvText: string,
  existingTeam: SavedTeamPokemon[],
  now: number = Date.now()
): PokeGenieImportResult {
  const [header = [], ...body] = parseCsvRows(csvText);
  const columns = header.map((c) => c.trim());
  const missing = REQUIRED_COLUMNS.filter((c) => !columns.includes(c));
  if (missing.length > 0) {
    throw new PokeGenieFormatError(`Not a Poke Genie export (missing columns: ${missing.join(', ')})`);
  }
  const records = body.map((cells): PokeGenieRecord =>
    Object.fromEntries(columns.map((key, i) => [key, (cells[i] ?? '').trim()]))
  );

  const seen = new Set(existingTeam.map(teamMemberKey));
  const members: SavedTeamPokemon[] = [];
  const skipped: PokeGenieSkippedRow[] = [];

  records.forEach((record, index) => {
    const row = index + 2;
    const name = record['Name'] || '?';
    const outcome = readRow(record);
    if ('reason' in outcome) {
      skipped.push({ row, name, reason: outcome.reason, detail: outcome.detail });
      return;
    }
    const key = teamMemberKey(outcome.member);
    if (seen.has(key)) {
      skipped.push({ row, name, reason: 'duplicate' });
      return;
    }
    seen.add(key);
    // Newest first in "Recent" order, keeping the file's order among the imported rows.
    members.push({ ...outcome.member, id: `pg-${now}-${row}`, createdAt: now - members.length });
  });

  return { members, skipped, totalRows: records.length };
}

/** Skipped rows counted by reason, in a fixed order for display. */
export function countSkipReasons(skipped: PokeGenieSkippedRow[]): { reason: PokeGenieSkipReason; count: number }[] {
  const order: PokeGenieSkipReason[] = [
    'missingIvs',
    'missingMoves',
    'missingFastMove',
    'missingChargedMove',
    'unknownPokemon',
    'unknownMove',
    'invalidLevel',
    'duplicate',
  ];
  return order
    .map((reason) => ({ reason, count: skipped.filter((s) => s.reason === reason).length }))
    .filter((entry) => entry.count > 0);
}
