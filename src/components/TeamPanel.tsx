import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  CheckCircle2,
  Trash2,
  Users,
} from 'lucide-react';
import type {
  BattleConfig,
  Move,
  Pokemon,
  SavedTeamPokemon,
} from '../types/pokemon';
import {
  calculateRaidBattle,
  CHARGED_MOVES,
  computeCp,
  FAST_MOVES,
  MOVES_MAP,
  POKEMON_LIST,
  POKEMON_MAP,
} from '../utils/calculator';
import {
  getRaidTierLabel,
  localizePokemonName,
  TRANSLATIONS,
  type Locale,
} from '../i18n/translations';
import { PokemonIcon } from './icons/PokemonIcon';
import { TypeIcon, TypeInlineList } from './icons/TypeIcon';
import { BestBuddyRibbonIcon, ShadowAuraIcon } from './icons/GameIcons';

interface TeamPanelProps {
  team: SavedTeamPokemon[];
  config: BattleConfig;
  currentAttacker: Pokemon;
  currentFastMove: Move;
  currentChargedMove: Move;
  currentCp: number;
  defender: Pokemon;
  locale: Locale;
  onSaveCurrentAttacker: (nickname?: string) => void;
  onLoadTeamMember: (member: SavedTeamPokemon) => void;
  onDeleteTeamMember: (id: string) => void;
  onClearTeam: () => void;
}

type TeamSort = 'dps' | 'cp' | 'recent';

