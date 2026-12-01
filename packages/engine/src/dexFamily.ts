// Connected Pokédex & Daily Command Center domain logic:
// 1. Evolution stages, alternate/regional forms, Mega/Primal transformations, and Shadow variants per family.
// 2. Generation / region classification from National Pokédex number.
// 3. Upstream raid boss name resolution (e.g. ScrapedDuck "Mega Beedrill", "Shadow Tornadus (Incarnate)", "Sun Crown Pikachu").
// 4. Mega Candy XL Optimizer: ranks Mega/Primal evolutions by how many active raid bosses share at least one type.

import { POKEMON_LIST, POKEMON_MAP } from './gameData';
import { isMegaOrPrimal } from './modifiers';
import type { Pokemon, PokemonEvolution, PokemonType } from './types';

export type PokemonGeneration = 'gen1' | 'gen2' | 'gen3' | 'gen4' | 'gen5' | 'gen6' | 'gen7' | 'gen8' | 'gen9';

export interface EvolutionLink {
  fromId: string;
  to: Pokemon;
  candy?: number;
  tradeFree?: boolean;
  item?: string;
}

export interface ConnectedDexFamily {
  familyId: string;
  /** Ordered evolution stages (Stage 1 -> Stage 2 -> Stage 3) for the non-Shadow, non-Mega lineage. */
  stages: Pokemon[][];
  /** Edges connecting species across stages with candy/item/trade metadata. */
  links: EvolutionLink[];
  /** Alternate, regional, or battle forms within the same family (excluding Megas/Primals and Shadows). */
  alternateForms: Pokemon[];
  /** Mega and Primal evolutions in this family. */
  megaEvolutions: Pokemon[];
  /** Shadow counterparts in this family. */
  shadowForms: Pokemon[];
}

export interface ResolvedRaidBoss {
  rawName: string;
  tier: string;
  shiny: boolean;
  pokemon: Pokemon | null;
  isShadow: boolean;
  raidTierCode: '1' | '3' | '4' | '5' | '6' | '7';
}

export interface MegaXlRecommendation {
  mega: Pokemon;
  coveredCount: number;
  totalBosses: number;
  coveredBossIds: string[];
  sharedTypes: PokemonType[];
}

const MEGA_ID_RE = /_(mega|mega_x|mega_y|primal)$/;

export function isShadowForm(pokemon: Pick<Pokemon, 'id'>): boolean {
  return pokemon.id.endsWith('_shadow');
}

export function getPokemonGeneration(dex?: number): PokemonGeneration {
  const n = dex ?? 1;
  if (n <= 151) return 'gen1';
  if (n <= 251) return 'gen2';
  if (n <= 386) return 'gen3';
  if (n <= 493) return 'gen4';
  if (n <= 649) return 'gen5';
  if (n <= 721) return 'gen6';
  if (n <= 809) return 'gen7';
  if (n <= 905) return 'gen8';
  return 'gen9';
}

export function formatDexNumber(dex?: number): string {
  if (!dex || dex <= 0) return '#----';
  return `#${String(dex).padStart(4, '0')}`;
}

/**
 * Builds the connected evolution tree, alternate/regional forms, Mega/Primal transformations,
 * and Shadow variants for a given Pokémon species.
 */
