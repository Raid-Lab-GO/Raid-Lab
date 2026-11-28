import React from 'react';
import { Shield } from 'lucide-react';
import type { AdventureEffect, BattleConfig } from '../types/pokemon';
import { TRANSLATIONS, type Locale } from '../i18n/translations';
import {
  AdventureEffectIcon,
  FriendshipHeartIcon,
  MegaHelixIcon,
  PartyPowerIcon,
  WeatherBoostIcon,
} from './icons/GameIcons';

interface BattleModifiersBarProps {
  config: BattleConfig;
  locale: Locale;
  onChange: (patch: Partial<BattleConfig>) => void;
}

export const BattleModifiersBar: React.FC<BattleModifiersBarProps> = ({
  config,
  locale,
  onChange,
}) => {
  const t = TRANSLATIONS[locale];

  const adventureOptions: { label: string; value: AdventureEffect }[] = [
    { label: t.adventureNone, value: 'none' },
    { label: t.adventureBlade, value: 'blade' },
    { label: t.adventureBash, value: 'bash' },
  ];

  return (
    <section className="glass-panel relative z-10 p-5" aria-label={t.modifiersAria}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* Weather Boost */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <WeatherBoostIcon size={16} />
            <span>{t.weatherBoost}</span>
          </div>
          <div className="grid grid-cols-2 gap-1 rounded-[16px] bg-slate-900/[0.06] dark:bg-white/[0.06] p-1">
            {[
              { label: t.weatherNone, value: 1 },
              { label: '1.2×', value: 1.2 },
            ].map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChange({ weather: opt.value })}
                className={`rounded-[12px] py-2 text-xs font-semibold transition-all ${
                  config.weather === opt.value
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Friendship (including new Forever Friends 1.12x) */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <FriendshipHeartIcon size={15} filled={config.friendship > 1} />
            <span>{t.friendship}</span>
          </div>
          <select
            value={config.friendship}
            onChange={(e) => onChange({ friendship: parseFloat(e.target.value) })}
            aria-label={t.friendship}
            className="glass-control h-[42px] w-full cursor-pointer px-3 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            <option value={1} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
              {t.friendshipNone}
            </option>
            <option value={1.03} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
              {t.friendshipGood}
            </option>
            <option value={1.05} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
              {t.friendshipGreat}
            </option>
            <option value={1.07} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
              {t.friendshipUltra}
            </option>
            <option value={1.1} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
              {t.friendshipBest}
            </option>
            <option value={1.12} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
              {t.friendshipForever}
            </option>
          </select>
        </div>

        {/* Mega Ally Boost */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <MegaHelixIcon size={16} />
            <span>{t.megaAllyBoost}</span>
          </div>
          <div className="grid grid-cols-3 gap-1 rounded-[16px] bg-slate-900/[0.06] dark:bg-white/[0.06] p-1">
            {[
              { label: t.megaOff, value: 1 },
              { label: '1.1×', value: 1.1 },
              { label: '1.3×', value: 1.3 },
            ].map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChange({ megaBoost: opt.value })}
                className={`rounded-[12px] py-2 font-mono text-xs font-semibold tabular-nums transition-all ${
                  config.megaBoost === opt.value
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Party Power */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <PartyPowerIcon size={16} />
            <span>{t.partyPower}</span>
          </div>
          <div className="grid grid-cols-2 gap-1 rounded-[16px] bg-slate-900/[0.06] dark:bg-white/[0.06] p-1">
            {[
              { label: t.partyOff, value: 1 },
              { label: t.partyOn, value: 2 },
            ].map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChange({ partyPower: opt.value })}
                className={`rounded-[12px] py-2 text-xs font-semibold transition-all ${
                  config.partyPower === opt.value
                    ? 'bg-sky-600 text-white shadow-xs dark:bg-sky-500'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Adventure Effect (Behemoth Blade / Behemoth Bash) */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <AdventureEffectIcon size={16} />
            <span>{t.adventureEffect}</span>
          </div>
          <div className="grid grid-cols-3 gap-1 rounded-[16px] bg-slate-900/[0.06] dark:bg-white/[0.06] p-1">
            {adventureOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChange({ adventureEffect: opt.value })}
                className={`rounded-[12px] px-1.5 py-2 text-[11px] font-semibold truncate transition-all ${
                  config.adventureEffect === opt.value
                    ? opt.value === 'none'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                      : 'bg-indigo-600 text-white shadow-xs dark:bg-indigo-500'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
                title={opt.label}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Dodge Boss Charged */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <Shield size={15} className="text-emerald-600 dark:text-emerald-400" />
            <span>{t.dodgeCharged}</span>
          </div>
          <div className="grid grid-cols-2 gap-1 rounded-[16px] bg-slate-900/[0.06] dark:bg-white/[0.06] p-1">
            {[
              { label: t.no, value: 1 },
              { label: t.yesDodge, value: 0.25 },
            ].map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChange({ dodgeBoss: opt.value })}
                className={`rounded-[12px] py-2 text-xs font-semibold transition-all ${
                  config.dodgeBoss === opt.value
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
