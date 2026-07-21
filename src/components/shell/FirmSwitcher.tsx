'use client';

import { useState, useRef, useEffect, useTransition } from 'react';
import { setActiveFirm } from '@/app/actions';
import type { Firm } from '@/lib/types';

/**
 * Agency-only control for choosing which client firm is in view. Firm users
 * never see this — they have exactly one firm, so a switcher would be noise.
 */
export default function FirmSwitcher({
  firms,
  activeFirm,
}: {
  firms: Firm[];
  activeFirm: Firm | null;
}) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const choose = (firmId: string) => {
    setOpen(false);
    startTransition(() => setActiveFirm(firmId));
  };

  if (firms.length === 0) {
    return (
      <span className="rounded-lg border border-line bg-canvas px-3 py-1.5 text-sm text-ink-400">
        No firms yet
      </span>
    );
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex max-w-[240px] items-center gap-2 rounded-lg border border-line bg-surface px-3 py-1.5 text-sm font-medium text-ink-900 transition-colors hover:border-ink-400/40 disabled:opacity-60"
        disabled={pending}
      >
        <span className="truncate">{activeFirm?.name ?? 'Select a firm'}</span>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden className="shrink-0 text-ink-400">
          <path d="m3 4.5 3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute right-0 z-50 mt-1.5 max-h-72 w-64 overflow-auto rounded-xl border border-line bg-surface p-1 shadow-lg"
        >
          {firms.map((firm) => {
            const selected = firm.id === activeFirm?.id;
            return (
              <button
                key={firm.id}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => choose(firm.id)}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                  selected ? 'bg-canvas font-semibold text-ink-900' : 'text-ink-600 hover:bg-canvas'
                }`}
              >
                <span className="truncate">{firm.name}</span>
                {selected && (
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden className="shrink-0 text-gold-600">
                    <path d="m3 7.5 2.5 2.5L11 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