export function getConnectedDexFamily(pokemon: Pokemon): ConnectedDexFamily {
  const familyId = pokemon.familyId ?? `FAMILY_${pokemon.id.toUpperCase()}`;
  const members = POKEMON_LIST.filter((p) => p.familyId === familyId);

  const megaEvolutions = members
    .filter((p) => isMegaOrPrimal(p))
    .sort((a, b) => (a.dex ?? 0) - (b.dex ?? 0) || a.id.localeCompare(b.id));

  const shadowForms = members
    .filter((p) => isShadowForm(p))
    .sort((a, b) => (a.dex ?? 0) - (b.dex ?? 0) || a.id.localeCompare(b.id));

  const standardMembers = members
    .filter((p) => !isMegaOrPrimal(p) && !isShadowForm(p))
    .sort((a, b) => (a.dex ?? 0) - (b.dex ?? 0) || a.id.localeCompare(b.id));

  const standardById = new Map(standardMembers.map((p) => [p.id, p]));
  const incomingCount = new Map<string, number>();
  const links: EvolutionLink[] = [];

  for (const member of standardMembers) {
    if (!incomingCount.has(member.id)) incomingCount.set(member.id, 0);
    for (const evo of member.evolutions ?? []) {
      const target = standardById.get(evo.id) ?? POKEMON_MAP[evo.id];
      if (!target || isMegaOrPrimal(target) || isShadowForm(target)) continue;
      incomingCount.set(target.id, (incomingCount.get(target.id) ?? 0) + 1);
      links.push({
        fromId: member.id,
        to: target,
        ...(evo.candy != null ? { candy: evo.candy } : {}),
        ...(evo.tradeFree ? { tradeFree: true } : {}),
        ...(evo.item ? { item: evo.item } : {}),
      });
    }
  }

  // BFS stage assignment starting from root species (incomingCount === 0)
  const roots = standardMembers.filter((p) => (incomingCount.get(p.id) ?? 0) === 0);
  const stageOf = new Map<string, number>();
  const queue: Pokemon[] = roots.length > 0 ? [...roots] : standardMembers.slice(0, 1);

  for (const r of queue) stageOf.set(r.id, 0);

  while (queue.length > 0) {
    const current = queue.shift()!;
    const currentStage = stageOf.get(current.id) ?? 0;
    for (const evo of (current.evolutions ?? []) as PokemonEvolution[]) {
      const target = standardById.get(evo.id);
      if (!target) continue;
      const nextStage = currentStage + 1;
      if (!stageOf.has(target.id) || (stageOf.get(target.id) ?? 0) < nextStage) {
        stageOf.set(target.id, nextStage);
        queue.push(target);
      }
    }
  }

  const maxStage = Math.max(0, ...stageOf.values());
  const stages: Pokemon[][] = Array.from({ length: maxStage + 1 }, () => []);
  for (const member of standardMembers) {
    const st = stageOf.get(member.id) ?? 0;
    stages[st].push(member);
  }

  // Alternate forms sharing the same National Dex number as the current Pokémon (or within the family)
  const currentBaseId = pokemon.id.replace(/_shadow$/, '').replace(MEGA_ID_RE, '');
  const alternateForms = standardMembers.filter((p) => p.id !== currentBaseId && p.dex === pokemon.dex);

  return {
    familyId,
    stages: stages.filter((s) => s.length > 0),
    links,
    alternateForms,
    megaEvolutions,
    shadowForms,
  };
}

function mapTierLabelToCode(tier: string): '1' | '3' | '4' | '5' | '6' | '7' {
  if (tier === 'Super Mega Raids') return '7';
  if (tier === 'Mega Raids') return '4';
  const starMatch = /^(\d+)-Star/i.exec(tier);
  if (starMatch) {
    const s = starMatch[1];
    if (s === '1' || s === '3' || s === '4' || s === '5' || s === '6') return s;
  }
  return '5';
}

/**
 * Resolves a human-readable raid boss title from ScrapedDuck / LeekDuck
 * (e.g. "Mega Beedrill", "Shadow Tornadus (Incarnate)", "Sun Crown Pikachu", "Espeon wearing a sun scarf")
 * to its canonical `@raid-lab/engine` Pokemon entry.
 */
