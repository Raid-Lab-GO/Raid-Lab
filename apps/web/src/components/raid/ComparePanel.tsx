// Compare tab: results pinned from the simulator, side by side.
import React, { useState } from 'react';
import { BookmarkPlus, Layers, Trash2 } from 'lucide-react';
import type { ComparisonSnapshot } from '@raid-lab/engine/types';
import { getRaidTierLabel, localizeMoveName, localizePokemonName, TRANSLATIONS, type Locale } from '@raid-lab/i18n';
import { PokemonIcon } from '@raid-lab/ui';
import { TypeIcon } from '@raid-lab/ui';

interface ComparePanelProps {
  snapshots: ComparisonSnapshot[];
  locale: Locale;
  onSaveCurrent: () => void;
  onRemove: (id: string) => void;
  onClearAll: () => void;
  onLoadSnapshot: (snapshot: ComparisonSnapshot) => void;
}

export const ComparePanel: React.FC<ComparePanelProps> = ({
  snapshots,
  locale,
  onSaveCurrent,
  onRemove,
  onClearAll,
  onLoadSnapshot,
}) => {
  const t = TRANSLATIONS[locale];
  const [confirmClear, setConfirmClear] = useState(false);
  const bestDps = snapshots.reduce((max, s) => Math.max(max, s.result.dps), 0) || 1;

  return (
    <section className="glass-panel p-6 sm:p-7">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-5 border-b border-slate-900/[0.07] dark:border-white/[0.08]">
        <div>
          <h2 className="flex items-center gap-2 text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            <Layers size={18} className="text-sky-600 dark:text-sky-400" />
            {t.compareTitle}
          </h2>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onSaveCurrent}
            className="inline-flex items-center gap-2 rounded-[16px] bg-slate-900 dark:bg-white px-4 py-2.5 text-xs font-semibold text-white dark:text-slate-900 shadow-xs hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            <BookmarkPlus size={15} />
            <span>{t.saveCurrent}</span>
          </button>
          {snapshots.length > 0 &&
            (confirmClear ? (
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmClear(false);
                    onClearAll();
                  }}
                  className="rounded-[14px] bg-rose-600 px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-rose-700 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                >
                  {t.confirmAction}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="glass-control px-3 py-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap"
                >
                  {t.cancelAction}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="glass-control px-3.5 py-2.5 text-xs font-semibold text-rose-600 dark:text-rose-400 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
              >
                {t.clearAll}
              </button>
            ))}
        </div>
      </div>

      {snapshots.length === 0 ? (
        <div className="py-14 text-center max-w-md mx-auto">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{t.compareEmptyTitle}</p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{t.compareEmptyBody}</p>
          <button
            type="button"
            onClick={onSaveCurrent}
            className="mt-5 inline-flex items-center gap-2 rounded-[16px] bg-sky-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-sky-800 transition-colors"
          >
            <BookmarkPlus size={15} />
            <span>{t.saveCurrent}</span>
          </button>
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-900/[0.07] dark:border-white/[0.08] text-xs font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-3 pr-3">{t.colAttacker}</th>
                <th className="py-3 px-3">{t.colMoveset}</th>
                <th className="py-3 px-3">{t.colBossMods}</th>
                <th className="py-3 px-3 text-right">DPS</th>
                <th className="py-3 px-3 text-right">TDO</th>
                <th className="py-3 px-3 text-right">{t.colTtwRelobby}</th>
                <th className="py-3 px-3 text-right">{t.colTrainers}</th>
                <th className="py-3 pl-3 text-right">{t.colActions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/[0.05] dark:divide-white/[0.06] text-sm">
              {snapshots.map((snap) => {
                const diffPct = ((snap.result.dps - bestDps) / bestDps) * 100;
                const isBest = Math.abs(diffPct) < 0.05;
                const attackerName = localizePokemonName(snap.result.attacker.name, locale);
                const defenderName = localizePokemonName(snap.result.defender.name, locale);
                const tierShort = getRaidTierLabel(snap.config.raidTier, locale).short;

                return (
                  <tr key={snap.id} className="hover:bg-slate-900/[0.03] dark:hover:bg-white/[0.04] transition-colors">
                    <td className="py-3.5 pr-3">
                      <div className="flex items-center gap-2.5">
                        <PokemonIcon
                          pokemonId={snap.result.attacker.id}
                          name={attackerName}
                          primaryType={snap.result.attacker.types[0]}
                          size={38}
                          isShadow={snap.config.atkShadow}
                        />
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-900 dark:text-white truncate">{attackerName}</div>
                          <div className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                            {t.lvShort} {snap.config.atkLevel} · {snap.config.atkIV}/{snap.config.defIV}/
                            {snap.config.staIV}
                            {snap.config.atkShadow ? ` · ${t.teamShadowTag}` : ''}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="flex flex-col gap-1 text-xs">
                        <span className="inline-flex items-center gap-1.5 font-medium text-slate-800 dark:text-slate-100">
                          <TypeIcon type={snap.result.fastMove.type} size={14} locale={locale} />
                          {localizeMoveName(snap.result.fastMove.id, snap.result.fastMove.name, locale)}
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-medium text-slate-800 dark:text-slate-100">
                          <TypeIcon type={snap.result.chargedMove.type} size={14} locale={locale} />
                          {localizeMoveName(snap.result.chargedMove.id, snap.result.chargedMove.name, locale)}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-xs text-slate-600 dark:text-slate-300">
                      <div className="font-semibold text-slate-800 dark:text-slate-100">
                        vs {defenderName} ({tierShort})
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                        {t.weatherShort}:{t.weatherNames[snap.config.weather]} · {t.megaShort}:{snap.result.fastMega}×/
                        {snap.result.chargedMega}× · {t.partyShort}:{Number(snap.config.partyPower.toFixed(2))}×
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-right">
                      <div className="font-mono font-bold tabular-nums text-sky-600 dark:text-sky-400">
                        {snap.result.dps.toFixed(1)}
                      </div>
                      <div
                        className={`font-mono text-[11px] tabular-nums ${
                          isBest ? 'font-semibold text-emerald-600 dark:text-emerald-400' : 'text-slate-400'
                        }`}
                      >
                        {isBest ? t.bestDps : `${diffPct.toFixed(1)}%`}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-900 dark:text-white">
                      {snap.result.tdo.toFixed(0)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {snap.result.totalTimeWithRelobby.toFixed(1)}s
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                      {snap.result.recommended}
                    </td>
                    <td className="py-3.5 pl-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onLoadSnapshot(snap)}
                          className="glass-control px-2.5 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100"
                        >
                          {t.load}
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemove(snap.id)}
                          aria-label={t.removeScenario}
                          className="rounded-[12px] p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
