import { useState } from 'react';
import {
  estimateMaxPhase,
  type MaxAttackTurns,
  type MaxBoss,
  type MaxMoveKind,
  type MaxMoveLevel,
  type PokemonType,
} from '@raid-lab/engine';
import { TRANSLATIONS, TYPE_NAMES, type Locale } from '@raid-lab/i18n';
import { FieldLabel, GlassSelect } from '@raid-lab/ui';

export interface PlannerBoss extends MaxBoss {
  id: string;
  label: string;
}

export interface PlannerPokemon {
  id: string;
  label: string;
  atk: number;
  types: PokemonType[];
  kind: MaxMoveKind;
  moves: { id: string; label: string; type: PokemonType }[];
}

const moveLevels = [1, 2, 3] as const;
const turnOptions = moveLevels.map((value) => ({ value, label: String(value) }));
const levelOptions = [20, 25, 30, 35, 40, 45, 50, 51].map((value) => ({ value, label: String(value) }));

interface SlotProps {
  slot: number;
  locale: Locale;
  roster: PlannerPokemon[];
  boss: PlannerBoss;
  attacks: MaxAttackTurns;
}

function TeamSlot({ slot, locale, roster, boss, attacks }: SlotProps) {
  const t = TRANSLATIONS[locale].maxLab;
  const [pokemonId, setPokemonId] = useState(roster[slot - 1].id);
  const [level, setLevel] = useState(40);
  const [moveId, setMoveId] = useState('');
  const [moveLevel, setMoveLevel] = useState<MaxMoveLevel>(3);
  const pokemon = roster.find(({ id }) => id === pokemonId) ?? roster[0];
  const move = pokemon.moves.find(({ id }) => id === moveId) ?? pokemon.moves[0];
  const result = estimateMaxPhase(
    { pokemon, level, attackIv: 15, type: move.type, kind: pokemon.kind, moveLevel },
    boss,
    attacks
  );
  const numberLocale = TRANSLATIONS[locale].numberLocale;
  const percent = new Intl.NumberFormat(numberLocale, { style: 'percent', maximumFractionDigits: 1 });
  const pokemonLabel = `${t.slot} ${slot}`;

  return (
    <fieldset className="glass-panel relative min-w-0 space-y-4 border-rose-700/30 p-4 focus-within:z-20 dark:border-rose-300/30">
      <legend className="px-1 text-sm font-bold">{pokemonLabel}</legend>
      <GlassSelect
        value={pokemonId}
        options={roster.map(({ id, label }) => ({ value: id, label }))}
        ariaLabel={pokemonLabel}
        onChange={(id) => {
          setPokemonId(id);
          setMoveId('');
        }}
      />
      {pokemon.kind === 'dynamax' && (
        <div className="space-y-1">
          <FieldLabel label={t.fastMove} />
          <GlassSelect
            value={move.id}
            options={pokemon.moves.map(({ id, label }) => ({ value: id, label }))}
            ariaLabel={`${t.fastMove} · ${slot}`}
            onChange={setMoveId}
          />
        </div>
      )}
      <div className="grid grid-cols-2 gap-2">
        <div className="min-w-0 space-y-1">
          <FieldLabel label={t.level} />
          <GlassSelect value={level} options={levelOptions} ariaLabel={`${t.level} · ${slot}`} onChange={setLevel} />
        </div>
        <div className="min-w-0 space-y-1">
          <FieldLabel label={t.moveLevel} />
          <GlassSelect
            value={moveLevel}
            options={turnOptions}
            ariaLabel={`${t.moveLevel} · ${slot}`}
            onChange={setMoveLevel}
          />
        </div>
      </div>
      <dl className="space-y-2 border-t border-rose-700/20 pt-3 text-sm dark:border-rose-300/20">
        <div className="flex flex-wrap justify-between gap-x-2">
          <dt>
            {t.perAttack} · {TYPE_NAMES[locale][move.type]}
          </dt>
          <dd className="font-semibold tabular-nums">{result.perAttack.toLocaleString(numberLocale)}</dd>
        </div>
        <div className="flex flex-wrap justify-between gap-x-2">
          <dt>{t.phaseDamage}</dt>
          <dd className="font-bold tabular-nums text-rose-800 dark:text-rose-200" data-max-phase-damage>
            {result.phaseDamage.toLocaleString(numberLocale)}
          </dd>
        </div>
        <div className="flex flex-wrap justify-between gap-x-2">
          <dt>{t.bossHp}</dt>
          <dd className="font-semibold tabular-nums">{percent.format(result.bossHpShare)}</dd>
        </div>
      </dl>
    </fieldset>
  );
}

export function MaxPlanner({
  locale,
  bosses,
  roster,
}: {
  locale: Locale;
  bosses: PlannerBoss[];
  roster: PlannerPokemon[];
}) {
  const t = TRANSLATIONS[locale].maxLab;
  const [bossId, setBossId] = useState(bosses[0].id);
  const [attacks, setAttacks] = useState<MaxAttackTurns>(3);
  const boss = bosses.find(({ id }) => id === bossId) ?? bosses[0];
  return (
    <div className="mt-5 space-y-5">
      <section className="glass-panel relative z-30 grid gap-4 border-rose-700/30 p-4 sm:grid-cols-2 sm:p-5 dark:border-rose-300/30">
        <div className="min-w-0 space-y-1">
          <FieldLabel label={t.boss} />
          <GlassSelect
            value={bossId}
            options={bosses.map(({ id, label }) => ({ value: id, label }))}
            ariaLabel={t.boss}
            onChange={setBossId}
          />
        </div>
        <div className="min-w-0 space-y-1">
          <FieldLabel label={t.attacks} />
          <GlassSelect value={attacks} options={turnOptions} ariaLabel={t.attacks} onChange={setAttacks} />
        </div>
      </section>
      <section aria-label={t.team} className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[1, 2, 3].map((slot) => (
          <TeamSlot key={slot} slot={slot} locale={locale} roster={roster} boss={boss} attacks={attacks} />
        ))}
      </section>
      <p className="text-sm text-slate-600 dark:text-slate-300">{t.assumptions}</p>
    </div>
  );
}
