import React from 'react';
import type { PokemonType } from '../../types/pokemon';
import { normalizeType } from '../../utils/calculator';
import { TYPE_NAMES, type Locale } from '../../i18n/translations';

export const TYPE_META: Record<
  PokemonType,
  { color: string; bgTint: string; labelPt: string }
> = {
  Normal: { color: '#919AA2', bgTint: 'rgba(145, 154, 162, 0.14)', labelPt: 'Normal' },
  Fire: { color: '#F97316', bgTint: 'rgba(249, 115, 22, 0.14)', labelPt: 'Fogo' },
  Water: { color: '#3B82F6', bgTint: 'rgba(59, 130, 246, 0.14)', labelPt: 'Água' },
  Grass: { color: '#22C55E', bgTint: 'rgba(34, 197, 94, 0.14)', labelPt: 'Planta' },
  Electric: { color: '#EAB308', bgTint: 'rgba(234, 179, 8, 0.16)', labelPt: 'Elétrico' },
  Ice: { color: '#06B6D4', bgTint: 'rgba(6, 182, 212, 0.14)', labelPt: 'Gelo' },
  Fighting: { color: '#DC2626', bgTint: 'rgba(220, 38, 38, 0.14)', labelPt: 'Lutador' },
  Poison: { color: '#A855F7', bgTint: 'rgba(168, 85, 247, 0.14)', labelPt: 'Venenoso' },
  Ground: { color: '#D97706', bgTint: 'rgba(217, 119, 6, 0.14)', labelPt: 'Terrestre' },
  Flying: { color: '#6366F1', bgTint: 'rgba(99, 102, 241, 0.14)', labelPt: 'Voador' },
  Psychic: { color: '#EC4899', bgTint: 'rgba(236, 72, 153, 0.14)', labelPt: 'Psíquico' },
  Bug: { color: '#84CC16', bgTint: 'rgba(132, 204, 22, 0.15)', labelPt: 'Inseto' },
  Rock: { color: '#B4935B', bgTint: 'rgba(180, 147, 91, 0.16)', labelPt: 'Pedra' },
  Ghost: { color: '#6D28D9', bgTint: 'rgba(109, 40, 217, 0.14)', labelPt: 'Fantasma' },
  Dragon: { color: '#2563EB', bgTint: 'rgba(37, 99, 235, 0.14)', labelPt: 'Dragão' },
  Dark: { color: '#475569', bgTint: 'rgba(71, 85, 105, 0.16)', labelPt: 'Sombrio' },
  Steel: { color: '#64748B', bgTint: 'rgba(100, 116, 139, 0.16)', labelPt: 'Aço' },
  Fairy: { color: '#F472B6', bgTint: 'rgba(244, 114, 182, 0.14)', labelPt: 'Fada' },
};

