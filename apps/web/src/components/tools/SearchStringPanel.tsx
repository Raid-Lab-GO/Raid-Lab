import React, { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { ALL_TYPES, buildSearchString, type PokemonType, type SearchFlag } from '@raid-lab/engine';
import { TYPE_NAMES, type Locale } from '@raid-lab/i18n';

const FLAGS: ReadonlyArray<{ id: SearchFlag; pt: string; en: string }> = [
  { id: 'hundo', pt: '100% (4*)', en: '100% (4*)' },
  { id: 'threeStar', pt: '3 Estrelas (3*)', en: '3 Stars (3*)' },
  { id: 'shiny', pt: 'Brilhante', en: 'Shiny' },
  { id: 'shadow', pt: 'Sombroso', en: 'Shadow' },
  { id: 'purified', pt: 'Purificado', en: 'Purified' },
  { id: 'lucky', pt: 'Sortudo', en: 'Lucky' },
  { id: 'legendary', pt: 'Lendário', en: 'Legendary' },
  { id: 'mythical', pt: 'Mítico', en: 'Mythical' },
  { id: 'evolve', pt: 'Pode Evoluir', en: 'Can Evolve' },
  { id: 'megaEvolved', pt: 'Já Mega', en: 'Mega Evolved' },
  { id: 'dynamax', pt: 'Dinamax', en: 'Dynamax' },
  { id: 'gigantamax', pt: 'Gigamax', en: 'Gigantamax' },
];

export const SearchStringPanel: React.FC<{ locale: Locale }> = ({ locale }) => {
  const isPt = locale === 'pt';
  const [flags, setFlags] = useState<SearchFlag[]>(['threeStar', 'shadow']);
  const [types, setTypes] = useState<PokemonType[]>([]);
  const [excludeFavorites, setExcludeFavorites] = useState(false);
  const [excludeShiny, setExcludeShiny] = useState(false);
  const [copied, setCopied] = useState(false);

  const toggleFlag = (id: SearchFlag) =>
    setFlags((prev) => (prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]));
  const toggleType = (tp: PokemonType) =>
    setTypes((prev) => (prev.includes(tp) ? prev.filter((t) => t !== tp) : [...prev, tp]));

  const output = useMemo(
    () => buildSearchString({ locale, flags, types, excludeFavorites, excludeShiny }),
    [locale, flags, types, excludeFavorites, excludeShiny]
  );

  const handleCopy = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked.
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-[18px] border border-sky-500/30 bg-sky-500/[0.06] p-4 flex items-center justify-between gap-3">
        <code className="font-mono text-xs sm:text-sm font-bold text-slate-900 dark:text-white break-all">
          {output || (isPt ? 'Selecione filtros abaixo...' : 'Select filters below...')}
        </code>
        <button
          type="button"
          onClick={handleCopy}
          disabled={!output}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-[12px] bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-700 disabled:opacity-40 transition-colors"
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          <span>{copied ? (isPt ? 'Copiado' : 'Copied') : isPt ? 'Copiar' : 'Copy'}</span>
        </button>
      </div>

      <div className="space-y-2">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {isPt ? 'Filtros' : 'Filters'}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {FLAGS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => toggleFlag(f.id)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                flags.includes(f.id) ? 'bg-sky-600 text-white' : 'glass-control text-slate-700 dark:text-slate-200'
              }`}
            >
              {isPt ? f.pt : f.en}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {isPt ? 'Tipos (OU)' : 'Types (OR)'}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {ALL_TYPES.map((tp) => (
            <button
              key={tp}
              type="button"
              onClick={() => toggleType(tp)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                types.includes(tp) ? 'bg-indigo-600 text-white' : 'glass-control text-slate-700 dark:text-slate-200'
              }`}
            >
              {TYPE_NAMES[locale][tp]}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-600 dark:text-slate-300">
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={excludeFavorites} onChange={(e) => setExcludeFavorites(e.target.checked)} />
          <span>{isPt ? 'Excluir favoritos (!favorito)' : 'Exclude favorites (!favorite)'}</span>
        </label>
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={excludeShiny} onChange={(e) => setExcludeShiny(e.target.checked)} />
          <span>{isPt ? 'Excluir brilhantes (!brilhante)' : 'Exclude shiny (!shiny)'}</span>
        </label>
      </div>
    </div>
  );
};
