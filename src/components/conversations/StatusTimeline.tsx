import { formatDateTime, formatSpeed } from '@/lib/format';
import { statusMeta } from '@/lib/status';
import type { Lead } from '@/lib/types';

/**
 * Received → first touch → outcome.
 *
 * Built from columns the engine already maintains (created_at, first_touch_at,
 * status) rather than from the events table, so it can't drift out of sync with
 * the badge shown everywhere else. The outcome step stays pending while a
 * conversation is still live.
 */
export default function StatusTimeline({
  lead,
  speedSeconds,
}: {
  lead: Lead;
  speedSeconds: number | null;
}) {
  const terminal = [
    'qualified',
    'call_requested',
    'escalated',
    'disqualified',
    'opted_out',
    'chase_exhausted',
  ].includes(lead.status);

  const { label: outcomeLabel, tone } = statusMeta(lead.status);

  const steps = [
    {
      label: 'Received',
      detail: formatDateTime(lead.created_at),
      done: true,
    },
    {
      label: 'First touch',
      detail: lead.first_touch_at
        ? `${formatDateTime(lead.first_touch_at)} · ${formatSpeed(speedSeconds)}`
        : 'Not yet sent',
      done: Boolean(lead.first_touch_at),
    },
    {
      label: terminal ? outcomeLabel : 'Outcome',
      detail: terminal
        ? `${lead.touch_count} touch${lead.touch_count === 1 ? '' : 'es'} sent`
        : 'Conversation still open',
      done: terminal,
      tone,
    },
  ];

  return (
    <ol className="flex flex-wrap items-start gap-x-2 gap-y-3">
      {steps.map((step, index) => (
        <li key={step.label} className="flex items-start gap-2">
          {index > 0 && (
            <span aria-hidden className="mt-[7px] h-px w-5 shrink-0 bg-line sm:w-8" />
          )}
          <div className="flex items-start gap-1.5">
            <span
              aria-hidden
              className={`mt-[5px] h-2 w-2 shrink-0 rounded-full ${
                step.done
                  ? step.tone === 'alert'
                    ? 'bg-alert'
                    : step.tone === 'mute'
                      ? 'bg-mute'
                      : 'bg-ok'
                  : 'bg-line ring-1 ring-inset ring-ink-400/30'
              }`}
            />
            <div className="min-w-0">
              <p
                className={`text-[12px] font-semibold ${
                  step.done ? 'text-ink-900' : 'text-ink-400'
                }`}
              >
                {step.label}
              </p>
              <p className="tnum text-[11px] text-ink-400">{step.detail}</p>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
