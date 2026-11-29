// Team tab data: each saved member with its Pokémon, moves, CP and result
// against the current boss, filtered by the search box and sorted.
import { useMemo } from 'react';
import type { BattleConfig, CalculationResult, Move, Pokemon, SavedTeamPokemon } from '@raid-lab/engine/types';
import {
  calculateRaidBattle,
  CHARGED_MOVES,
  computeCp,
  FAST_MOVES,
  MOVES_MAP,
  POKEMON_LIST,
  POKEMON_MAP,
} from '@raid-lab/engine';
import { localizeMoveName, localizePokemonName, type Locale } from '@raid-lab/i18n';
import type { TeamSort } from '../../../state/teamViewPrefs';

export interface EnrichedTeamMember {
  member: SavedTeamPokemon;
  pokemon: Pokemon;
  pokemonName: string;
  fastMove: Move;
  chargedMove: Move;
  secondChargedMove: Move | null;
  /** Charged move that deals higher DPS against the current boss. */
  bestChargedMoveId: string;
  cp: number;
  battleRes: CalculationResult | null;
  isActive: boolean;
}

function isLoadedInSimulator(config: BattleConfig, member: SavedTeamPokemon): boolean {
  const matchesCharged =
    config.atkChargedId === member.chargedMoveId ||
    (Boolean(member.secondChargedMoveId) && config.atkChargedId === member.secondChargedMoveId);
  return (
    config.attackerId === member.pokemonId &&
    config.atkLevel === member.level &&
    config.atkIV === member.atkIV &&
    config.defIV === member.defIV &&
    config.staIV === member.staIV &&
    config.atkFastId === member.fastMoveId &&
    matchesCharged &&
    config.atkShadow === member.isShadow
  );
}

function enrichMember(member: SavedTeamPokemon, config: BattleConfig, locale: Locale): EnrichedTeamMember {
  const pokemon = POKEMON_MAP[member.pokemonId] || POKEMON_LIST[0];
  const secondChargedMove = member.secondChargedMoveId ? (MOVES_MAP[member.secondChargedMoveId] ?? null) : null;
  const baseSim = {
    ...config,
    attackerId: member.pokemonId,
    atkLevel: member.level,
    atkIV: member.atkIV,
    defIV: member.defIV,
    staIV: member.staIV,
    atkFastId: member.fastMoveId,
    atkShadow: member.isShadow,
  };
  const primaryRes = calculateRaidBattle({ ...baseSim, atkChargedId: member.chargedMoveId });
  const secondaryRes = secondChargedMove
    ? calculateRaidBattle({ ...baseSim, atkChargedId: secondChargedMove.id })
    : null;
  const useSecondary = Boolean(secondaryRes && (!primaryRes || secondaryRes.dps > primaryRes.dps));

  return {
    member,
    pokemon,
    pokemonName: localizePokemonName(pokemon.name, locale),
    fastMove: MOVES_MAP[member.fastMoveId] || FAST_MOVES[0],
    chargedMove: MOVES_MAP[member.chargedMoveId] || CHARGED_MOVES[0],
    secondChargedMove,
    bestChargedMoveId: useSecondary && secondChargedMove ? secondChargedMove.id : member.chargedMoveId,
    cp: computeCp(pokemon, member.level, member.atkIV, member.defIV, member.staIV),
    battleRes: useSecondary ? secondaryRes : primaryRes,
    isActive: isLoadedInSimulator(config, member),
  };
}

const normalizeSearch = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function matchesSearch(entry: EnrichedTeamMember, query: string): boolean {
  if (!query) return true;
  const haystack = [
    entry.pokemonName,
    entry.pokemon.name,
    entry.member.nickname ?? '',
    entry.fastMove.name,
    localizeMoveName(entry.fastMove.id, entry.fastMove.name, 'pt'),
    entry.chargedMove.name,
    localizeMoveName(entry.chargedMove.id, entry.chargedMove.name, 'pt'),
    entry.secondChargedMove?.name ?? '',
    entry.secondChargedMove ? localizeMoveName(entry.secondChargedMove.id, entry.secondChargedMove.name, 'pt') : '',
  ];
  return haystack.some((text) => normalizeSearch(text).includes(query));
}

function compareMembers(sortBy: TeamSort) {
  return (a: EnrichedTeamMember, b: EnrichedTeamMember): number => {
    if (sortBy === 'dps') return (b.battleRes?.dps ?? 0) - (a.battleRes?.dps ?? 0);
    if (sortBy === 'cp') return b.cp - a.cp;
    return b.member.createdAt - a.member.createdAt;
  };
}

export function useEnrichedTeam(
  team: SavedTeamPokemon[],
  config: BattleConfig,
  locale: Locale,
  sortBy: TeamSort,
  search: string
): EnrichedTeamMember[] {
  // The battle results only depend on the team and config, so typing in the
  // search box or changing the sort doesn't recompute them.
  const enriched = useMemo(() => team.map((member) => enrichMember(member, config, locale)), [team, config, locale]);
  return useMemo(() => {
    const query = normalizeSearch(search.trim());
    return enriched.filter((entry) => matchesSearch(entry, query)).sort(compareMembers(sortBy));
  }, [enriched, sortBy, search]);
}
