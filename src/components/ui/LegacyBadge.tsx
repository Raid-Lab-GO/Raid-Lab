// Badge for legacy (Elite TM) moves.
import React from 'react';
import { TRANSLATIONS, type Locale } from '../../i18n/translations';

/** Tag for moves that need an Elite TM or an event (legacy moves). */
export const LegacyBadge: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = TRANSLATIONS[locale];
  return (
    <span
      className="rounded-md bg-emerald-500/15 px-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300"
      title={t.legacyMoveTooltip}
    >
      {t.legacyBadge}
    </span>
  );
};
