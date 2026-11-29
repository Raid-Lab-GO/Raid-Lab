// Bar comparing the solo time to win with the raid timer, for the best, average and worst boss moveset.
import React from 'react';
import type { BossScenario, CalculationResult } from '@raid-lab/engine/types';
import { localizeMoveName, TRANSLATIONS, type Locale } from '@raid-lab/i18n';
import { FieldLabel } from '@raid-lab/ui';

interface RaidClockBarProps {
  result: CalculationResult;
  locale: Locale;
}

type MarkerTone = 'best' | 'average' | 'worst';

const MARKER_COLOR: Record<MarkerTone, string> = {
  best: 'bg-emerald-500',
  average: 'bg-slate-500 dark:bg-slate-300',
  worst: 'bg-rose-500',
};

/**
 * Solo time against the raid timer. The fill is the time with the boss moves
 * picked in the Simulator; the ticks mark the best case, the average and the
 * worst case over every moveset the boss can have.
 */
export const RaidClockBar: React.FC<RaidClockBarProps> = ({ result, locale }) => {
  const t = TRANSLATIONS[locale];
  const scenarios = result.bossScenarios;
  const current = result.totalTimeWithRelobby;
  const scaleMax = Math.max(result.raidTime, current, scenarios?.worst.totalTime ?? 0) * 1.04;
  const pct = (seconds: number) => `${Math.min(100, (seconds / scaleMax) * 100)}%`;
  const fillColor = result.canSolo
    ? 'bg-emerald-500'
    : current <= result.raidTime * 1.5
      ? 'bg-amber-500'
      : 'bg-rose-500';
  const showMarkers = scenarios !== null && scenarios.movesetCount > 1;

  const markers: { tone: MarkerTone; label: string; time: number; scenario?: BossScenario }[] = showMarkers
    ? [
        { tone: 'best', label: t.bestCase, time: scenarios.best.totalTime, scenario: scenarios.best },
        { tone: 'average', label: t.averageCase, time: scenarios.averageTime },
        { tone: 'worst', label: t.worstCase, time: scenarios.worst.totalTime, scenario: scenarios.worst },
      ]
    : [];

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3 text-xs">
        <FieldLabel label={t.raidClockLabel} info={t.info.raidClock} />
        <span className="font-mono font-semibold tabular-nums text-slate-700 dark:text-slate-200">
          {current.toFixed(1)}s / {result.raidTime}s
        </span>
      </div>

      <div className="relative pt-1.5 pb-1.5">
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-900/[0.08] dark:bg-white/[0.1]">
          <div
            className={`h-full rounded-full transition-all duration-300 ${fillColor}`}
            style={{ width: pct(current) }}
          />
        </div>
        {/* Raid timer */}
        <div
          className="absolute top-0 bottom-0 w-0.5 -translate-x-1/2 rounded-full bg-slate-900/70 dark:bg-white/80"
          style={{ left: pct(result.raidTime) }}
          title={`${t.raidLimit} ${result.raidTime}s`}
        />
        {markers.map((m) => (
          <div
            key={m.tone}
            className={`absolute top-0 h-[22px] w-1 -translate-x-1/2 rounded-full ring-2 ring-white dark:ring-slate-900 ${MARKER_COLOR[m.tone]}`}
            style={{ left: pct(m.time) }}
            title={`${m.label}: ${m.time.toFixed(0)}s`}
          />
        ))}
      </div>

      {showMarkers && (
        <div className="mt-2 grid grid-cols-3 gap-2 text-[11px]">
          {markers.map((m) => (
            <div key={m.tone} className="min-w-0">
              <div className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                <span className={`h-2 w-2 shrink-0 rounded-full ${MARKER_COLOR[m.tone]}`} />
                <span>{m.label}</span>
                <span className="font-mono tabular-nums">{m.time.toFixed(0)}s</span>
              </div>
              {m.scenario && (
                <div className="truncate text-slate-500 dark:text-slate-400">
                  {localizeMoveName(m.scenario.fast.id, m.scenario.fast.name, locale)} ·{' '}
                  {localizeMoveName(m.scenario.charged.id, m.scenario.charged.name, locale)}
                </div>
              )}
              {!m.scenario && scenarios && (
                <div className="truncate text-slate-500 dark:text-slate-400">
                  {t.bossMovesetsCount(scenarios.movesetCount)}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
