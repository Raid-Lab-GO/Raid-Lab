import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  Search,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';
import type {
  BattleConfig,
  Move,
  Pokemon,
  PokemonType,
  TopCounterEntry,
  TopCounterFilters,
  TopCounterSort,
} from '../types/pokemon';
import {
  getDefensiveWeaknesses,
  getRaidBossHp,
  rankTopCounters,
  isEliteMove,
} from '../utils/calculator';
import {
  getRaidTierLabel,
  localizePokemonName,
  TRANSLATIONS,
  TYPE_NAMES,
  type Locale,
} from '../i18n/translations';
import { PokemonIcon } from './icons/PokemonIcon';
import { TypeIcon, TypeInlineList } from './icons/TypeIcon';
import { MegaHelixIcon, ShadowAuraIcon } from './icons/GameIcons';
import { PokemonPicker } from './PokemonPicker';

interface TopCountersPanelProps {
  defender: Pokemon;
  defFast: Move;
  defCharged: Move;
  config: BattleConfig;
  locale: Locale;
  onSelectDefender: (pokemon: Pokemon) => void;
  onUseCounter: (entry: TopCounterEntry, counterLevel: number) => void;
  onSaveCounterToTeam: (entry: TopCounterEntry, counterLevel: number) => void;
}

const COUNTER_LEVELS = [40, 50] as const;