export function resolveRaidBossName(rawName: string, tier = '5-Star Raids', shiny = false): ResolvedRaidBoss {
  const trimmed = rawName.trim();
  const isShadow = /^shadow\s+/i.test(trimmed) || /shadow/i.test(tier);
  let cleaned = trimmed.replace(/^shadow\s+/i, '').trim();

  // Detect Mega / Primal prefixes: "Mega Charizard X" -> "Charizard (Mega X)", "Primal Kyogre" -> "Kyogre (Primal)"
  let megaSuffix = '';
  const megaXYMatch = /^mega\s+(.+?)\s+([xy])$/i.exec(cleaned);
  const megaMatch = /^mega\s+(.+)$/i.exec(cleaned);
  const primalMatch = /^primal\s+(.+)$/i.exec(cleaned);

  if (megaXYMatch) {
    cleaned = megaXYMatch[1].trim();
    megaSuffix = `_mega_${megaXYMatch[2].toLowerCase()}`;
  } else if (megaMatch) {
    cleaned = megaMatch[1].trim();
    megaSuffix = '_mega';
  } else if (primalMatch) {
    cleaned = primalMatch[1].trim();
    megaSuffix = '_primal';
  }

  // Regional prefixes: "Alolan Raichu" -> "raichu_alolan"
  let regionalSuffix = '';
  const regionalMatch = /^(alolan|galarian|hisuian|paldean)\s+(.+)$/i.exec(cleaned);
  if (regionalMatch) {
    regionalSuffix = `_${regionalMatch[1].toLowerCase()}`;
    cleaned = regionalMatch[2].trim();
  }

  // Form in parentheses: "Deoxys (Defense)" or "Tornadus (Incarnate Forme)"
  let formToken = '';
  const parenMatch = /^(.+?)\s*\(([^)]+)\)$/.exec(cleaned);
  if (parenMatch) {
    cleaned = parenMatch[1].trim();
    formToken = parenMatch[2]
      .replace(/\bforme?\b/gi, '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');
  }

  // Strip costume phrases: "Espeon wearing a sun scarf" -> "Espeon", "Sun Crown Pikachu" -> "Pikachu"
  cleaned = cleaned.replace(/\s+wearing\s+.+$/i, '').trim();

  const slugify = (s: string) =>
    s
      .toLowerCase()
      .replace(/['’.]/g, '')
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');

  const baseSlug = slugify(cleaned);
  const candidates: string[] = [];

  if (formToken && formToken !== 'normal' && formToken !== 'standard' && formToken !== 'ordinary') {
    candidates.push(`${baseSlug}_${formToken}${megaSuffix}`);
  } else if (formToken) {
    candidates.push(`${baseSlug}_${formToken}${megaSuffix}`);
  }
  if (regionalSuffix) {
    candidates.push(`${baseSlug}${regionalSuffix}${megaSuffix}`);
  }
  candidates.push(`${baseSlug}${megaSuffix}`);
  candidates.push(baseSlug);

  // If costumed prefix like "Sun Crown Pikachu", try the last word ("pikachu")
  const words = cleaned.split(/\s+/);
  if (words.length > 1) {
    const lastWordSlug = slugify(words[words.length - 1]);
    candidates.push(`${lastWordSlug}${megaSuffix}`, lastWordSlug);
    const firstWordSlug = slugify(words[0]);
    candidates.push(`${firstWordSlug}${megaSuffix}`, firstWordSlug);
  }

  let matched: Pokemon | null = null;
  for (const cand of candidates) {
    if (isShadow && POKEMON_MAP[`${cand}_shadow`]) {
      matched = POKEMON_MAP[`${cand}_shadow`];
      break;
    }
    if (POKEMON_MAP[cand]) {
      matched = POKEMON_MAP[cand];
      break;
    }
  }

  return {
    rawName,
    tier,
    shiny,
    pokemon: matched,
    isShadow,
    raidTierCode: mapTierLabelToCode(tier),
  };
}

/**
 * Recommends the top Mega / Primal Pokémon to Mega Evolve for Candy XL farming
 * (+25% XL chance at Mega Level 3 for every active boss sharing at least one type with the Mega).
 */
export function recommendMegaForCandyXl(activeBosses: Pokemon[], limit = 3): MegaXlRecommendation[] {
  const uniqueBosses: Pokemon[] = [];
  const seenBase = new Set<string>();
  for (const boss of activeBosses) {
    if (!boss) continue;
    const key = boss.id.replace(/_shadow$/, '');
    if (seenBase.has(key)) continue;
    seenBase.add(key);
    uniqueBosses.push(boss);
  }

  if (uniqueBosses.length === 0) return [];

  const megas = POKEMON_LIST.filter((p) => isMegaOrPrimal(p) && p.released);

  const scored: MegaXlRecommendation[] = megas.map((mega) => {
    const megaTypes = new Set<PokemonType>(mega.types);
    // Primal Groudon, Primal Kyogre, and Mega Rayquaza boost 3 types via weather/continental aura in Pokémon GO!
    if (mega.id === 'groudon_primal') megaTypes.add('Grass');
    if (mega.id === 'kyogre_primal') {
      megaTypes.add('Electric');
      megaTypes.add('Bug');
    }
    if (mega.id === 'rayquaza_mega') megaTypes.add('Psychic');

    const coveredBossIds: string[] = [];
    for (const boss of uniqueBosses) {
      if (boss.types.some((t) => megaTypes.has(t))) {
        coveredBossIds.push(boss.id);
      }
    }

    return {
      mega,
      coveredCount: coveredBossIds.length,
      totalBosses: uniqueBosses.length,
      coveredBossIds,
      sharedTypes: [...megaTypes],
    };
  });

  return scored
    .filter((item) => item.coveredCount > 0)
    .sort(
      (a, b) =>
        b.coveredCount - a.coveredCount ||
        b.sharedTypes.length - a.sharedTypes.length ||
        b.mega.atk - a.mega.atk ||
        a.mega.id.localeCompare(b.mega.id)
    )
    .slice(0, Math.max(1, limit));
}
