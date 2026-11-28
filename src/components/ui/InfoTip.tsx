// The "i" bubble: an accessible tooltip rendered in a portal so cards don't clip it.
import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

interface InfoTipProps {
  /** What the field does, in one or two sentences. */
  text: string;
  /** Field name, used for the button's accessible label. */
  label: string;
}

const BUBBLE_MAX_WIDTH = 280;
const GUTTER = 12;

/**
 * Small "i" next to a field name. Tapping (or clicking) it opens a speech
 * bubble with the explanation; tapping anywhere else, scrolling or Escape
 * closes it. Tap-to-open instead of hover so it works the same on phones.
 */
export const InfoTip: React.FC<InfoTipProps> = ({ text, label }) => {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number; arrowLeft: number; below: boolean } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const id = useId();

  const place = useCallback(() => {
    const btn = buttonRef.current;
    const bubble = bubbleRef.current;
    if (!btn || !bubble) return;
    const r = btn.getBoundingClientRect();
    const width = Math.min(BUBBLE_MAX_WIDTH, window.innerWidth - GUTTER * 2);
    const center = r.left + r.width / 2;
    const left = Math.min(Math.max(GUTTER, center - width / 2), window.innerWidth - GUTTER - width);
    const height = bubble.offsetHeight;
    const below = r.top - height - 10 < GUTTER;
    const top = below ? r.bottom + 8 : r.top - height - 8;
    setPos({ top, left, arrowLeft: center - left, below });
  }, []);

  useLayoutEffect(() => {
    if (open) place();
  }, [open, place]);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      const target = e.target as Node;
      if (buttonRef.current?.contains(target) || bubbleRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const onScroll = () => setOpen(false);
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, { passive: true, capture: true });
    window.addEventListener('resize', onScroll);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll, { capture: true });
      window.removeEventListener('resize', onScroll);
    };
  }, [open]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        aria-label={label}
        aria-expanded={open}
        aria-describedby={open ? id : undefined}
        className={`relative inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full font-serif text-[10px] font-bold italic leading-none transition-colors before:absolute before:-inset-3 before:content-[''] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
          open
            ? 'bg-sky-600 text-white dark:bg-sky-500'
            : 'bg-slate-900/[0.08] text-slate-500 hover:bg-slate-900/[0.14] hover:text-slate-700 dark:bg-white/[0.1] dark:text-slate-400 dark:hover:bg-white/[0.18] dark:hover:text-slate-200'
        }`}
      >
        i
      </button>
      {open &&
        createPortal(
          <div
            ref={bubbleRef}
            id={id}
            role="tooltip"
            style={{
              top: pos?.top ?? -9999,
              left: pos?.left ?? -9999,
              width: Math.min(BUBBLE_MAX_WIDTH, window.innerWidth - GUTTER * 2),
            }}
            className="fixed z-[100] rounded-[14px] bg-slate-900 px-3.5 py-2.5 text-xs font-medium leading-relaxed text-white shadow-xl dark:bg-slate-100 dark:text-slate-900"
          >
            {text}
            {pos && (
              <span
                aria-hidden="true"
                style={{ left: pos.arrowLeft - 5 }}
                className={`absolute h-2.5 w-2.5 rotate-45 bg-slate-900 dark:bg-slate-100 ${
                  pos.below ? '-top-1' : '-bottom-1'
                }`}
              />
            )}
          </div>,
          document.body
        )}
    </>
  );
};
