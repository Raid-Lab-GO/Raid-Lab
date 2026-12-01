import React, { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { ALL_TYPES, buildSearchString, type PokemonType, type SearchFlag } from '@raid-lab/engine';
import { TRANSLATIONS, TYPE_NAMES, type Locale } from '@raid-lab/i18n';

const FLAG_IDS: ReadonlyArray<SearchFlag> = [
  'hundo',
  'threeStar',
  'shiny',
  'shadow',
  'purified',
  'lucky',
  'legendary',
  'mythical',
  'evolve',
  'megaEvolved',
  'dynamax',
  'gigantamax',
];

export const SearchStringPanel: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = TRANSLATIONS[locale];
  const [flags, setFlags] = useState<SearchFlag[]>(['threeStar', 'shadow']);
  const [types, setTypes] = useState<PokemonType[]>([]);
  const [excludeFavorites, setExcludeFavorites] = useState(false);
  const [excludeShiny, setExcludeShiny] = useState(false);
  const [copied, setCopied] = useState(false);

  const toggleFlag = (id: SearchFlag) =>
    setFlags((prev) => (prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]));
  const toggleType = (tp: PokemonType) =>
    setTypes((prev) => (prev.includes(tp) ? prev.filter((item) => item !== tp) : [...prev, tp]));

  const output = useMemo(
    () => buildSearchString({ locale, flags, types, excludeFavorites, excludeShiny }),
    [locale, flags, types, excludeFavorites, excludeShiny]
  );

  const handleCopy = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked.
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-[18px] border border-sky-500/30 bg-sky-500/[0.06] p-4 flex items-center justify-between gap-3">
        <code className="font-mono text-xs sm:text-sm font-bold text-slate-900 dark:text-white break-all">
          {output || t.tools.searchEmpty}
        </code>
        <button
          type="button"
          onClick={handleCopy}
          disabled={!output}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-[12px] bg-sky-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-800 disabled:opacity-40 transition-colors"
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          <span>{copied ? t.tools.searchCopied : t.tools.searchCopy}</span>
        </button>
      </div>

      <div className="space-y-2">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {t.tools.searchFiltersTitle}
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={t.tools.searchFiltersTitle}>
          {FLAG_IDS.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={flags.includes(id)}
              onClick={() => toggleFlag(id)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                flags.includes(id) ? 'bg-sky-700 text-white' : 'glass-control text-slate-700 dark:text-slate-200'
              }`}
            >
              {t.tools.searchFlags[id]}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {t.tools.searchTypesOrTitle}
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={t.tools.searchTypesOrTitle}>
          {ALL_TYPES.map((tp) => (
            <button
              key={tp}
              type="button"
              aria-pressed={types.includes(tp)}
              onClick={() => toggleType(tp)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                types.includes(tp) ? 'bg-indigo-600 text-white' : 'glass-control text-slate-700 dark:text-slate-200'
              }`}
            >
              {TYPE_NAMES[locale][tp]}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-600 dark:text-slate-300">
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={excludeFavorites} onChange={(e) => setExcludeFavorites(e.target.checked)} />
          <span>{t.tools.searchExcludeFavorites}</span>
        </label>
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={excludeShiny} onChange={(e) => setExcludeShiny(e.target.checked)} />
          <span>{t.tools.searchExcludeShiny}</span>
        </label>
      </div>
    </div>
  );
};
