// "Load into the Simulator" and "Remove" buttons, shared by the gallery card and the list row.
import React from 'react';
import { ArrowRight, CheckCircle2, Trash2 } from 'lucide-react';
import { TRANSLATIONS, type Locale } from '../../i18n/translations';

interface TeamMemberActionsProps {
  isActive: boolean;
  locale: Locale;
  compact?: boolean;
  onLoad: () => void;
  onDelete: () => void;
}

export const TeamMemberActions: React.FC<TeamMemberActionsProps> = ({
  isActive,
  locale,
  compact,
  onLoad,
  onDelete,
}) => {
  const t = TRANSLATIONS[locale];
  return (
    <div className={`flex items-center ${compact ? 'gap-0.5 sm:gap-2 justify-end' : 'gap-2 justify-between pt-1'}`}>
      {isActive ? (
        <span
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400"
          title={t.teamActiveInSim}
        >
          <CheckCircle2 size={15} />
          <span className={compact ? 'sr-only sm:not-sr-only' : ''}>{t.teamActiveInSim}</span>
        </span>
      ) : (
        <button
          type="button"
          onClick={onLoad}
          title={t.teamLoadBtn}
          aria-label={t.teamLoadBtn}
          className={`inline-flex items-center justify-center gap-1.5 rounded-[14px] bg-slate-900 dark:bg-white text-xs font-semibold text-white dark:text-slate-900 hover:opacity-90 transition-opacity ${
            compact ? 'p-2' : 'flex-1 px-3.5 py-2'
          }`}
        >
          {!compact && <span>{t.teamLoadBtn}</span>}
          <ArrowRight size={13} />
        </button>
      )}
      <button
        type="button"
        onClick={onDelete}
        title={t.teamDeleteTooltip}
        aria-label={t.teamDeleteTooltip}
        className="rounded-[12px] p-2 text-slate-400 hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
      >
        <Trash2 size={15} />
      </button>
    </div>
  );
};
