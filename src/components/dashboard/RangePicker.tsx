'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useTransition } from 'react';
import { RANGE_DAYS, type RangeDays } from '@/lib/range';

/**
 * Date range as a URL parameter, so a range is linkable and survives a reload —
 * and so the server can do the fetching. A segmented control rather than a
 * dropdown: three options are faster to hit than they are to open.
 */
export default function RangePicker({ active }: { active: RangeDays }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  const select = (days: RangeDays) => {
    const params = new URLSearchParams(searchParams);
    params.set('range', String(days));
    startTransition(() => router.push(`${pathname}?${params}`));
  };

  return (
    <div
      role="group"
      aria-label="Date range"
      className={`inline-flex rounded-lg border border-line bg-surface p-0.5 ${
        pending ? 'opacity-60' : ''
      }`}
    >
      {RANGE_DAYS.map((days) => {
        const selected = days === active;
        return (
          <button
            key={days}
            type="button"
            onClick={() => select(days)}
            aria-pressed={selected}
            className={`rounded-[6px] px-3 py-1.5 text-[13px] font-medium transition-colors ${
              selected
                ? 'bg-navy-800 text-white'
                : 'text-ink-600 hover:bg-canvas hover:text-ink-900'
            }`}
          >
            {days}d
          </button>
        );
      })}
    </div>
  );
}
