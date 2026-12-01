// Searchable Pokédex directory island receiving a compact index (no moves payload).
import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import type { PokemonType } from '@raid-lab/engine/types';
import { ALL_TYPES } from '@raid-lab/engine';
import { TRANSLATIONS, TYPE_NAMES, type Locale } from '@raid-lab/i18n';
import { PokemonIcon, TypeInlineList } from '@raid-lab/ui';

export interface DexIndexItem {
  id: string;
  name: string;
  englishName: string;
  types: PokemonType[];
  atk: number;
  def: number;
  sta: number;
  maxCp: number;
  released: boolean;
}

interface DexIndexProps {
  items: DexIndexItem[];
  locale: Locale;
}

const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

export const DexIndex: React.FC<DexIndexProps> = ({ items, locale }) => {
  const t = TRANSLATIONS[locale];
  const [query, setQuery] = useState('');
  const [selectedType, setSelectedType] = useState<PokemonType | ''>('');
  const [includeUnreleased, setIncludeUnreleased] = useState(false);

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    return items
      .filter((p) => {
        if (!includeUnreleased && !p.released) return false;
        if (selectedType && !p.types.includes(selectedType)) return false;
        if (!q) return true;
        return normalize(p.name).includes(q) || normalize(p.englishName).includes(q);
      })
      .slice(0, 60);
  }, [items, query, selectedType, includeUnreleased]);

  return (
    <section className="glass-panel p-4 sm:p-7 space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label={t.dex.searchLabel}
            placeholder={t.dex.searchPlaceholder}
            className="glass-control w-full py-2 pl-9 pr-8 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={t.clearSearch}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={includeUnreleased}
            onChange={(e) => setIncludeUnreleased(e.target.checked)}
            className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
          />
          <span>{t.dex.includeUnreleased}</span>
        </label>
      </div>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label={t.dex.filterByType}>
        <button
          type="button"
          aria-pressed={selectedType === ''}
          onClick={() => setSelectedType('')}
          className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
            selectedType === ''
              ? 'bg-sky-700 text-white'
              : 'glass-control text-slate-600 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-white/10'
          }`}
        >
          {t.all}
        </button>
        {ALL_TYPES.map((tp) => (
          <button
            key={tp}
            type="button"
            aria-pressed={selectedType === tp}
            onClick={() => setSelectedType(selectedType === tp ? '' : tp)}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
              selectedType === tp
                ? 'bg-sky-700 text-white'
                : 'glass-control text-slate-600 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-white/10'
            }`}
          >
            {TYPE_NAMES[locale][tp]}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="py-12 text-center space-y-3">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{t.dex.emptyFiltered}</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedType('');
            }}
            className="glass-control px-4 py-2 text-xs font-semibold text-sky-600 dark:text-sky-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          >
            {t.clearFilters}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <a
              key={p.id}
              href={`/${locale}/dex/${p.id}`}
              className="min-w-0 rounded-[18px] border border-slate-900/[0.08] dark:border-white/[0.09] bg-white/50 dark:bg-white/[0.03] hover:bg-white/80 dark:hover:bg-white/[0.06] p-3.5 flex items-center gap-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <PokemonIcon
                pokemonId={p.id}
                name={p.name}
                primaryType={p.types[0]}
                size={48}
                isShadow={p.id.endsWith('_shadow')}
              />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-bold text-slate-900 dark:text-white">{p.name}</div>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <TypeInlineList types={p.types} iconSize={13} locale={locale} showText={false} />
                  <span className="font-mono text-[11px] font-semibold tabular-nums text-slate-500 dark:text-slate-400">
                    {t.cp} {p.maxCp.toLocaleString(t.numberLocale)}
                  </span>
                </div>
              </div>
            </a>
          ))}
        </div>
      )}
    </section>
  );
};
