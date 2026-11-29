// Maps Poke Genie's English species, form and move names to the app's ids
// (src/data/pokemon.json, moves.json). Poke Genie writes names as the game
// shows them in English ("Mr. Mime", "Nidoran♀", "Mud-Slap") and forms as a
// short word ("Alola", "Therian", "10%"), so both are reduced to slugs.
import type { Move, Pokemon } from '@raid-lab/engine/types';
import { MOVES_LIST, POKEMON_LIST, POKEMON_MAP } from '@raid-lab/engine';

/** Lowercase ASCII with "_" between words, the shape of the app's Pokémon ids. */
export function toIdSlug(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/♀/g, ' female')
    .replace(/♂/g, ' male')
    .toLowerCase()
    .replace(/['’.:%]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

// Poke Genie's region words vs. the adjectives the game master ids use.
const FORM_ALIASES: Record<string, string> = {
  alola: 'alolan',
  galar: 'galarian',
  hisui: 'hisuian',
  paldea: 'paldean',
};

// Forms that are a temporary state of the same Pokémon, not a different one:
// a Pokémon scanned while Mega Evolved is still the base Pokémon in storage.
const SAME_AS_BASE_FORMS = new Set(['', 'normal', 'mega', 'mega_x', 'mega_y', 'primal']);

// Parts of an id that mark a different Pokémon from the default form.
const NON_DEFAULT_PARTS = new Set(['shadow', 'mega', 'primal', 'alolan', 'galarian', 'hisuian', 'paldean']);

const idsByBase = new Map<string, string[]>();
for (const p of POKEMON_LIST) {
  const base = p.id.split('_')[0];
  idsByBase.set(base, [...(idsByBase.get(base) ?? []), p.id]);
}

/** Ids that belong to the species slug: the slug itself or `slug_<form>`. */
function speciesIds(speciesSlug: string): string[] {
  const base = speciesSlug.split('_')[0];
  return (idsByBase.get(base) ?? []).filter((id) => id === speciesSlug || id.startsWith(`${speciesSlug}_`));
}

/**
 * The default form when Poke Genie gives none: the bare id if it exists,
 * else the one id left after dropping regional, Mega and Shadow forms
 * (e.g. Landorus → landorus_incarnate), preferring released ones.
 */
function defaultFormId(speciesSlug: string, ids: string[]): string | undefined {
  if (POKEMON_MAP[speciesSlug]) return speciesSlug;
  const plain = ids.filter(
    (id) =>
      !id
        .slice(speciesSlug.length + 1)
        .split('_')
        .some((part) => NON_DEFAULT_PARTS.has(part))
  );
  const released = plain.filter((id) => POKEMON_MAP[id].released);
  return (released.length > 0 ? released : plain)[0];
}

function formId(speciesSlug: string, ids: string[], formSlug: string): string | undefined {
  const exact = `${speciesSlug}_${formSlug}`;
  if (POKEMON_MAP[exact]) return exact;
  // "Shield" → zamazenta_crowned_shield, "Rapid Strike" → urshifu_rapid_strike.
  return ids.find((id) => !id.endsWith('_shadow') && `${id}_`.includes(`_${formSlug}_`));
}

/** The app's Pokémon for a Poke Genie name and form, before the Shadow variant. */
export function resolvePokeGeniePokemon(name: string, form: string): Pokemon | undefined {
  const speciesSlug = toIdSlug(name);
  const ids = speciesIds(speciesSlug);
  if (ids.length === 0) return undefined;
  const rawForm = toIdSlug(form);
  const formSlug = FORM_ALIASES[rawForm] ?? rawForm;
  const id = SAME_AS_BASE_FORMS.has(formSlug) ? defaultFormId(speciesSlug, ids) : formId(speciesSlug, ids, formSlug);
  return id ? POKEMON_MAP[id] : undefined;
}

/** The Shadow entry for a Pokémon, when the data has one. */
export function shadowVariantOf(pokemon: Pokemon): Pokemon | undefined {
  return POKEMON_MAP[`${pokemon.id}_shadow`];
}

const moveKey = (text: string) => toIdSlug(text).replace(/_/g, '');

const movesByKey = new Map<string, Move[]>();
for (const m of MOVES_LIST) {
  for (const key of new Set([moveKey(m.name), moveKey(m.id)])) {
    movesByKey.set(key, [...(movesByKey.get(key) ?? []), m]);
  }
}

const learnset = (pokemon: Pokemon) => new Set([...pokemon.quick, ...pokemon.charged, ...(pokemon.elite ?? [])]);

/**
 * The app's move for a Poke Genie move name, of the given category. Moves
 * with typed variants (Hidden Power, Weather Ball, Techno Blast) resolve to
 * the variant this Pokémon learns, since Poke Genie may write only the name.
 */
export function resolvePokeGenieMove(name: string, category: Move['category'], pokemon: Pokemon): Move | undefined {
  const key = moveKey(name);
  if (!key) return undefined;
  const known = learnset(pokemon);
  const exact = (movesByKey.get(key) ?? []).filter((m) => m.category === category);
  const learned = exact.find((m) => known.has(m.id));
  if (learned) return learned;
  const variantPrefix = `${toIdSlug(name).toUpperCase()}_`;
  const variant = MOVES_LIST.find((m) => m.category === category && known.has(m.id) && m.id.startsWith(variantPrefix));
  return variant ?? exact[0];
}
