// Pill-style segmented control for small sets of options (Mega ally boost, Party Power).
export interface SegmentOption<T extends string | number> {
  value: T;
  label: string;
}

interface SegmentedControlProps<T extends string | number> {
  value: T;
  options: SegmentOption<T>[];
  onChange: (value: T) => void;
  ariaLabel: string;
  /** Tailwind classes for the selected segment; defaults to the white pill. */
  activeClassName?: (value: T) => string;
  mono?: boolean;
}

const WHITE_PILL = 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white';

/** Row of mutually exclusive options, the app's standard "switch" look. */
export function SegmentedControl<T extends string | number>({
  value,
  options,
  onChange,
  ariaLabel,
  activeClassName,
  mono = false,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className="grid min-h-[58px] gap-1 rounded-[16px] bg-slate-900/[0.06] p-1 dark:bg-white/[0.06]"
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <button
            key={String(opt.value)}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(opt.value)}
            title={opt.label}
            className={`truncate rounded-[12px] px-1.5 text-xs font-semibold transition-all ${mono ? 'font-mono tabular-nums' : ''} ${
              selected
                ? (activeClassName?.(opt.value) ?? WHITE_PILL)
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
