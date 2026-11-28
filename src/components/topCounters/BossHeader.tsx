import React from 'react';
import { Swords } from 'lucide-react';
import type { BattleConfig, Move, Pokemon, PokemonType } from '../../types/pokemon';
import { getDefensiveWeaknesses, getRaidBossHp } from '../../engine';
import { getRaidTierLabel, localizePokemonName, TRANSLATIONS, TYPE_NAMES, type Locale } from '../../i18n/translations';
import { PokemonIcon } from '../icons/PokemonIcon';
import { TypeIcon, TypeInlineList } from '../icons/TypeIcon';
import { ShadowAuraIcon } from '../icons/GameIcons';
import { PokemonPicker } from '../PokemonPicker';

interface TopCountersBossHeaderProps {
  defender: Pokemon;
  defTypes: PokemonType[];
  defFast: Move;
  defCharged: Move;
  config: BattleConfig;
  locale: Locale;
  onSelectDefender: (pokemon: Pokemon) => void;
}

/** Boss card on top of the Top Counters tab: who, tier, moves, weaknesses, and a boss switcher. */
export const TopCountersBossHeader: React.FC<TopCountersBossHeaderProps> = ({
  defender,
  defTypes,
  defFast,
  defCharged,
  config,
  locale,
  onSelectDefender,
}) => {
  const t = TRANSLATIONS[locale];
  const defenderName = localizePokemonName(defender.name, locale);
  const tierInfo = getRaidTierLabel(config.raidTier, locale);
  const bossHp = getRaidBossHp(config.raidTier, config.customHp);
  const { doubleWeakTypes, weakTypes } = getDefensiveWeaknesses(defTypes);

  return (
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
          <span className="font-semibold text-slate-600 dark:text-slate-300">{t.weaknessesLabel}:</span>
          {doubleWeakTypes.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] font-bold text-rose-600 dark:text-rose-400">2.56×</span>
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
              <span className="font-mono text-[11px] font-bold text-amber-600 dark:text-amber-400">1.6×</span>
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
  );
};