function TypeGlyph({ type }: { type: PokemonType }) {
  switch (type) {
    case 'Normal':
      return (
        <>
          <circle cx="12" cy="12" r="5.2" fill="none" stroke="currentColor" strokeWidth="2.1" />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" />
        </>
      );
    case 'Fire':
      return (
        <path
          d="M12.4 5.2c.6 2.3-1.4 3.6-1.4 5.2 0 .9.7 1.5 1.5 1.5 1.2 0 2-1.2 2-2.6 1.8 1.3 2.7 3.1 2.7 4.9 0 2.9-2.3 5-5.2 5s-5.2-2.1-5.2-5c0-2.6 1.7-5 3.6-6.9.7-.7 1.5-1.4 2-2.1z"
          fill="currentColor"
        />
      );
    case 'Water':
      return (
        <path
          d="M12 5.2c-2.6 3.5-4.7 6.3-4.7 8.8a4.7 4.7 0 0 0 9.4 0c0-2.5-2.1-5.3-4.7-8.8zm-1.4 9.7a2.1 2.1 0 0 1-1.3-1.9c0-.4.3-.7.7-.7s.7.3.7.7c0 .5.3.9.8 1 .4.1.6.5.5.8-.1.3-.5.5-.8.4l-.6-.3z"
          fill="currentColor"
        />
      );
    case 'Grass':
      return (
        <path
          d="M17.8 6.2c-5.4 0-10.2 3-10.7 8.4-.1 1 .2 2 .7 2.8l3.7-3.7-1.1 4.7c.7.2 1.4.4 2.1.4 4.8 0 7.6-4.5 7.6-9.8 0-1.1-.1-2-.3-2.8h-2zm-3.2 4.3-4.2 4.2"
          fill="currentColor"
        />
      );
    case 'Electric':
      return (
        <path
          d="M13.3 5L7.6 13h4.1l-1 6 5.7-8h-4.1l1-6z"
          fill="currentColor"
        />
      );
    case 'Ice':
      return (
        <path
          d="M12 5l2.8 4.8L12 12 9.2 9.8 12 5zm5.8 3.5-2.8 4.8-2.5-1.1 1.4-2.8 3.9-.9zm-11.6 0 3.9.9 1.4 2.8-2.5 1.1-2.8-4.8zM12 19l-2.8-4.8L12 12l2.8 2.2L12 19zm5.8-3.5-3.9-.9-1.4-2.8 2.5-1.1 2.8 4.8zm-11.6 0 2.8-4.8 2.5 1.1-1.4 2.8-3.9.9z"
          fill="currentColor"
        />
      );
    case 'Fighting':
      return (
        <path
          d="M8.5 7.2a1.3 1.3 0 0 1 2.6 0v2.6h.6V6.6a1.3 1.3 0 0 1 2.6 0v3.2h.6V7.6a1.3 1.3 0 0 1 2.6 0v5.1c0 3-2.3 5.1-5.4 5.1-2.9 0-5.1-1.9-5.4-4.7l-.3-2.8a1.3 1.3 0 0 1 2.1-1.1v-2z"
          fill="currentColor"
        />
      );
    case 'Poison':
      return (
        <path
          d="M12 5.6c-3.3 0-5.9 2.3-5.9 5.2 0 1.8 1 3.4 2.6 4.3v1.9c0 .7.6 1.3 1.3 1.3h4c.7 0 1.3-.6 1.3-1.3v-1.9c1.6-.9 2.6-2.5 2.6-4.3 0-2.9-2.6-5.2-5.9-5.2zm-2.1 6.3a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6zm4.2 0a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6z"
          fill="currentColor"
        />
      );
    case 'Ground':
      return (
        <path
          d="M5.2 16.8L8.4 10h2.2l-2.3 6.8H5.2zm4.6 0L13.3 7.2h3.1l2.4 9.6H9.8z"
          fill="currentColor"
        />
      );
    case 'Flying':
      return (
        <path
          d="M18.4 7.1c-4.8.2-8.7 2.2-11.8 5.6l2.5.4c-1.1 1-1.9 2-2.5 3.1 3.4-.3 6.7-1.6 9.5-4.2l-1.9-.3c1.8-1.3 3.2-2.8 4.2-4.6z"
          fill="currentColor"
        />
      );
    case 'Psychic':
      return (
        <path
          d="M12 6.8c-3.7 0-6.5 2.6-7.2 5.2.7 2.6 3.5 5.2 7.2 5.2s6.5-2.6 7.2-5.2c-.7-2.6-3.5-5.2-7.2-5.2zm0 8.2a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm0-4.4a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8z"
          fill="currentColor"
        />
      );
    case 'Bug':
      return (
        <path
          d="M9.4 6.2l1.2 1.8h2.8l1.2-1.8 1.2.8-1 1.6c1.5.9 2.5 2.6 2.5 4.7 0 2.9-2.3 5.1-5.3 5.1s-5.3-2.2-5.3-5.1c0-2.1 1-3.8 2.5-4.7l-1-1.6 1.2-.8zm2 4.3v5.9h1.2v-5.9h-1.2z"
          fill="currentColor"
        />
      );
    case 'Rock':
      return (
        <path
          d="M6.4 13.6L9.4 7h5.2l3 4.8-2.4 5.2H8.4l-2-3.4zm4.2-4.8-2.1 4.2h4.6l1.7-4.2h-4.2z"
          fill="currentColor"
        />
      );
    case 'Ghost':
      return (
        <path
          d="M12 5.5c-3.5 0-6.2 2.8-6.2 6.3 0 2.3 1.2 4.3 3 5.4l1.1-1.6 1.1 1.7 1-1.6 1 1.6 1.1-1.7 1.1 1.6c1.8-1.1 3-3.1 3-5.4 0-3.5-2.7-6.3-6.2-6.3zm-2.2 6.2c-.7 0-1.3-.6-1.3-1.4h2.6c0 .8-.6 1.4-1.3 1.4zm4.4 0c-.7 0-1.3-.6-1.3-1.4h2.6c0 .8-.6 1.4-1.3 1.4z"
          fill="currentColor"
        />
      );
    case 'Dragon':
      return (
        <path
          d="M15.8 6.2c-2.5-.6-5.2.3-6.8 2.4-1.5 2-1.8 4.8-.6 7.1l2.7-1.6c-.4-1.2-.2-2.6.7-3.5.9-1 2.4-1.3 3.6-.8l-1.9 2.2 3.8 1.5c.9-2.8.4-5.7-1.5-7.3zM8.9 16.7c1.9 1.6 4.7 1.8 6.9.4l-1.8-2.1c-1.2.6-2.7.4-3.7-.4l-1.4 2.1z"
          fill="currentColor"
        />
      );
    case 'Dark':
      return (
        <path
          d="M14.7 6.2a5.8 5.8 0 1 0 0 11.6 5.7 5.7 0 0 0 2.5-.6 4.8 4.8 0 0 1-2.1.5c-2.7 0-4.9-2.2-4.9-4.9s2.2-4.9 4.9-4.9c.7 0 1.4.2 2.1.5a5.7 5.7 0 0 0-2.5-.6z"
          fill="currentColor"
        />
      );
    case 'Steel':
      return (
        <path
          d="M12 5.4l5.7 3.3v6.6L12 18.6l-5.7-3.3V8.7L12 5.4zm0 3.5a3.1 3.1 0 1 0 0 6.2 3.1 3.1 0 0 0 0-6.2z"
          fill="currentColor"
        />
      );
    case 'Fairy':
      return (
        <path
          d="M12 5l1.7 4.7L18.4 12l-4.7 2.3L12 19l-1.7-4.7L5.6 12l4.7-2.3L12 5z"
          fill="currentColor"
        />
      );
  }
}

