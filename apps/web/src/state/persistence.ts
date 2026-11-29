import type { BattleConfig, SavedTeamPokemon } from '@raid-lab/engine/types';
import { MEGA_ALLY_BOOSTS, MOVES_MAP, POKEMON_MAP, WEATHER_CONDITIONS } from '@raid-lab/engine';

// Everything here is a per-browser convenience: any read can fail (private
// mode, blocked storage) and the app must still start with defaults.

const CONFIG_KEY = 'raidlab_config_v2';
const PREFS_KEY = 'raidlab_prefs_v1';
const SNAPSHOTS_KEY = 'raidlab_snapshots_v1';
const TEAM_KEY = 'raidlab_saved_team_v1';
const HASH_PARAM = 's';

export interface Prefs {
  locale?: 'pt' | 'en';
  darkMode?: boolean;
}

export interface StoredSnapshot {
  id: string;
  label: string;
  config: BattleConfig;
}

function readJson<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked: nothing to do.
  }
}

/**
 * Merge an untrusted partial config over the defaults, keeping only fields
 * with the right type and ids that exist in the data.
 */
export function sanitizeConfig(input: unknown, defaults: BattleConfig): BattleConfig {
  if (!input || typeof input !== 'object') return defaults;
  const src = input as Record<string, unknown>;
  const out: BattleConfig = { ...defaults };
  for (const key of Object.keys(defaults) as (keyof BattleConfig)[]) {
    const value = src[key];
    if (value === undefined || typeof value !== typeof defaults[key]) continue;
    (out as unknown as Record<string, unknown>)[key] = value;
  }
  if (!POKEMON_MAP[out.attackerId] || !POKEMON_MAP[out.defenderId]) return defaults;
  for (const k of ['atkFastId', 'atkChargedId', 'defFastId', 'defChargedId'] as const) {
    if (!MOVES_MAP[out[k]]) out[k] = defaults[k];
  }
  if (!WEATHER_CONDITIONS.includes(out.weather)) out.weather = defaults.weather;
  if (!(MEGA_ALLY_BOOSTS as readonly number[]).includes(out.megaAllyBoost)) out.megaAllyBoost = defaults.megaAllyBoost;
  if (!['1', '3', '4', '5', '6', '7', 'custom'].includes(out.raidTier)) out.raidTier = defaults.raidTier;
  out.atkLevel = Math.min(51, Math.max(1, out.atkLevel));
  for (const k of ['atkIV', 'defIV', 'staIV'] as const) out[k] = Math.min(15, Math.max(0, Math.round(out[k])));
  return out;
}

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(text: string): string {
  const b64 = text.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

/** Only the fields that differ from the defaults go in the link, to keep it short. */
export function configToHash(config: BattleConfig, defaults: BattleConfig): string {
  const diff: Partial<BattleConfig> = {};
  for (const key of Object.keys(config) as (keyof BattleConfig)[]) {
    if (config[key] !== defaults[key]) (diff as Record<string, unknown>)[key] = config[key];
  }
  return Object.keys(diff).length ? `#${HASH_PARAM}=${toBase64Url(JSON.stringify(diff))}` : '';
}

export function configFromHash(hash: string, defaults: BattleConfig): BattleConfig | null {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const raw = params.get(HASH_PARAM);
  if (!raw) return null;
  try {
    return sanitizeConfig(JSON.parse(fromBase64Url(raw)), defaults);
  } catch {
    return null;
  }
}

export function loadInitialConfig(defaults: BattleConfig): BattleConfig {
  if (typeof window === 'undefined') return defaults;
  const fromHash = configFromHash(window.location.hash, defaults);
  if (fromHash) return fromHash;
  const stored = readJson<unknown>(CONFIG_KEY);
  return stored ? sanitizeConfig(stored, defaults) : defaults;
}

export function saveConfig(config: BattleConfig, defaults: BattleConfig): void {
  writeJson(CONFIG_KEY, config);
  try {
    const hash = configToHash(config, defaults);
    const url = `${window.location.pathname}${window.location.search}${hash}`;
    window.history.replaceState(null, '', url);
  } catch {
    // Some embedded contexts refuse history changes.
  }
}

export function loadPrefs(): Prefs {
  return readJson<Prefs>(PREFS_KEY) ?? {};
}

export function savePrefs(prefs: Prefs): void {
  writeJson(PREFS_KEY, prefs);
}

export function detectLocale(): 'pt' | 'en' {
  try {
    return (navigator.language || 'pt').toLowerCase().startsWith('pt') ? 'pt' : 'en';
  } catch {
    return 'pt';
  }
}

export function loadSnapshots(defaults: BattleConfig): StoredSnapshot[] {
  const raw = readJson<unknown>(SNAPSHOTS_KEY);
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((s): s is StoredSnapshot => Boolean(s) && typeof s.id === 'string' && typeof s.label === 'string')
    .map((s) => ({ ...s, config: sanitizeConfig(s.config, defaults) }));
}

export function saveSnapshots(snapshots: StoredSnapshot[]): void {
  writeJson(SNAPSHOTS_KEY, snapshots);
}

/** Saved team members, dropping entries that don't have the expected shape. */
export function loadSavedTeam(): SavedTeamPokemon[] {
  const raw = readJson<unknown>(TEAM_KEY);
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (item): item is SavedTeamPokemon =>
      Boolean(item) &&
      typeof item.id === 'string' &&
      typeof item.pokemonId === 'string' &&
      typeof item.level === 'number' &&
      typeof item.fastMoveId === 'string' &&
      typeof item.chargedMoveId === 'string' &&
      (item.secondChargedMoveId === undefined || typeof item.secondChargedMoveId === 'string')
  );
}

export function saveSavedTeam(team: SavedTeamPokemon[]): void {
  writeJson(TEAM_KEY, team);
}
