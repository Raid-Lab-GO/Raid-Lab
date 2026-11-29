// Interactive single/dual-type defensive effectiveness analyzer.
import React, { useMemo, useState } from 'react';
import type { PokemonType } from '@raid-lab/engine/types';
import { ALL_TYPES, getEffectiveness } from '@raid-lab/engine';
import { TYPE_NAMES, type Locale } from '@raid-lab/i18n';
import { TYPE_META, TypeIcon } from '@raid-lab/ui';

export const TypeChartTool: React.FC<{ locale: Locale }> = ({ locale }) => {
  const isPt = locale === 'pt';
  const [type1, setType1] = useState<PokemonType>('Dragon');
  const [type2, setType2] = useState<PokemonType | ''>('Flying');

  const groups = useMemo(() => {
    const defTypes: PokemonType[] = type2 && type2 !== type1 ? [type1, type2] : [type1];
    const all = ALL_TYPES.map((atk) => ({ type: atk, eff: getEffectiveness(atk, defTypes) }));
    return [
      { label: isPt ? 'Fraqueza Dupla (2.56×)' : 'Double Weak (2.56×)', items: all.filter((e) => e.eff >= 2.5) },
      {
        label: isPt ? 'Super Eficaz (1.6×)' : 'Super Effective (1.6×)',
        items: all.filter((e) => e.eff >= 1.5 && e.eff < 2.5),
      },
      { label: isPt ? 'Resiste (0.625×)' : 'Resists (0.625×)', items: all.filter((e) => e.eff <= 0.7 && e.eff > 0.45) },
      { label: isPt ? 'Resiste Duplo (0.39×)' : 'Double Resists (0.39×)', items: all.filter((e) => e.eff <= 0.45) },
    ];
  }, [type1, type2, isPt]);

  return (
    <div className="space-y-6">
      <section className="glass-panel p-6 sm:p-7 space-y-5">
        <div className="grid gap-5 md:grid-cols-2">
          <div className="space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {isPt ? 'Tipo Primário' : 'Primary Type'}
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {ALL_TYPES.map((tp) => (
                <button
                  key={tp}
                  type="button"
                  onClick={() => setType1(tp)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                    type1 === tp ? 'text-white shadow-xs' : 'glass-control text-slate-700 dark:text-slate-200'
                  }`}
                  style={type1 === tp ? { backgroundColor: TYPE_META[tp].color } : undefined}
                >
                  <TypeIcon type={tp} size={14} locale={locale} />
                  <span>{TYPE_NAMES[locale][tp]}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {isPt ? 'Tipo Secundário (opcional)' : 'Secondary Type (optional)'}
            </h2>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setType2('')}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  type2 === ''
                    ? 'bg-slate-800 text-white dark:bg-white dark:text-slate-900'
                    : 'glass-control text-slate-600 dark:text-slate-300'
                }`}
              >
                {isPt ? 'Nenhum' : 'None'}
              </button>
              {ALL_TYPES.filter((tp) => tp !== type1).map((tp) => (
                <button
                  key={tp}
                  type="button"
                  onClick={() => setType2(type2 === tp ? '' : tp)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                    type2 === tp ? 'text-white shadow-xs' : 'glass-control text-slate-700 dark:text-slate-200'
                  }`}
                  style={type2 === tp ? { backgroundColor: TYPE_META[tp].color } : undefined}
                >
                  <TypeIcon type={tp} size={14} locale={locale} />
                  <span>{TYPE_NAMES[locale][tp]}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        {groups
          .filter((g) => g.items.length > 0)
          .map((g) => (
            <section key={g.label} className="glass-panel p-5 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {g.label}
              </h3>
              <div className="flex flex-wrap gap-2">
                {g.items.map((item) => (
                  <span
                    key={item.type}
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-white"
                    style={{ backgroundColor: TYPE_META[item.type].color }}
                  >
                    <TypeIcon type={item.type} size={14} locale={locale} />
                    <span>{TYPE_NAMES[locale][item.type]}</span>
                  </span>
                ))}
              </div>
            </section>
          ))}
      </div>
    </div>
  );
};