export const TeamPanel: React.FC<TeamPanelProps> = ({
  team,
  config,
  currentAttacker,
  currentFastMove,
  currentChargedMove,
  currentCp,
  defender,
  locale,
  onSaveCurrentAttacker,
  onLoadTeamMember,
  onDeleteTeamMember,
  onClearTeam,
}) => {
  const t = TRANSLATIONS[locale];
  const [nickname, setNickname] = useState('');
  const [justSaved, setJustSaved] = useState(false);
  const [sortBy, setSortBy] = useState<TeamSort>('dps');

  const defenderName = localizePokemonName(defender.name, locale);
  const currentAttackerName = localizePokemonName(currentAttacker.name, locale);
  const tierShort = getRaidTierLabel(config.raidTier, locale).short;

  const enrichedTeam = useMemo(() => {
    const list = team.map((member) => {
      const pokemon = POKEMON_MAP[member.pokemonId] || POKEMON_LIST[0];
      const fastMove = MOVES_MAP[member.fastMoveId] || FAST_MOVES[0];
      const chargedMove = MOVES_MAP[member.chargedMoveId] || CHARGED_MOVES[0];
      const cp = computeCp(
        pokemon,
        member.level,
        member.atkIV,
        member.defIV,
        member.staIV
      );
      const battleRes = calculateRaidBattle({
        ...config,
        attackerId: member.pokemonId,
        atkLevel: member.level,
        atkIV: member.atkIV,
        defIV: member.defIV,
        staIV: member.staIV,
        atkFastId: member.fastMoveId,
        atkChargedId: member.chargedMoveId,
        atkShadow: member.isShadow,
      });

      const isActive =
        config.attackerId === member.pokemonId &&
        config.atkLevel === member.level &&
        config.atkIV === member.atkIV &&
        config.defIV === member.defIV &&
        config.staIV === member.staIV &&
        config.atkFastId === member.fastMoveId &&
        config.atkChargedId === member.chargedMoveId &&
        config.atkShadow === member.isShadow;

      return {
        member,
        pokemon,
        fastMove,
        chargedMove,
        cp,
        battleRes,
        isActive,
      };
    });

    return list.sort((a, b) => {
      if (sortBy === 'dps') {
        return (b.battleRes?.dps ?? 0) - (a.battleRes?.dps ?? 0);
      }
      if (sortBy === 'cp') {
        return b.cp - a.cp;
      }
      return b.member.createdAt - a.member.createdAt;
    });
  }, [team, config, sortBy]);

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveCurrentAttacker(nickname.trim() || undefined);
    setNickname('');
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 1800);
  };

  return (
    <div className="space-y-6">
      {/* Quick Save Current Attacker Strip */}
      <section className="glass-panel p-5 sm:p-6">
        <form
          onSubmit={handleSaveSubmit}
          className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
        >
          {/* Current Attacker Preview */}
          <div className="flex items-center gap-3.5 min-w-0">
            <PokemonIcon
              pokemonId={currentAttacker.id}
              name={currentAttackerName}
              primaryType={currentAttacker.types[0]}
              size={52}
              isShadow={config.atkShadow}
            />
            <div className="min-w-0">
              <div className="text-xs font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                {t.teamSaveCurrentTitle}
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="font-bold text-slate-900 dark:text-white truncate">
                  {currentAttackerName}
                </span>
                <span className="font-mono text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300">
                  {t.cp} {currentCp.toLocaleString(t.numberLocale)}
                </span>
                <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                  {t.lvShort}{' '}
                  {config.atkLevel.toFixed(config.atkLevel % 1 === 0 ? 0 : 1)} ·{' '}
                  {config.atkIV}/{config.defIV}/{config.staIV}
                </span>
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <TypeIcon
                    type={currentFastMove.type}
                    size={13}
                    locale={locale}
                  />
                  {currentFastMove.name}
                </span>
                <span>/</span>
                <span className="inline-flex items-center gap-1">
                  <TypeIcon
                    type={currentChargedMove.type}
                    size={13}
                    locale={locale}
                  />
                  {currentChargedMove.name}
                </span>
              </div>
            </div>
          </div>

          {/* Nickname input + Save button */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 lg:w-auto">
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              maxLength={32}
              placeholder={t.teamNicknamePlaceholder}
              className="glass-control sm:w-64 px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <button
              type="submit"
              className={`inline-flex items-center justify-center gap-2 rounded-[16px] px-4 py-2.5 text-xs font-semibold shadow-xs transition-all whitespace-nowrap ${
                justSaved
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-900 text-white hover:opacity-90 dark:bg-white dark:text-slate-900'
              }`}
            >
              {justSaved ? (
                <>
                  <BookmarkCheck size={15} />
                  <span>{t.teamSavedToast}</span>
                </>
              ) : (
                <>
                  <BookmarkPlus size={15} />
                  <span>{t.teamSaveButton}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {/* Saved Team Roster */}
      <section className="glass-panel p-6 sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pb-5 border-b border-slate-900/[0.07] dark:border-white/[0.08]">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
              <Users size={14} />
              <span>{t.teamEyebrow}</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              {t.teamTitle}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {t.teamSub(team.length, defenderName, tierShort)}
            </p>
          </div>

          {team.length > 0 && (
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-1 rounded-[14px] bg-slate-900/[0.06] dark:bg-white/[0.07] p-1">
                {(
                  [
                    { id: 'dps', label: t.teamSortDps },
                    { id: 'cp', label: t.teamSortCp },
                    { id: 'recent', label: t.teamSortRecent },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSortBy(opt.id)}
                    className={`rounded-[10px] px-2.5 py-1 text-xs font-semibold transition-all whitespace-nowrap ${
                      sortBy === opt.id
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={onClearTeam}
                className="glass-control px-3 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 whitespace-nowrap"
              >
                {t.teamClearAll}
              </button>
            </div>
          )}
        </div>

        {team.length === 0 ? (
          <div className="py-14 text-center max-w-md mx-auto">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              {t.teamEmptyTitle}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {t.teamEmptyBody}
            </p>
            <button
              type="button"
              onClick={() => onSaveCurrentAttacker()}
              className="mt-5 inline-flex items-center gap-2 rounded-[16px] bg-sky-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-sky-700 transition-colors"
            >
              <BookmarkPlus size={15} />
              <span>{t.teamSaveCurrentTitle}</span>
            </button>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {enrichedTeam.map(
              ({
                member,
                pokemon,
                fastMove,
                chargedMove,
                cp,
                battleRes,
                isActive,
              }) => {
                const pokemonName = localizePokemonName(pokemon.name, locale);
                const levelText = member.level.toFixed(
                  member.level % 1 === 0 ? 0 : 1
                );

                return (
                  <article
                    key={member.id}
                    className={`rounded-[20px] border p-4 flex flex-col justify-between gap-4 transition-all ${
                      isActive
                        ? 'border-sky-500/45 bg-sky-500/[0.07] dark:bg-sky-400/[0.09]'
                        : 'border-slate-900/[0.08] dark:border-white/[0.09] bg-white/50 dark:bg-white/[0.03] hover:bg-white/75 dark:hover:bg-white/[0.05]'
                    }`}
                  >
                    {/* Header: Sprite, Name, CP & Stats */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <PokemonIcon
                          pokemonId={pokemon.id}
                          name={pokemonName}
                          primaryType={pokemon.types[0]}
                          size={52}
                          isShadow={member.isShadow}
                        />
                        <div className="min-w-0">
                          <h3 className="font-bold text-sm text-slate-900 dark:text-white truncate">
                            {member.nickname || pokemonName}
                          </h3>
                          {member.nickname && (
                            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                              {pokemonName}
                            </div>
                          )}
                          <div className="mt-1 flex items-center gap-2">
                            <TypeInlineList
                              types={pokemon.types}
                              iconSize={14}
                              locale={locale}
                              showText={false}
                            />
                            {member.isShadow && (
                              <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-purple-600 dark:text-purple-400">
                                <ShadowAuraIcon size={12} />
                                {locale === 'pt' ? 'Sombroso' : 'Shadow'}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="inline-flex items-center gap-1 font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                          {member.level >= 50.5 && (
                            <BestBuddyRibbonIcon size={14} />
                          )}
                          <span>
                            {t.cp} {cp.toLocaleString(t.numberLocale)}
                          </span>
                        </div>
                        <div className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                          {t.lvShort} {levelText} · {member.atkIV}/
                          {member.defIV}/{member.staIV}
                        </div>
                      </div>
                    </div>

                    {/* Moveset */}
                    <div className="flex flex-col gap-1.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-medium text-slate-800 dark:text-slate-100 truncate">
                          <TypeIcon
                            type={fastMove.type}
                            size={15}
                            locale={locale}
                          />
                          <span className="truncate">{fastMove.name}</span>
                        </span>
                        <span className="font-mono text-[10px] text-slate-400 shrink-0">
                          {t.fastAttack}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white truncate">
                          <TypeIcon
                            type={chargedMove.type}
                            size={15}
                            locale={locale}
                          />
                          <span className="truncate">{chargedMove.name}</span>
                        </span>
                        <span className="font-mono text-[10px] text-slate-400 shrink-0">
                          {t.chargedAttack}
                        </span>
                      </div>
                    </div>

                    {/* Live Boss Metrics */}
                    {battleRes && (
                      <div className="rounded-[14px] border border-slate-900/[0.06] dark:border-white/[0.07] bg-slate-900/[0.03] dark:bg-white/[0.03] px-3 py-2.5">
                        <div className="mb-1.5 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          <span className="truncate">
                            {t.teamVsBossLabel(defenderName)}
                          </span>
                          <span className="font-mono shrink-0">{tierShort}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400">
                              DPS
                            </div>
                            <div className="font-mono text-sm font-bold tabular-nums text-sky-600 dark:text-sky-400">
                              {battleRes.dps.toFixed(1)}
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400">
                              TDO
                            </div>
                            <div className="font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                              {battleRes.tdo.toFixed(0)}
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400">
                              TTW
                            </div>
                            <div className="font-mono text-sm font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                              {battleRes.totalTimeWithRelobby.toFixed(0)}s
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center justify-between gap-2 pt-1">
                      {isActive ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 size={15} />
                          <span>{t.teamActiveInSim}</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onLoadTeamMember(member)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-[14px] bg-slate-900 dark:bg-white px-3.5 py-2 text-xs font-semibold text-white dark:text-slate-900 hover:opacity-90 transition-opacity"
                        >
                          <span>{t.teamLoadBtn}</span>
                          <ArrowRight size={13} />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteTeamMember(member.id)}
                        title={t.teamDeleteTooltip}
                        aria-label={t.teamDeleteTooltip}
                        className="rounded-[12px] p-2 text-slate-400 hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </article>
                );
              }
            )}
          </div>
        )}
      </section>
    </div>
  );
};
