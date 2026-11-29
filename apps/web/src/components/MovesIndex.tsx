// Searchable Moves database table with official pt-BR + EN search and PvE metrics.
import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import type { Move, PokemonType } from '@raid-lab/engine/types';
import { ALL_TYPES, normalizeType } from '@raid-lab/engine';
import { localizeMoveName, TYPE_NAMES, type Locale } from '@raid-lab/i18n';
import { TypeIcon } from '@raid-lab/ui';

interface MovesIndexProps {
  moves: Move[];
  locale: Locale;
}

const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

export const MovesIndex: React.FC<MovesIndexProps> = ({ moves, locale }) => {
  const isPt = locale === 'pt';
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | 'fast' | 'charged'>('all');
  const [selectedType, setSelectedType] = useState<PokemonType | ''>('');

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    return moves.filter((m) => {
      if (category !== 'all' && m.category !== category) return false;
      const normType = normalizeType(m.type);
      if (selectedType && normType !== selectedType) return false;
      if (!q) return true;
      return (
        normalize(m.name).includes(q) ||
        normalize(localizeMoveName(m.id, m.name, 'pt')).includes(q) ||
        normalize(TYPE_NAMES[locale][normType]).includes(q)
      );
    });
  }, [moves, query, category, selectedType, locale]);

  return (
    <section className="glass-panel p-6 sm:p-7 space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isPt ? 'Buscar ataque (PT ou EN)...' : 'Search move...'}
            className="glass-control w-full py-2 pl-9 pr-8 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={isPt ? 'Limpar busca' : 'Clear search'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 rounded-[14px] bg-slate-900/[0.06] dark:bg-white/[0.07] p-1">
          {(
            [
              { id: 'all', label: isPt ? 'Todos' : 'All' },
              { id: 'fast', label: isPt ? 'Ágeis' : 'Fast' },
              { id: 'charged', label: isPt ? 'Carregados' : 'Charged' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setCategory(opt.id)}
              className={`rounded-[10px] px-3 py-1.5 text-xs font-semibold transition-all ${
                category === opt.id
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setSelectedType('')}
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            selectedType === '' ? 'bg-sky-600 text-white' : 'glass-control text-slate-600 dark:text-slate-300'
          }`}
        >
          {isPt ? 'Todos' : 'All'}
        </button>
        {ALL_TYPES.map((tp) => (
          <button
            key={tp}
            type="button"
            onClick={() => setSelectedType(selectedType === tp ? '' : tp)}
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              selectedType === tp ? 'bg-sky-600 text-white' : 'glass-control text-slate-600 dark:text-slate-300'
            }`}
          >
            {TYPE_NAMES[locale][tp]}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] text-left text-xs">
          <thead>
            <tr className="border-b border-slate-900/[0.07] dark:border-white/[0.08] text-slate-500 dark:text-slate-400">
              <th className="py-2.5 pr-3">{isPt ? 'Ataque' : 'Move'}</th>
              <th className="py-2.5 px-3">{isPt ? 'Categoria' : 'Category'}</th>
              <th className="py-2.5 px-3 text-right">{isPt ? 'Poder' : 'Power'}</th>
              <th className="py-2.5 px-3 text-right">{isPt ? 'Energia' : 'Energy'}</th>
              <th className="py-2.5 px-3 text-right">{isPt ? 'Duração' : 'Duration'}</th>
              <th className="py-2.5 pl-3 text-right">DPS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-900/[0.05] dark:divide-white/[0.06]">
            {filtered.map((m) => {
              const dps = m.duration > 0 ? m.power / m.duration : 0;
              return (
                <tr key={m.id} className="hover:bg-white/50 dark:hover:bg-white/[0.03]">
                  <td className="py-2.5 pr-3">
                    <div className="flex items-center gap-2">
                      <TypeIcon type={m.type} size={18} locale={locale} />
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {localizeMoveName(m.id, m.name, locale)}
                      </span>
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400">
                    {m.category === 'fast' ? (isPt ? 'Ágil' : 'Fast') : isPt ? 'Carregado' : 'Charged'}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums">{m.power}</td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums">{m.energy}</td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums">{m.duration.toFixed(1)}s</td>
                  <td className="py-2.5 pl-3 text-right font-mono font-bold tabular-nums text-sky-600 dark:text-sky-400">
                    {dps.toFixed(1)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};
