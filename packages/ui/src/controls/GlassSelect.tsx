// Accessible custom dropdown styled to match the app (replaces the native select).
import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface GlassSelectOption<T extends string | number> {
  value: T;
  label: string;
  /** Second line under the label (numbers, boosted types…). */
  detail?: React.ReactNode;
  icon?: React.ReactNode;
}

interface GlassSelectProps<T extends string | number> {
  value: T;
  options: GlassSelectOption<T>[];
  onChange: (value: T) => void;
  ariaLabel: string;
}

/**
 * Dropdown with the same look as the move and raid-tier pickers: a glass card
 * showing the current choice (icon, name, detail line) that opens a list.
 */
export function GlassSelect<T extends string | number>({ value, options, onChange, ariaLabel }: GlassSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const current = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="glass-control flex min-h-[58px] w-full items-center gap-3 px-3.5 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
      >
        {current.icon && <span className="shrink-0">{current.icon}</span>}
        <span className="min-w-0 flex-1">
          <span className="sr-only">{ariaLabel}: </span>
          <span className="block truncate text-sm font-semibold text-slate-900 dark:text-white">{current.label}</span>
          {current.detail && (
            <span className="mt-0.5 block truncate font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
              {current.detail}
            </span>
          )}
        </span>
        <ChevronDown
          size={16}
          className={`shrink-0 text-slate-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={ariaLabel}
          className="glass-bar glass-menu apple-scroll absolute left-0 right-0 top-full z-50 mt-2 max-h-[340px] overflow-y-auto rounded-[20px] p-2"
        >
          <div className="divide-y divide-slate-900/[0.05] dark:divide-white/[0.06]">
            {options.map((opt) => {
              const selected = opt.value === value;
              return (
                <button
                  key={String(opt.value)}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-[14px] px-3 py-2.5 text-left transition-colors ${
                    selected
                      ? 'bg-sky-500/12 dark:bg-sky-400/15'
                      : 'hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.06]'
                  }`}
                >
                  {opt.icon && <span className="shrink-0">{opt.icon}</span>}
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold text-slate-900 dark:text-white">{opt.label}</span>
                    {opt.detail && (
                      <span className="block font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                        {opt.detail}
                      </span>
                    )}
                  </span>
                  {selected && <Check size={15} className="shrink-0 text-sky-600 dark:text-sky-400" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
