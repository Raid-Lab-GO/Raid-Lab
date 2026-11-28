// Team tab, top strip: save the Simulator's current attacker (with an optional nickname) to the team.
import React, { useState } from 'react';
import { BookmarkCheck, BookmarkPlus } from 'lucide-react';
import type { Move, Pokemon } from '../../types/pokemon';
import { localizePokemonName, TRANSLATIONS, type Locale } from '../../i18n/translations';
import { PokemonIcon } from '../icons/PokemonIcon';
import { TypeIcon } from '../icons/TypeIcon';

interface SaveCurrentAttackerStripProps {
  attacker: Pokemon;
  fastMove: Move;
  chargedMove: Move;
  cp: number;
  level: number;
  ivs: [number, number, number];
  isShadow: boolean;
  locale: Locale;
  onSave: (nickname?: string) => void;
}

export const SaveCurrentAttackerStrip: React.FC<SaveCurrentAttackerStripProps> = ({
  attacker,
  fastMove,
  chargedMove,
  cp,
  level,
  ivs,
  isShadow,
  locale,
  onSave,
}) => {
  const t = TRANSLATIONS[locale];
  const [nickname, setNickname] = useState('');
  const [justSaved, setJustSaved] = useState(false);
  const attackerName = localizePokemonName(attacker.name, locale);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(nickname.trim() || undefined);
    setNickname('');
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 1800);
  };

  return (
    <section className="glass-panel p-5 sm:p-6">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3.5 min-w-0">
          <PokemonIcon
            pokemonId={attacker.id}
            name={attackerName}
            primaryType={attacker.types[0]}
            size={52}
            isShadow={isShadow}
          />
          <div className="min-w-0">
            <div className="text-xs font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
              {t.teamSaveCurrentTitle}
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="font-bold text-slate-900 dark:text-white truncate">{attackerName}</span>
              <span className="font-mono text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300">
                {t.cp} {cp.toLocaleString(t.numberLocale)}
              </span>
              <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                {t.lvShort} {level.toFixed(level % 1 === 0 ? 0 : 1)} · {ivs.join('/')}
              </span>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1">
                <TypeIcon type={fastMove.type} size={13} locale={locale} />
                {fastMove.name}
              </span>
              <span>/</span>
              <span className="inline-flex items-center gap-1">
                <TypeIcon type={chargedMove.type} size={13} locale={locale} />
                {chargedMove.name}
              </span>
            </div>
          </div>
        </div>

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
            {justSaved ? <BookmarkCheck size={15} /> : <BookmarkPlus size={15} />}
            <span>{justSaved ? t.teamSavedToast : t.teamSaveButton}</span>
          </button>
        </div>
      </form>
    </section>
  );
};
