// Searchable move dropdown; lists the Pokémon's own moves first, with an option to show every move.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import type { Move, Pokemon } from '@raid-lab/engine/types';
import { CHARGED_MOVES, FAST_MOVES, getPokemonNativeMoves, getSTAB, normalizeType } from '@raid-lab/engine';
import { localizeMoveName, TRANSLATIONS, TYPE_NAMES, type Locale } from '@raid-lab/i18n';
import { FieldLabel, TypeIcon } from '@raid-lab/ui';

interface MovePickerProps {
  label: string;
  /** Explanation for the "i" bubble next to the label. */
  info?: string;
  category: 'fast' | 'charged';
  pokemon: Pokemon;
  selectedMove: Move;
  locale: Locale;
  onSelect: (moveId: string) => void;
}

export const MovePicker: React.FC<MovePickerProps> = ({
  label,
  info,
  category,
  pokemon,
  selectedMove,
  locale,
  onSelect,
}) => {
  const t = TRANSLATIONS[locale];
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [showAll, setShowAll] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const nativeMoves = useMemo(() => getPokemonNativeMoves(pokemon, category), [pokemon, category]);

  const allCategoryMoves = category === 'fast' ? FAST_MOVES : CHARGED_MOVES;
  const nativeIds = useMemo(() => new Set(nativeMoves.map((m) => m.id)), [nativeMoves]);

  // Opening on a move this Pokémon can't learn shows every move, so the
  // selected one is visible in the list.
  const toggleOpen = () => {
    if (!open && !nativeIds.has(selectedMove.id) && nativeMoves.length > 0) setShowAll(true);
    setOpen(!open);
  };

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
      window.clearTimeout(timer);
    };
  }, [open]);

  const filteredMoves = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = showAll || nativeMoves.length === 0 ? allCategoryMoves : nativeMoves;
    const matched = base.filter((m) => {
      if (!q) return true;
      const normType = normalizeType(m.type);
      const ptName = localizeMoveName(m.id, m.name, 'pt');
      return (
        m.name.toLowerCase().includes(q) ||
        ptName.toLowerCase().includes(q) ||
        m.type.toLowerCase().includes(q) ||
        TYPE_NAMES.pt[normType].toLowerCase().includes(q)
      );
    });
    if (showAll && !q) {
      return [...matched].sort((a, b) => {
        const aNative = nativeIds.has(a.id) ? 1 : 0;
        const bNative = nativeIds.has(b.id) ? 1 : 0;
        if (aNative !== bNative) return bNative - aNative;
        return a.name.localeCompare(b.name);
      });
    }
    return matched;
  }, [query, showAll, nativeMoves, allCategoryMoves, nativeIds]);

  const hasStab = getSTAB(selectedMove.type, pokemon.types) > 1;

  return (
    <div ref={containerRef} className="relative">
      <div className="mb-1.5 flex items-center justify-between">
        <FieldLabel label={label} info={info} />
        {hasStab && (
          <span className="font-mono text-[11px] font-semibold text-sky-600 dark:text-sky-400">STAB 1.2×</span>
        )}
      </div>

      <button
        type="button"
        onClick={toggleOpen}
        aria-expanded={open}
        className="glass-control group flex w-full items-center gap-3 px-3.5 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
      >
        <TypeIcon type={selectedMove.type} size={24} locale={locale} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">
            {localizeMoveName(selectedMove.id, selectedMove.name, locale)}
          </div>
          <div className="mt-0.5 font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
            {selectedMove.power} {t.pwrShort} · {selectedMove.energy}e · {selectedMove.duration.toFixed(1)}s
          </div>
        </div>
        <ChevronDown
          size={16}
          className={`shrink-0 text-slate-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          className="glass-bar glass-menu absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-[20px] p-3"
          role="dialog"
          aria-label={label}
        >
          {/* Toggle Native vs All Moves */}
          <div className="mb-2 grid grid-cols-2 gap-1 rounded-[14px] bg-slate-900/[0.06] dark:bg-white/[0.06] p-1">
            <button
              type="button"
              onClick={() => setShowAll(false)}
              className={`rounded-[11px] px-2.5 py-1.5 text-xs font-semibold transition-all ${
                !showAll
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {t.pokemonMoves} ({nativeMoves.length})
            </button>
            <button
              type="button"
              onClick={() => setShowAll(true)}
              className={`rounded-[11px] px-2.5 py-1.5 text-xs font-semibold transition-all ${
                showAll
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {t.allMoves} ({allCategoryMoves.length})
            </button>
          </div>

          {/* Search */}
          <div className="relative">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.filterMovesPlaceholder}
              className="w-full rounded-[14px] border border-slate-900/10 dark:border-white/12 bg-white/80 dark:bg-slate-950/60 py-2 pl-9 pr-8 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                aria-label={t.clearSearch}
              >
                <X size={13} />
              </button>
            )}
          </div>

          {/* Move list */}
          <div className="apple-scroll mt-2 max-h-60 overflow-y-auto divide-y divide-slate-900/[0.05] dark:divide-white/[0.06]">
            {filteredMoves.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">{t.noMoveFound}</div>
            ) : (
              filteredMoves.map((move) => {
                const isSelected = move.id === selectedMove.id;
                const moveStab = getSTAB(move.type, pokemon.types) > 1;
                const isNative = nativeIds.has(move.id);
                return (
                  <button
                    key={move.id}
                    type="button"
                    onClick={() => {
                      onSelect(move.id);
                      setOpen(false);
                      setQuery('');
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-[12px] px-2.5 py-2 text-left transition-colors ${
                      isSelected
                        ? 'bg-sky-500/12 dark:bg-sky-400/15'
                        : 'hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.06]'
                    }`}
                  >
                    <TypeIcon type={move.type} size={20} locale={locale} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                          {localizeMoveName(move.id, move.name, locale)}
                        </span>
                        {moveStab && <span className="text-[10px] font-bold text-sky-600 dark:text-sky-400">STAB</span>}
                        {showAll && isNative && (
                          <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                            · {t.nativeTag}
                          </span>
                        )}
                      </div>
                      <div className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                        {move.power} {t.pwrShort} · {move.energy}e · {move.duration.toFixed(1)}s
                      </div>
                    </div>
                    {isSelected && <Check size={15} className="shrink-0 text-sky-600 dark:text-sky-400" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