export const TopCountersPanel: React.FC<TopCountersPanelProps> = ({
  defender,
  defFast,
  defCharged,
  config,
  locale,
  onSelectDefender,
  onUseCounter,
  onSaveCounterToTeam,
}) => {
  const t = TRANSLATIONS[locale];
  const [sortBy, setSortBy] = useState<TopCounterSort>('er');
  const [counterLevel, setCounterLevel] = useState<number>(40);
  const [filters, setFilters] = useState<TopCounterFilters>({
    includeMega: true,
    oneMega: true,
    includeElite: true,
    includeShadow: true,
    includeUnreleased: false,
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});

  const defenderName = localizePokemonName(defender.name, locale);
  const tierInfo = getRaidTierLabel(config.raidTier, locale);
  const bossHp = getRaidBossHp(config.raidTier, config.customHp);

  const defTypes: PokemonType[] = useMemo(() => {
    const arr: PokemonType[] = [config.defType1];
    if (config.defType2 && config.defType2 !== config.defType1) {
      arr.push(config.defType2);
    }
    return arr;
  }, [config.defType1, config.defType2]);

  const { doubleWeakTypes, weakTypes } = useMemo(
    () => getDefensiveWeaknesses(defTypes),
    [defTypes]
  );

  const allCounters = useMemo(
    () => rankTopCounters(config, filters, sortBy, counterLevel, 50),
    [config, filters, sortBy, counterLevel]
  );

  const displayedCounters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allCounters.slice(0, 30);
    return allCounters.filter((entry) => {
      const enName = entry.pokemon.name.toLowerCase();
      const locName = localizePokemonName(entry.pokemon.name, locale).toLowerCase();
      return (
        enName.includes(q) ||
        locName.includes(q) ||
        entry.fastMove.name.toLowerCase().includes(q) ||
        entry.chargedMove.name.toLowerCase().includes(q)
      );
    });
  }, [allCounters, searchQuery, locale]);

  const bestScore =
    allCounters[0]
      ? sortBy === 'dps'
        ? allCounters[0].dps
        : sortBy === 'tdo'
        ? allCounters[0].tdo
        : allCounters[0].er
      : 1;

  const handleSave = (entry: TopCounterEntry) => {
    onSaveCounterToTeam(entry, counterLevel);
    const key = `${entry.pokemon.id}-${entry.fastMove.id}-${entry.chargedMove.id}`;
    setSavedIds((prev) => ({ ...prev, [key]: true }));
    window.setTimeout(() => {
      setSavedIds((prev) => ({ ...prev, [key]: false }));
    }, 1800);
  };

  const renderEffTag = (eff: number) => {
    if (eff >= 2.5) {
      return (
        <span className="font-mono text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
          2.56×
        </span>
      );
    }
    if (eff >= 1.5) {
      return (
        <span className="font-mono text-[10px] font-semibold text-emerald-600/90 dark:text-emerald-400/90">
          1.6×
        </span>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Boss Context Header Card (elevated z-30 for Boss picker dropdown) */}
      <section className="glass-panel relative z-30 has-[[aria-expanded=true]]:z-40 p-6 sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          {/* Left: Selected Raid Boss */}
          <div className="flex items-center gap-4 sm:gap-5 min-w-0">
            <div className="shrink-0">
              <PokemonIcon
                pokemonId={defender.id}
                name={defenderName}
                primaryType={defTypes[0]}
                size={76}
                isShadow={config.bossShadow}
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                <Swords size={14} />
                <span>{t.topCountersEyebrow}</span>
              </div>
              <h2 className="mt-0.5 text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white truncate">
                {t.topCountersTitle(defenderName)}
              </h2>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                <TypeInlineList types={defTypes} iconSize={15} locale={locale} />
                <span>·</span>
                <span className="font-mono font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                  {tierInfo.short} ({bossHp.toLocaleString(t.numberLocale)} {t.hp})
                </span>
                {config.bossShadow && (
                  <>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-purple-600 dark:text-purple-400">
                      <ShadowAuraIcon size={13} />
                      {t.shadowRaidActive}
                    </span>
                  </>
                )}
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <TypeIcon type={defFast.type} size={13} locale={locale} />
                  {defFast.name}
                </span>
                <span>/</span>
                <span className="inline-flex items-center gap-1">
                  <TypeIcon type={defCharged.type} size={13} locale={locale} />
                  {defCharged.name}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Quick Boss Switcher */}
          <div className="w-full lg:w-[320px] shrink-0">
            <PokemonPicker
              selected={defender}
              onSelect={onSelectDefender}
              locale={locale}
              isShadowActive={config.bossShadow}
              placeholder={t.searchDefender}
              ariaLabel={t.defenderTitle}
            />
          </div>
        </div>

        {/* Weaknesses Strip */}
        {(doubleWeakTypes.length > 0 || weakTypes.length > 0) && (
          <div className="mt-5 pt-4 border-t border-slate-900/[0.07] dark:border-white/[0.08] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
            <span className="font-semibold text-slate-600 dark:text-slate-300">
              {t.weaknessesLabel}:
            </span>
            {doubleWeakTypes.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[11px] font-bold text-rose-600 dark:text-rose-400">
                  2.56×
                </span>
                {doubleWeakTypes.map((type) => (
                  <span
                    key={type}
                    className="inline-flex items-center gap-1 font-medium text-slate-800 dark:text-slate-100"
                  >
                    <TypeIcon type={type} size={15} locale={locale} />
                    <span>{TYPE_NAMES[locale][type]}</span>
                  </span>
                ))}
              </div>
            )}
            {weakTypes.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[11px] font-bold text-amber-600 dark:text-amber-400">
                  1.6×
                </span>
                {weakTypes.map((type) => (
                  <span
                    key={type}
                    className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-slate-200"
                  >
                    <TypeIcon type={type} size={15} locale={locale} />
                    <span>{TYPE_NAMES[locale][type]}</span>
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Main Ranked Counters Glass Panel */}
      <section className="glass-panel relative z-10 p-6 sm:p-7">
        {/* Controls Toolbar */}
        <div className="flex flex-col gap-4 pb-5 border-b border-slate-900/[0.07] dark:border-white/[0.08]">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Sort & Level Segmented Controls */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Sort Segmented */}
              <div className="flex items-center gap-1 rounded-[14px] bg-slate-900/[0.06] dark:bg-white/[0.07] p-1">
                {(
                  [
                    { id: 'er', label: t.sortEr },
                    { id: 'dps', label: t.sortDps },
                    { id: 'tdo', label: t.sortTdo },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSortBy(opt.id)}
                    className={`rounded-[10px] px-3 py-1.5 text-xs font-semibold transition-all ${
                      sortBy === opt.id
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {/* Level Segmented */}
              <div className="flex items-center gap-1 rounded-[14px] bg-slate-900/[0.06] dark:bg-white/[0.07] p-1">
                {COUNTER_LEVELS.map((lv) => (
                  <button
                    key={lv}
                    type="button"
                    onClick={() => setCounterLevel(lv)}
                    className={`rounded-[10px] px-3 py-1.5 font-mono text-xs font-semibold tabular-nums transition-all ${
                      counterLevel === lv
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {t.lvShort} {lv}
                  </button>
                ))}
              </div>
            </div>

            {/* Filter Toggles + Search */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setFilters((f) => ({ ...f, includeMega: !f.includeMega }))
                }
                aria-pressed={filters.includeMega}
                className={`inline-flex items-center gap-1.5 rounded-[14px] border px-3 py-1.5 text-xs font-semibold transition-all ${
                  filters.includeMega
                    ? 'border-sky-500/40 bg-sky-500/12 text-sky-700 dark:text-sky-300'
                    : 'border-slate-900/10 dark:border-white/10 bg-white/40 dark:bg-white/[0.03] text-slate-500 dark:text-slate-400'
                }`}
              >
                <MegaHelixIcon size={14} />
                <span>{t.filterMega}</span>
              </button>

              <button
                type="button"
                onClick={() => setFilters((f) => ({ ...f, oneMega: !f.oneMega }))}
                aria-pressed={filters.oneMega}
                disabled={!filters.includeMega}
                title={t.filterOneMegaNote}
                className={`inline-flex items-center gap-1.5 rounded-[14px] border px-3 py-1.5 text-xs font-semibold transition-all disabled:opacity-40 ${
                  filters.oneMega && filters.includeMega
                    ? 'border-sky-500/40 bg-sky-500/12 text-sky-700 dark:text-sky-300'
                    : 'border-slate-900/10 dark:border-white/10 bg-white/40 dark:bg-white/[0.03] text-slate-500 dark:text-slate-400'
                }`}
              >
                <span>{t.filterOneMega}</span>
              </button>

              <button
                type="button"
                onClick={() => setFilters((f) => ({ ...f, includeElite: !f.includeElite }))}
                aria-pressed={filters.includeElite}
                title={t.filterEliteNote}
                className={`inline-flex items-center gap-1.5 rounded-[14px] border px-3 py-1.5 text-xs font-semibold transition-all ${
                  filters.includeElite
                    ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                    : 'border-slate-900/10 dark:border-white/10 bg-white/40 dark:bg-white/[0.03] text-slate-500 dark:text-slate-400'
                }`}
              >
                <span>{t.filterElite}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setFilters((f) => ({ ...f, includeShadow: !f.includeShadow }))
                }
                aria-pressed={filters.includeShadow}
                className={`inline-flex items-center gap-1.5 rounded-[14px] border px-3 py-1.5 text-xs font-semibold transition-all ${
                  filters.includeShadow
                    ? 'border-purple-500/40 bg-purple-500/12 text-purple-700 dark:text-purple-300'
                    : 'border-slate-900/10 dark:border-white/10 bg-white/40 dark:bg-white/[0.03] text-slate-500 dark:text-slate-400'
                }`}
              >
                <ShadowAuraIcon size={14} />
                <span>{t.filterShadow}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setFilters((f) => ({
                    ...f,
                    includeUnreleased: !f.includeUnreleased,
                  }))
                }
                aria-pressed={filters.includeUnreleased}
                className={`inline-flex items-center gap-1.5 rounded-[14px] border px-3 py-1.5 text-xs font-semibold transition-all ${
                  filters.includeUnreleased
                    ? 'border-amber-500/40 bg-amber-500/12 text-amber-700 dark:text-amber-300'
                    : 'border-slate-900/10 dark:border-white/10 bg-white/40 dark:bg-white/[0.03] text-slate-500 dark:text-slate-400'
                }`}
              >
                <Sparkles size={13} />
                <span>{t.filterUnreleased}</span>
              </button>

              {/* Inline Search */}
              <div className="relative flex-1 sm:flex-initial sm:w-52">
                <Search
                  size={14}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.filterSearchPlaceholder}
                  className="glass-control w-full py-1.5 pl-8 pr-7 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label={t.clearSearch}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{t.topCountersSub(counterLevel, tierInfo.name)}</span>
            <span className="font-mono tabular-nums">
              {t.showingTopCount(displayedCounters.length)}
            </span>
          </div>
        </div>

        {/* Counters Table */}
        {displayedCounters.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            {t.topCountersEmpty}
          </div>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-900/[0.07] dark:border-white/[0.08] text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-3 pr-2 w-10">#</th>
                  <th className="py-3 px-3">{t.colCounter}</th>
                  <th className="py-3 px-3">{t.colBestMoveset}</th>
                  <th className="py-3 px-3 text-right">DPS</th>
                  <th className="py-3 px-3 text-right">{t.colEr}</th>
                  <th className="py-3 px-3 text-right">TDO</th>
                  <th className="py-3 px-3 text-right">TTW</th>
                  <th className="py-3 pl-3 text-right">{t.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/[0.05] dark:divide-white/[0.06] text-sm">
                {displayedCounters.map((entry, idx) => {
                  const pName = localizePokemonName(entry.pokemon.name, locale);
                  const isCurrentAttacker =
                    entry.pokemon.id === config.attackerId &&
                    entry.fastMove.id === config.atkFastId &&
                    entry.chargedMove.id === config.atkChargedId;
                  const key = `${entry.pokemon.id}-${entry.fastMove.id}-${entry.chargedMove.id}`;
                  const isSaved = Boolean(savedIds[key]);
                  const metricVal =
                    sortBy === 'dps'
                      ? entry.dps
                      : sortBy === 'tdo'
                      ? entry.tdo
                      : entry.er;
                  const pctOfBest = (metricVal / bestScore) * 100;

                  return (
                    <tr
                      key={entry.pokemon.id}
                      className={`transition-colors ${
                        isCurrentAttacker
                          ? 'bg-sky-500/10 dark:bg-sky-400/12'
                          : 'hover:bg-slate-900/[0.03] dark:hover:bg-white/[0.04]'
                      }`}
                    >
                      {/* Rank */}
                      <td className="py-3.5 pr-2 font-mono text-xs font-bold tabular-nums">
                        <span
                          className={
                            idx === 0
                              ? 'text-amber-500 dark:text-amber-400'
                              : idx <= 2
                              ? 'text-sky-600 dark:text-sky-400'
                              : 'text-slate-400 dark:text-slate-500'
                          }
                        >
                          {idx + 1}
                        </span>
                      </td>

                      {/* Counter Pokemon */}
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <PokemonIcon
                            pokemonId={entry.pokemon.id}
                            name={pName}
                            primaryType={entry.pokemon.types[0]}
                            size={44}
                            isShadow={entry.isShadow}
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-semibold text-slate-900 dark:text-white truncate">
                                {pName}
                              </span>
                              {!entry.pokemon.released && (
                                <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                                  ({t.unreleased})
                                </span>
                              )}
                            </div>
                            <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                              <TypeInlineList
                                types={entry.pokemon.types}
                                iconSize={14}
                                locale={locale}
                                showText={false}
                              />
                              <span className="font-mono tabular-nums">
                                {t.cp} {entry.attackerCp.toLocaleString(t.numberLocale)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Optimal Moveset */}
                      <td className="py-3.5 px-3">
                        <div className="flex flex-col gap-1 text-xs">
                          <div className="flex items-center gap-1.5">
                            <TypeIcon
                              type={entry.fastMove.type}
                              size={15}
                              locale={locale}
                            />
                            <span className="font-medium text-slate-800 dark:text-slate-100">
                              {entry.fastMove.name}
                            </span>
                            {isEliteMove(entry.pokemon, entry.fastMove.id) && (
                              <span
                                className="rounded-md bg-emerald-500/15 px-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300"
                                title={t.eliteMoveTooltip}
                              >
                                {t.eliteBadge}
                              </span>
                            )}
                            {entry.fastSTAB > 1 && (
                              <span className="text-[10px] font-bold text-sky-600 dark:text-sky-400">
                                STAB
                              </span>
                            )}
                            {renderEffTag(entry.fastEff)}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <TypeIcon
                              type={entry.chargedMove.type}
                              size={15}
                              locale={locale}
                            />
                            <span className="font-semibold text-slate-900 dark:text-white">
                              {entry.chargedMove.name}
                            </span>
                            {isEliteMove(entry.pokemon, entry.chargedMove.id) && (
                              <span
                                className="rounded-md bg-emerald-500/15 px-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300"
                                title={t.eliteMoveTooltip}
                              >
                                {t.eliteBadge}
                              </span>
                            )}
                            {entry.chargedSTAB > 1 && (
                              <span className="text-[10px] font-bold text-sky-600 dark:text-sky-400">
                                STAB
                              </span>
                            )}
                            {renderEffTag(entry.chargedEff)}
                          </div>
                        </div>
                      </td>

                      {/* DPS */}
                      <td className="py-3.5 px-3 text-right">
                        <div
                          className={`font-mono font-bold tabular-nums ${
                            sortBy === 'dps'
                              ? 'text-sky-600 dark:text-sky-400'
                              : 'text-slate-900 dark:text-white'
                          }`}
                        >
                          {entry.dps.toFixed(1)}
                        </div>
                        {sortBy === 'dps' && (
                          <div className="font-mono text-[10px] tabular-nums text-slate-400">
                            {pctOfBest.toFixed(0)}%
                          </div>
                        )}
                      </td>

                      {/* ER */}
                      <td className="py-3.5 px-3 text-right">
                        <div
                          className={`font-mono font-bold tabular-nums ${
                            sortBy === 'er'
                              ? 'text-sky-600 dark:text-sky-400'
                              : 'text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {entry.er.toFixed(1)}
                        </div>
                        {sortBy === 'er' && (
                          <div className="font-mono text-[10px] tabular-nums text-slate-400">
                            {pctOfBest.toFixed(0)}%
                          </div>
                        )}
                      </td>

                      {/* TDO */}
                      <td className="py-3.5 px-3 text-right">
                        <div
                          className={`font-mono tabular-nums ${
                            sortBy === 'tdo'
                              ? 'font-bold text-sky-600 dark:text-sky-400'
                              : 'text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {entry.tdo.toFixed(0)}
                        </div>
                        {sortBy === 'tdo' && (
                          <div className="font-mono text-[10px] tabular-nums text-slate-400">
                            {pctOfBest.toFixed(0)}%
                          </div>
                        )}
                      </td>

                      {/* TTW & Trainers */}
                      <td className="py-3.5 px-3 text-right">
                        <div className="font-mono text-xs font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                          {entry.totalTimeWithRelobby.toFixed(0)}s
                        </div>
                        <div className="font-mono text-[10px] tabular-nums text-slate-500 dark:text-slate-400">
                          {entry.canSolo
                            ? 'Solo'
                            : `${entry.recommended}+ ${locale === 'pt' ? 'tr.' : 'tr.'}`}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 pl-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleSave(entry)}
                            title={isSaved ? t.addedToTeamTooltip : t.addToTeamTooltip}
                            aria-label={
                              isSaved ? t.addedToTeamTooltip : t.addToTeamTooltip
                            }
                            className={`glass-control inline-flex h-8 w-8 items-center justify-center transition-colors ${
                              isSaved
                                ? 'text-emerald-600 dark:text-emerald-400 border-emerald-500/40'
                                : 'text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400'
                            }`}
                          >
                            {isSaved ? (
                              <BookmarkCheck size={14} />
                            ) : (
                              <BookmarkPlus size={14} />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => onUseCounter(entry, counterLevel)}
                            className="glass-control inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-sky-500/40"
                          >
                            <span>{t.useAsAttacker}</span>
                            <ArrowRight size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
