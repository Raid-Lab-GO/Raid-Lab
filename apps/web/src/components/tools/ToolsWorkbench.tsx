import React, { useState } from 'react';
import type { Locale } from '@raid-lab/i18n';
import { IvVisionPanel } from './IvVisionPanel';
import { PowerUpPanel } from './PowerUpPanel';
import { PvpRankPanel } from './PvpRankPanel';
import { SearchStringPanel } from './SearchStringPanel';

type ToolTab = 'pvp' | 'search' | 'powerup' | 'vision';

export const ToolsWorkbench: React.FC<{ locale: Locale }> = ({ locale }) => {
  const isPt = locale === 'pt';
  const [tab, setTab] = useState<ToolTab>('pvp');
  const [scannedIvs, setScannedIvs] = useState<[number, number, number] | undefined>(undefined);

  const tabs: ReadonlyArray<{ id: ToolTab; label: string }> = [
    { id: 'pvp', label: isPt ? 'Rank PvP' : 'PvP Rank' },
    { id: 'search', label: isPt ? 'Strings de Busca' : 'Search Strings' },
    { id: 'powerup', label: isPt ? 'Custo de Nível' : 'Power-Up Cost' },
    { id: 'vision', label: 'IV Vision (Beta)' },
  ];

  return (
    <section className="glass-panel p-6 sm:p-7 space-y-6">
      <div className="flex flex-wrap items-center gap-1 rounded-[16px] bg-slate-900/[0.06] dark:bg-white/[0.07] p-1 w-fit">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-[12px] px-3.5 py-2 text-xs font-semibold transition-all ${
              tab === item.id
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'pvp' && (
        <PvpRankPanel key={scannedIvs?.join('-') ?? 'default'} locale={locale} initialIvs={scannedIvs} />
      )}
      {tab === 'search' && <SearchStringPanel locale={locale} />}
      {tab === 'powerup' && <PowerUpPanel locale={locale} />}
      {tab === 'vision' && (
        <IvVisionPanel
          locale={locale}
          onApplyIvs={(ivs) => {
            setScannedIvs(ivs);
            setTab('pvp');
          }}
        />
      )}
    </section>
  );
};
