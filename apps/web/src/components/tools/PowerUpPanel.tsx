import React, { useMemo, useState } from 'react';
import { calculatePowerUpCost, type PowerUpVariant } from '@raid-lab/engine';
import type { Locale } from '@raid-lab/i18n';
import { SegmentedControl } from '@raid-lab/ui';

export const PowerUpPanel: React.FC<{ locale: Locale }> = ({ locale }) => {
  const isPt = locale === 'pt';
  const [fromLevel, setFromLevel] = useState(20);
  const [toLevel, setToLevel] = useState(40);
  const [variant, setVariant] = useState<PowerUpVariant>('normal');

  const cost = useMemo(() => calculatePowerUpCost(fromLevel, toLevel, variant), [fromLevel, toLevel, variant]);
  const numberLocale = isPt ? 'pt-BR' : 'en-US';

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
          {isPt ? 'Nível Atual' : 'Current Level'}
          <input
            type="number"
            min={1}
            max={50}
            step={0.5}
            value={fromLevel}
            onChange={(e) => setFromLevel(Number(e.target.value) || 1)}
            className="glass-control mt-1.5 w-full px-3.5 py-2 font-mono text-sm font-bold text-slate-900 dark:text-white"
          />
        </label>

        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
          {isPt ? 'Nível Alvo' : 'Target Level'}
          <input
            type="number"
            min={1}
            max={50}
            step={0.5}
            value={toLevel}
            onChange={(e) => setToLevel(Number(e.target.value) || 40)}
            className="glass-control mt-1.5 w-full px-3.5 py-2 font-mono text-sm font-bold text-slate-900 dark:text-white"
          />
        </label>

        <div className="space-y-1.5">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            {isPt ? 'Tipo de Pokémon' : 'Variant'}
          </span>
          <SegmentedControl
            ariaLabel={isPt ? 'Tipo de Pokémon' : 'Variant'}
            value={variant}
            onChange={setVariant}
            options={[
              { value: 'normal', label: 'Normal' },
              { value: 'shadow', label: isPt ? 'Sombroso' : 'Shadow' },
              { value: 'lucky', label: isPt ? 'Sortudo' : 'Lucky' },
              { value: 'purified', label: isPt ? 'Purificado' : 'Purified' },
            ]}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-[18px] border border-amber-500/25 bg-amber-500/[0.06] p-4">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {isPt ? 'Poeira Estelar' : 'Stardust'}
          </div>
          <div className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-amber-600 dark:text-amber-400">
            {cost.stardust.toLocaleString(numberLocale)}
          </div>
        </div>

        <div className="rounded-[18px] border border-sky-500/25 bg-sky-500/[0.06] p-4">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{isPt ? 'Doces' : 'Candy'}</div>
          <div className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-sky-600 dark:text-sky-400">
            {cost.candy.toLocaleString(numberLocale)}
          </div>
        </div>

        <div className="rounded-[18px] border border-purple-500/25 bg-purple-500/[0.06] p-4">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {isPt ? 'Doces GG (XL)' : 'XL Candy'}
          </div>
          <div className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-purple-600 dark:text-purple-400">
            {cost.xlCandy.toLocaleString(numberLocale)}
          </div>
        </div>
      </div>
    </div>
  );
};
