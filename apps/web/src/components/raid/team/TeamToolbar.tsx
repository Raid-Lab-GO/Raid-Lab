// Team tab toolbar: search, sort, gallery/list switch and "clear team".
import React, { useState } from 'react';
import { LayoutGrid, List, Search, X } from 'lucide-react';
import { TRANSLATIONS, type Locale } from '@raid-lab/i18n';
import type { TeamLayout, TeamSort } from '../../../state/teamViewPrefs';

interface TeamToolbarProps {
  locale: Locale;
  search: string;
  sortBy: TeamSort;
  layout: TeamLayout;
  onSearchChange: (search: string) => void;
  onSortChange: (sort: TeamSort) => void;
  onLayoutChange: (layout: TeamLayout) => void;
  onClearTeam: () => void;
}

const PILL_GROUP = 'flex items-center gap-1 rounded-[14px] bg-slate-900/[0.06] dark:bg-white/[0.07] p-1';
const pillClass = (selected: boolean) =>
  `rounded-[10px] px-2.5 py-1 text-xs font-semibold transition-all whitespace-nowrap ${
    selected
      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
  }`;

export const TeamToolbar: React.FC<TeamToolbarProps> = ({
  locale,
  search,
  sortBy,
  layout,
  onSearchChange,
  onSortChange,
  onLayoutChange,
  onClearTeam,
}) => {
  const t = TRANSLATIONS[locale];
  const [confirmClear, setConfirmClear] = useState(false);
  const sorts = [
    { id: 'dps', label: t.teamSortDps },
    { id: 'cp', label: t.teamSortCp },
    { id: 'recent', label: t.teamSortRecent },
  ] as const;
  const layouts = [
    { id: 'gallery', label: t.teamLayoutGallery, Icon: LayoutGrid },
    { id: 'list', label: t.teamLayoutList, Icon: List },
  ] as const;

  return (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
      <label className="glass-control relative flex items-center gap-2 px-3 py-1.5 sm:w-56">
        <Search size={14} className="shrink-0 text-slate-400" />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={t.teamSearchPlaceholder}
          aria-label={t.teamSearchPlaceholder}
          className="w-full bg-transparent text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label={t.teamImportDismiss}
            className="text-slate-400 hover:text-slate-700 dark:hover:text-white"
          >
            <X size={13} />
          </button>
        )}
      </label>

      <div className="flex flex-wrap items-center gap-2.5">
        <div role="radiogroup" aria-label={t.teamSortLabel} className={PILL_GROUP}>
          {sorts.map((opt) => (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={sortBy === opt.id}
              onClick={() => onSortChange(opt.id)}
              className={pillClass(sortBy === opt.id)}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div role="radiogroup" aria-label={t.teamLayoutLabel} className={PILL_GROUP}>
          {layouts.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={layout === id}
              aria-label={label}
              title={label}
              onClick={() => onLayoutChange(id)}
              className={`${pillClass(layout === id)} !px-2`}
            >
              <Icon size={15} />
            </button>
          ))}
        </div>

        {confirmClear ? (
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setConfirmClear(false);
                onClearTeam();
              }}
              className="rounded-[12px] bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
            >
              {t.confirmClearTeam}
            </button>
            <button
              type="button"
              onClick={() => setConfirmClear(false)}
              className="glass-control px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap"
            >
              {t.cancelAction}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="glass-control px-3 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            {t.teamClearAll}
          </button>
        )}
      </div>
    </div>
  );
};
