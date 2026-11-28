import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, SlidersHorizontal } from 'lucide-react';
import type { BattleConfig, Move, Pokemon, PokemonType, RaidTier } from '../types/pokemon';
import { ALL_TYPES, getRaidBossHp } from '../utils/calculator';
import {
  getRaidTierLabel,
  TRANSLATIONS,
  TYPE_NAMES,
  type Locale,
} from '../i18n/translations';
import { PokemonPicker } from './PokemonPicker';
import { MovePicker } from './MovePicker';
import { TypeIcon } from './icons/TypeIcon';
import { RaidEggIcon, ShadowAuraIcon } from './icons/GameIcons';

interface DefenderPanelProps {
  defender: Pokemon;
  defFast: Move;
  defCharged: Move;
  config: BattleConfig;
  locale: Locale;
  onSelectPokemon: (pokemon: Pokemon) => void;
  onChange: (patch: Partial<BattleConfig>) => void;
}

const RAID_TIER_IDS: RaidTier[] = ['1', '3', '4', '5', '6', '7', 'custom'];

export const DefenderPanel: React.FC<DefenderPanelProps> = ({
  defender,
  defFast,
  defCharged,
  config,
  locale,
  onSelectPokemon,
  onChange,
}) => {
  const t = TRANSLATIONS[locale];
  const [tierOpen, setTierOpen] = useState(false);
  const [typeEditorOpen, setTypeEditorOpen] = useState(false);
  const tierRef = useRef<HTMLDivElement>(null);

  const bossHp = getRaidBossHp(config.raidTier, config.customHp);
  const activeTierMeta = getRaidTierLabel(config.raidTier, locale);

  const defaultType1 = defender.types[0] || 'Normal';
  const defaultType2 = defender.types[1] || '';
  const isTypeOverridden =
    config.defType1 !== defaultType1 || config.defType2 !== defaultType2;

  useEffect(() => {
    if (!tierOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (tierRef.current && !tierRef.current.contains(e.target as Node)) {
        setTierOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTierOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [tierOpen]);

  return (
    <section className="glass-panel relative z-10 has-[[aria-expanded=true]]:z-40 h-full p-6 flex flex-col gap-5">
      {/* Clean Section Header */}
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
          {t.defenderTitle}
        </h2>
        <div className="text-right">
          <div className="inline-flex items-center gap-1.5 font-mono text-base font-bold tabular-nums text-slate-900 dark:text-white">
            <RaidEggIcon tier={config.raidTier} size={18} />
            <span>
              {bossHp.toLocaleString(t.numberLocale)} {t.hp}
            </span>
          </div>
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {activeTierMeta.name}
          </div>
        </div>
      </div>

      {/* Centered Large Raid Boss Showcase + Dropdown Picker below */}
      <div className="flex-1 flex flex-col justify-center gap-3">
        <PokemonPicker
          variant="hero"
          selected={defender}
          onSelect={onSelectPokemon}
          locale={locale}
          isShadowActive={config.bossShadow}
          placeholder={t.searchDefender}
          heroButtonLabel={t.changeBossButton}
          ariaLabel={t.defenderTitle}
        />

        {/* Compact Utility Row: Manual Type Override + Shadow Raid Boss Toggle */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-0.5">
          <button
            type="button"
            onClick={() => setTypeEditorOpen((prev) => !prev)}
            aria-expanded={typeEditorOpen}
            className={`inline-flex items-center gap-2 rounded-[14px] border px-3 py-1.5 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
              isTypeOverridden
                ? 'border-sky-500/40 bg-sky-500/12 text-sky-700 dark:text-sky-300'
                : 'border-slate-900/9 dark:border-white/12 bg-white/55 dark:bg-white/[0.04] text-slate-700 dark:text-slate-200 hover:bg-white/85 dark:hover:bg-white/[0.08]'
            }`}
          >
            <SlidersHorizontal size={13} className="shrink-0" />
            <span>{isTypeOverridden ? t.overrideTypesActive : t.overrideTypesBtn}</span>
            <span className="inline-flex items-center gap-1">
              <TypeIcon type={config.defType1} size={14} locale={locale} />
              {config.defType2 && <TypeIcon type={config.defType2} size={14} locale={locale} />}
            </span>
            <ChevronDown
              size={13}
              className={`shrink-0 transition-transform duration-200 ${
                typeEditorOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={config.bossShadow}
            onClick={() => onChange({ bossShadow: !config.bossShadow })}
            className={`inline-flex items-center gap-1.5 rounded-[14px] border px-3 py-1.5 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 ${
              config.bossShadow
                ? 'border-purple-500/45 bg-purple-500/14 text-purple-700 dark:text-purple-300'
                : 'border-slate-900/9 dark:border-white/12 bg-white/55 dark:bg-white/[0.04] text-slate-700 dark:text-slate-200 hover:bg-white/85 dark:hover:bg-white/[0.08]'
            }`}
          >
            <ShadowAuraIcon size={14} />
            <span>{config.bossShadow ? t.shadowRaidActive : t.shadowRaidBtn}</span>
          </button>

          {isTypeOverridden && (
            <button
              type="button"
              onClick={() => onChange({ defType1: defaultType1, defType2: defaultType2 })}
              className="text-xs font-semibold text-sky-600 hover:text-sky-700 dark:text-sky-400 dark:hover:text-sky-300 px-1.5 transition-colors"
            >
              {t.resetTypesBtn}
            </button>
          )}
        </div>

        {/* Collapsible Defensive Type Selectors */}
        {typeEditorOpen && (
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <label className="glass-control relative flex items-center gap-2.5 px-3 py-2 focus-within:ring-2 focus-within:ring-sky-500">
              <TypeIcon type={config.defType1} size={20} locale={locale} />
              <div className="min-w-0 flex-1">
                <div className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  {t.type1}
                </div>
                <select
                  value={config.defType1}
                  onChange={(e) => onChange({ defType1: e.target.value as PokemonType })}
                  className="w-full cursor-pointer bg-transparent text-sm font-semibold text-slate-900 dark:text-white focus:outline-none"
                >
                  {ALL_TYPES.map((type) => (
                    <option
                      key={type}
                      value={type}
                      className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white"
                    >
                      {TYPE_NAMES[locale][type]}
                    </option>
                  ))}
                </select>
              </div>
            </label>

            <label className="glass-control relative flex items-center gap-2.5 px-3 py-2 focus-within:ring-2 focus-within:ring-sky-500">
              {config.defType2 ? (
                <TypeIcon type={config.defType2} size={20} locale={locale} />
              ) : (
                <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-dashed border-slate-400/60 text-[10px] text-slate-400">
                  —
                </span>
              )}
              <div className="min-w-0 flex-1">
                <div className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  {t.type2}
                </div>
                <select
                  value={config.defType2}
                  onChange={(e) => onChange({ defType2: e.target.value as PokemonType | '' })}
                  className="w-full cursor-pointer bg-transparent text-sm font-semibold text-slate-900 dark:text-white focus:outline-none"
                >
                  <option
                    value=""
                    className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white"
                  >
                    {t.none}
                  </option>
                  {ALL_TYPES.map((type) => (
                    <option
                      key={type}
                      value={type}
                      className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white"
                    >
                      {TYPE_NAMES[locale][type]}
                    </option>
                  ))}
                </select>
              </div>
            </label>
          </div>
        )}
      </div>

      {/* Bottom Aligned Controls: Boss Moves + Raid Tier Dropdown */}
      <div className="mt-auto space-y-4">
        <div className="border-t border-slate-900/[0.07] dark:border-white/[0.08] pt-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <MovePicker
            label={t.bossFastAttack}
            category="fast"
            pokemon={defender}
            selectedMove={defFast}
            locale={locale}
            onSelect={(defFastId) => onChange({ defFastId })}
          />
          <MovePicker
            label={t.bossChargedAttack}
            category="charged"
            pokemon={defender}
            selectedMove={defCharged}
            locale={locale}
            onSelect={(defChargedId) => onChange({ defChargedId })}
          />
        </div>

        {/* Raid Tier Dropdown Menu */}
        <div
          ref={tierRef}
          className="border-t border-slate-900/[0.07] dark:border-white/[0.08] pt-4 relative"
        >
          <div className="mb-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
            {t.raidTierLabel}
          </div>

          <button
            type="button"
            onClick={() => setTierOpen((prev) => !prev)}
            aria-expanded={tierOpen}
            className="glass-control group flex w-full items-center gap-3 px-3.5 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          >
            <RaidEggIcon tier={config.raidTier} size={24} />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                {activeTierMeta.name}
              </div>
              <div className="mt-0.5 font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                {bossHp.toLocaleString(t.numberLocale)} {t.hp}
              </div>
            </div>
            <ChevronDown
              size={16}
              className={`shrink-0 text-slate-400 transition-transform duration-200 ${
                tierOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {tierOpen && (
            <div
              className="glass-bar absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-[20px] p-2"
              role="listbox"
              aria-label={t.raidTierLabel}
            >
              <div className="divide-y divide-slate-900/[0.05] dark:divide-white/[0.06]">
                {RAID_TIER_IDS.map((tierId) => {
                  const meta = getRaidTierLabel(tierId, locale);
                  const isSelected = config.raidTier === tierId;
                  return (
                    <button
                      key={tierId}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        onChange({ raidTier: tierId });
                        setTierOpen(false);
                      }}
                      className={`flex w-full items-center gap-3 rounded-[14px] px-3 py-2.5 text-left transition-colors ${
                        isSelected
                          ? 'bg-sky-500/12 dark:bg-sky-400/15'
                          : 'hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.06]'
                      }`}
                    >
                      <RaidEggIcon tier={tierId} size={20} className="shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-slate-900 dark:text-white">
                          {meta.name}
                        </div>
                        <div className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                          {meta.hpLabel}
                        </div>
                      </div>
                      {isSelected && (
                        <Check size={15} className="shrink-0 text-sky-600 dark:text-sky-400" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {config.raidTier === 'custom' && (
            <div className="mt-3 flex items-center justify-between gap-3 rounded-[16px] border border-sky-500/30 bg-sky-500/8 px-4 py-2.5">
              <label
                htmlFor="custom-hp-input"
                className="text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                {t.customHpLabel}
              </label>
              <input
                id="custom-hp-input"
                type="number"
                min={100}
                step={500}
                value={config.customHp}
                onChange={(e) => onChange({ customHp: parseInt(e.target.value, 10) || 0 })}
                className="glass-control w-32 px-3 py-1.5 text-right font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
