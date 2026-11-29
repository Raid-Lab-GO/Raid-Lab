import React, { useMemo, useState } from 'react';
import { POKEMON_LIST, POKEMON_MAP, rankPvpSpread, type PvpLeague } from '@raid-lab/engine';
import { localizePokemonName, type Locale } from '@raid-lab/i18n';
import { PokemonIcon, SegmentedControl } from '@raid-lab/ui';

interface PvpRankPanelProps {
  locale: Locale;
  initialIvs?: [number, number, number];
}

export const PvpRankPanel: React.FC<PvpRankPanelProps> = ({ locale, initialIvs }) => {
  const isPt = locale === 'pt';
  const [pokemonId, setPokemonId] = useState('azumarill');
  const [search, setSearch] = useState('');
  const [atkIV, setAtkIV] = useState(initialIvs?.[0] ?? 0);
  const [defIV, setDefIV] = useState(initialIvs?.[1] ?? 15);
  const [staIV, setStaIV] = useState(initialIvs?.[2] ?? 15);
  const [league, setLeague] = useState<PvpLeague>('great');
  const [ivFloor, setIvFloor] = useState(0);

  const pokemon = POKEMON_MAP[pokemonId] ?? POKEMON_LIST[0];
  const result = useMemo(
    () => rankPvpSpread(pokemon, atkIV, defIV, staIV, league, 50, ivFloor),
    [pokemon, atkIV, defIV, staIV, league, ivFloor]
  );

  const matches = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [];
    return POKEMON_LIST.filter(
      (p) => p.name.toLowerCase().includes(q) || localizePokemonName(p.name, 'pt').toLowerCase().includes(q)
    ).slice(0, 8);
  }, [search]);

  const numberLocale = isPt ? 'pt-BR' : 'en-US';

  return (
    <div className="space-y-6">
      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-3">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
            Pokémon
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={localizePokemonName(pokemon.name, locale)}
              className="glass-control mt-1.5 w-full px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </label>
          {matches.length > 0 && (
            <div className="glass-bar glass-menu rounded-[16px] p-1.5 divide-y divide-slate-900/[0.05] dark:divide-white/[0.06]">
              {matches.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setPokemonId(p.id);
                    setSearch('');
                  }}
                  className="flex w-full items-center gap-2 rounded-[10px] px-2.5 py-1.5 text-left text-xs font-semibold hover:bg-sky-500/10"
                >
                  <PokemonIcon pokemonId={p.id} name={p.name} primaryType={p.types[0]} size={24} showBadges={false} />
                  <span>{localizePokemonName(p.name, locale)}</span>
                </button>
              ))}
            </div>
          )}

          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { label: 'ATK', val: atkIV, set: setAtkIV },
                { label: 'DEF', val: defIV, set: setDefIV },
                { label: isPt ? 'PS' : 'HP', val: staIV, set: setStaIV },
              ] as const
            ).map((field) => (
              <label key={field.label} className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                {field.label}
                <input
                  type="number"
                  min={0}
                  max={15}
                  value={field.val}
                  onChange={(e) => field.set(Math.max(0, Math.min(15, Number(e.target.value) || 0)))}
                  className="glass-control mt-1 w-full px-3 py-2 font-mono text-sm font-bold text-slate-900 dark:text-white"
                />
              </label>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{isPt ? 'Liga' : 'League'}</span>
            <SegmentedControl
              ariaLabel={isPt ? 'Liga' : 'League'}
              value={league}
              onChange={setLeague}
              options={[
                { value: 'great', label: isPt ? 'Grande (1500)' : 'Great (1500)' },
                { value: 'ultra', label: isPt ? 'Ultra (2500)' : 'Ultra (2500)' },
                { value: 'master', label: isPt ? 'Mestra' : 'Master' },
              ]}
            />
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {isPt ? 'Piso de IV' : 'IV Floor'}
            </span>
            <SegmentedControl
              ariaLabel={isPt ? 'Piso de IV' : 'IV Floor'}
              value={String(ivFloor)}
              onChange={(v) => setIvFloor(Number(v))}
              options={[
                { value: '0', label: isPt ? 'Selvagem (0)' : 'Wild (0)' },
                { value: '5', label: isPt ? 'Troca (5)' : 'Trade (5)' },
                { value: '10', label: isPt ? 'Reide (10)' : 'Raid (10)' },
                { value: '12', label: isPt ? 'Sortudo (12)' : 'Lucky (12)' },
              ]}
            />
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-[18px] border border-sky-500/30 bg-sky-500/[0.08] p-4">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Rank PvP</div>
          <div className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-sky-600 dark:text-sky-400">
            #{result.rank}
            <span className="text-xs font-semibold text-slate-500"> / {result.totalSpreads}</span>
          </div>
          <div className="mt-1 font-mono text-xs text-slate-600 dark:text-slate-300">
            {result.percentOfMax.toFixed(2)}% Stat Product
          </div>
        </div>

        <div className="rounded-[18px] border border-slate-900/[0.08] dark:border-white/[0.09] bg-white/50 dark:bg-white/[0.03] p-4">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {isPt ? 'Seu Pokémon na Liga' : 'Your Spread'}
          </div>
          <div className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
            {isPt ? 'PC' : 'CP'} {result.spread.cp.toLocaleString(numberLocale)}
          </div>
          <div className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
            {isPt ? 'Nv.' : 'Lv.'} {result.spread.level} · {atkIV}/{defIV}/{staIV}
          </div>
        </div>

        <div className="rounded-[18px] border border-emerald-500/25 bg-emerald-500/[0.06] p-4">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Rank #1</div>
          <div className="mt-1 font-mono text-xl font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
            {result.bestSpread.atkIV}/{result.bestSpread.defIV}/{result.bestSpread.staIV}
          </div>
          <div className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
            {isPt ? 'Nv.' : 'Lv.'} {result.bestSpread.level} · {isPt ? 'PC' : 'CP'}{' '}
            {result.bestSpread.cp.toLocaleString(numberLocale)}
          </div>
        </div>
      </div>
    </div>
  );
};