interface TypeIconProps {
  type: string;
  size?: number;
  locale?: Locale;
  className?: string;
}

export const TypeIcon: React.FC<TypeIconProps> = ({
  type,
  size = 20,
  locale = 'pt',
  className = '',
}) => {
  const normalized = normalizeType(type);
  const meta = TYPE_META[normalized];
  const localizedName = TYPE_NAMES[locale][normalized];

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full text-white shadow-xs ${className}`}
      style={{
        width: size,
        height: size,
        backgroundColor: meta.color,
      }}
      title={localizedName}
      aria-label={localizedName}
    >
      <svg
        viewBox="0 0 24 24"
        width={Math.round(size * 0.72)}
        height={Math.round(size * 0.72)}
        className="block"
        aria-hidden="true"
      >
        <TypeGlyph type={normalized} />
      </svg>
    </span>
  );
};

interface TypeInlineListProps {
  types: string[];
  iconSize?: number;
  showText?: boolean;
  locale?: Locale;
  className?: string;
}

/**
 * Unboxed typographic Type display (zero-pill metadata discipline)
 * Shows crisp Pokémon GO circular type emblem + clean text label separated by a subtle dot.
 */
export const TypeInlineList: React.FC<TypeInlineListProps> = ({
  types,
  iconSize = 18,
  showText = true,
  locale = 'pt',
  className = '',
}) => {
  const validTypes = types.filter(Boolean);
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      {validTypes.map((t, index) => {
        const normalized = normalizeType(t);
        const localizedName = TYPE_NAMES[locale][normalized];
        return (
          <React.Fragment key={`${normalized}-${index}`}>
            {index > 0 && (
              <span className="text-slate-400 dark:text-slate-600 select-none" aria-hidden="true">
                ·
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap">
              <TypeIcon type={normalized} size={iconSize} locale={locale} />
              {showText && <span>{localizedName}</span>}
            </span>
          </React.Fragment>
        );
      })}
    </span>
  );
};
