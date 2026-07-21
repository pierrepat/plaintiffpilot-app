'use client';

import { formatPhone } from '@/lib/format';
import { tagLabel } from '@/lib/status';
import type { Lead } from '@/lib/types';
import StatusBadge from './StatusBadge';
import StatusTimeline from './StatusTimeline';

export default function ThreadHeader({
  lead,
  speedSeconds,
  onBack,
}: {
  lead: Lead;
  speedSeconds: number | null;
  /** Mobile only: returns to the list. */
  onBack: () => void;
}) {
  return (
    <header className="shrink-0 border-b border-line bg-surface px-4 py-4 sm:px-6">
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to conversations"
          className="-ml-1 shrink-0 rounded-lg p-1.5 text-ink-600 transition-colors hover:bg-canvas lg:hidden"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
            <path d="M11 3.5 5.5 9l5.5 5.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-[17px] font-semibold text-ink-900">
              {lead.first_name ?? 'Unknown caller'}
            </h2>
            <StatusBadge status={lead.status} size="md" />
          </div>

          <p className="tnum mt-0.5 text-[13px] text-ink-600">
            {formatPhone(lead.phone)}
            {lead.state && <span className="text-ink-400"> · {lead.state}</span>}
            {lead.source && <span className="text-ink-400"> · {lead.source.replace(/_/g, ' ')}</span>}
          </p>

          {lead.tags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {lead.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-alert-bg px-2 py-0.5 text-[11px] font-medium text-alert"
                >
                  {tagLabel(tag)}
                </span>
              ))}
            </div>
          )}

          {lead.accident_description && (
            <p className="mt-2.5 max-w-prose text-[13px] leading-relaxed text-ink-600">
              {lead.accident_description}
              {lead.accident_date && (
                <span className="text-ink-400"> · {lead.accident_date}</span>
              )}
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 border-t border-line pt-3.5">
        <StatusTimeline lead={lead} speedSeconds={speedSeconds} />
      </div>
    </header>
  );
}
