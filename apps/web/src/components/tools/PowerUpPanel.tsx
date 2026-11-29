import React, { useMemo, useState } from 'react';
import { calculatePowerUpCost, type PowerUpVariant } from '@raid-lab/engine';
import { TRANSLATIONS, type Locale } from '@raid-lab/i18n';
import { SegmentedControl } from '@raid-lab/ui';

function clampHalfLevel(raw: string, fallback: number): number {
  const parsed = Number(raw);
  if (!raw.trim() || !Number.isFinite(parsed)) return fallback;
  return Math.max(1, Math.min(50, Math.round(parsed * 2) / 2));
}

export const PowerUpPanel: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = TRANSLATIONS[locale];
  const [fromDraft, setFromDraft] = useState('20');
  const [toDraft, setToDraft] = useState('40');
  const [variant, setVariant] = useState<PowerUpVariant>('normal');

  const fromLevel = clampHalfLevel(fromDraft, 20);
  const toLevel = Math.max(fromLevel, clampHalfLevel(toDraft, 40));
  const cost = useMemo(() => calculatePowerUpCost(fromLevel, toLevel, variant), [fromLevel, toLevel, variant]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
          {t.tools.powerCurrentLevel}
          <input
            type="number"
            min={1}
            max={50}
            step={0.5}
            value={fromDraft}
            onChange={(e) => setFromDraft(e.target.value)}
            onBlur={() => setFromDraft(String(fromLevel))}
            className="glass-control mt-1.5 w-full px-3.5 py-2 font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-white"
          />
        </label>

        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
          {t.tools.powerTargetLevel}
          <input
            type="number"
            min={1}
            max={50}
            step={0.5}
            value={toDraft}
            onChange={(e) => setToDraft(e.target.value)}
            onBlur={() => setToDraft(String(toLevel))}
            className="glass-control mt-1.5 w-full px-3.5 py-2 font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-white"
          />
        </label>

        <div className="space-y-1.5">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{t.tools.powerVariant}</span>
          <SegmentedControl
            ariaLabel={t.tools.powerVariant}
            value={variant}
            onChange={setVariant}
            options={[
              { value: 'normal', label: t.tools.powerNormal },
              { value: 'shadow', label: t.tools.powerShadow },
              { value: 'lucky', label: t.tools.powerLucky },
              { value: 'purified', label: t.tools.powerPurified },
            ]}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-[18px] border border-amber-500/25 bg-amber-500/[0.06] p-4">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t.tools.powerStardust}</div>
          <div className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-amber-600 dark:text-amber-400">
            {cost.stardust.toLocaleString(t.numberLocale)}
          </div>
        </div>

        <div className="rounded-[18px] border border-sky-500/25 bg-sky-500/[0.06] p-4">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t.tools.powerCandy}</div>
          <div className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-sky-600 dark:text-sky-400">
            {cost.candy.toLocaleString(t.numberLocale)}
          </div>
        </div>

        <div className="rounded-[18px] border border-purple-500/25 bg-purple-500/[0.06] p-4">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t.tools.powerXlCandy}</div>
          <div className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-purple-600 dark:text-purple-400">
            {cost.xlCandy.toLocaleString(t.numberLocale)}
          </div>
        </div>
      </div>
    </div>
  );
};
