import { movesPtJson } from '@raid-lab/data';
import type { PokemonType, RaidTier } from '@raid-lab/engine/types';
import { EN_STRINGS } from './strings.en';
import { PT_STRINGS } from './strings.pt';

const MOVES_PT = movesPtJson as Record<string, string>;

/** Returns the official pt-BR move name when available, falling back to the English name. */
export function localizeMoveName(moveId: string, fallbackName: string, locale: Locale): string {
  if (locale === 'en') return fallbackName;
  return MOVES_PT[moveId] ?? fallbackName;
}

export type Locale = 'pt' | 'en';

export const TYPE_NAMES: Record<Locale, Record<PokemonType, string>> = {
  pt: {
    Normal: 'Normal',
    Fire: 'Fogo',
    Water: 'Água',
    Grass: 'Planta',
    Electric: 'Elétrico',
    Ice: 'Gelo',
    Fighting: 'Lutador',
    Poison: 'Venenoso',
    Ground: 'Terrestre',
    Flying: 'Voador',
    Psychic: 'Psíquico',
    Bug: 'Inseto',
    Rock: 'Pedra',
    Ghost: 'Fantasma',
    Dragon: 'Dragão',
    Dark: 'Sombrio',
    Steel: 'Aço',
    Fairy: 'Fada',
  },
  en: {
    Normal: 'Normal',
    Fire: 'Fire',
    Water: 'Water',
    Grass: 'Grass',
    Electric: 'Electric',
    Ice: 'Ice',
    Fighting: 'Fighting',
    Poison: 'Poison',
    Ground: 'Ground',
    Flying: 'Flying',
    Psychic: 'Psychic',
    Bug: 'Bug',
    Rock: 'Rock',
    Ghost: 'Ghost',
    Dragon: 'Dragon',
    Dark: 'Dark',
    Steel: 'Steel',
    Fairy: 'Fairy',
  },
};

export function localizePokemonName(name: string, locale: Locale): string {
  if (locale === 'en') return name;
  return name
    .replace(/\(Shadow\)/g, '(Sombroso)')
    .replace(/\(Primal\)/g, '(Primitivo)')
    .replace(/\(Origin\)/g, '(Origem)')
    .replace(/\(Altered\)/g, '(Alterada)')
    .replace(/\(Crowned Sword\)/g, '(Espada Coroada)')
    .replace(/\(Crowned Shield\)/g, '(Escudo Coroado)')
    .replace(/\(Dusk Mane\)/g, '(Juba Crepuscular)')
    .replace(/\(Dawn Wings\)/g, '(Asas da Alvorada)')
    .replace(/\(Alolan\)/g, '(de Alola)')
    .replace(/\(Galarian\)/g, '(de Galar)')
    .replace(/\(Hisuian\)/g, '(de Hisui)')
    .replace(/\(Paldean\)/g, '(de Paldea)')
    .replace(/\(Incarnate\)/g, '(Encarnada)')
    .replace(/\(Therian\)/g, '(Teriomorfa)')
    .replace(/\(Armored\)/g, '(Blindado)')
    .replace(/\(Black\)/g, '(Negro)')
    .replace(/\(White\)/g, '(Branco)');
}

export function getRaidTierLabel(tier: RaidTier, locale: Locale): { name: string; short: string; hpLabel: string } {
  if (locale === 'pt') {
    switch (tier) {
      case '1':
        return { name: 'Reide Nível 1', short: 'N1', hpLabel: '600 PS' };
      case '3':
        return { name: 'Reide Nível 3', short: 'N3', hpLabel: '3.600 PS' };
      case '4':
        return { name: 'Mega Reide (N4)', short: 'N4', hpLabel: '9.000 PS' };
      case '5':
        return { name: 'Reide Lendária (N5)', short: 'N5', hpLabel: '15.000 PS' };
      case '6':
        return { name: 'Mega Lendária / Primitiva', short: 'N6', hpLabel: '22.500 PS' };
      case '7':
        return { name: 'Super Mega Reide (N7)', short: 'N7', hpLabel: '25.000 PS' };
      case 'custom':
        return { name: 'PS Personalizado', short: 'Livre', hpLabel: 'Personalizado' };
    }
  }
  switch (tier) {
    case '1':
      return { name: 'Tier 1 Raid', short: 'T1', hpLabel: '600 HP' };
    case '3':
      return { name: 'Tier 3 Raid', short: 'T3', hpLabel: '3,600 HP' };
    case '4':
      return { name: 'Mega Raid (T4)', short: 'T4', hpLabel: '9,000 HP' };
    case '5':
      return { name: 'Tier 5 Legendary', short: 'T5', hpLabel: '15,000 HP' };
    case '6':
      return { name: 'Mega Legendary / Primal', short: 'T6', hpLabel: '22,500 HP' };
    case '7':
      return { name: 'Super Mega Raid (T7)', short: 'T7', hpLabel: '25,000 HP' };
    case 'custom':
      return { name: 'Custom HP', short: 'Custom', hpLabel: 'Custom' };
  }
}

export function formatLocalizedEffectiveness(
  eff: number,
  locale: Locale
): { label: string; tone: 'super' | 'neutral' | 'resist' } {
  if (locale === 'pt') {
    if (eff >= 2.5) return { label: '2.56× Super eficaz', tone: 'super' };
    if (eff >= 1.5) return { label: '1.6× Super eficaz', tone: 'super' };
    if (eff <= 0.45) return { label: '0.39× Resiste (2×)', tone: 'resist' };
    if (eff <= 0.7) return { label: '0.625× Não muito eficaz', tone: 'resist' };
    return { label: '1.0× Neutro', tone: 'neutral' };
  }
  if (eff >= 2.5) return { label: '2.56× Super Effective', tone: 'super' };
  if (eff >= 1.5) return { label: '1.6× Super Effective', tone: 'super' };
  if (eff <= 0.45) return { label: '0.39× Double Resisted', tone: 'resist' };
  if (eff <= 0.7) return { label: '0.625× Not Very Effective', tone: 'resist' };
  return { label: '1.0× Neutral', tone: 'neutral' };
}

// The UI strings live in one file per language.
export const TRANSLATIONS = { pt: PT_STRINGS, en: EN_STRINGS } as const;
