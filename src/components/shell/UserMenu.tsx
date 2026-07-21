'use client';

import { useState, useRef, useEffect } from 'react';
import { signOut } from '@/app/actions';

export default function UserMenu({
  email,
  fullName,
  contextLabel,
}: {
  email: string;
  fullName: string | null;
  contextLabel: string;
}) {
  const [open, setOpen] = useState(false);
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

  const initials = (fullName ?? email)
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className="flex h-8 w-8 items-center justify-center rounded-full bg-navy-800 text-[11px] font-semibold text-white transition-opacity hover:opacity-90"
      >
        {initials || '?'}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-1.5 w-64 overflow-hidden rounded-xl border border-line bg-surface shadow-lg"
        >
          <div className="border-b border-line px-4 py-3">
            {fullName && <p className="text-sm font-semibold text-ink-900">{fullName}</p>}
            <p className="truncate text-xs text-ink-600">{email}</p>
            <p className="mt-1 text-[11px] text-ink-400">{contextLabel}</p>
          </div>
          <form action={signOut}>
            <button
              type="submit"
              role="menuitem"
              className="w-full px-4 py-2.5 text-left text-sm text-ink-600 transition-colors hover:bg-canvas hover:text-ink-900"
            >
              Sign out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
