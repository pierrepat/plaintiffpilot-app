import type { FunnelCounts } from '@/lib/engine';
import { statusMeta, type StatusTone } from '@/lib/status';

/*
 * Outcome bars.
 *
 * The job here is "compare magnitude across named buckets", so this is a
 * sequential single-hue chart, not a categorical one. That is a deliberate
 * reversal: the obvious move was to paint each row with its status colour from
 * the Conversations screen, but running those four through the palette
 * validator failed hard — qualified-green against escalated-red is ΔE 4.2 under
 * deuteranopia (indistinguishable), and amber against red sits below the
 * normal-vision floor. Colour cannot carry identity here.
 *
 * So identity comes from the row label, magnitude from bar length, and the
 * status dot beside each label is a redundant third channel that always ships
 * with its text — never colour alone.
 */

const ROWS: { key: keyof FunnelCounts; status: string }[] = [
  { key: 'qualified', status: 'qualified' },
  { key: 'in_progress', status: 'in_progress' },
  { key: 'escalated', status: 'escalated' },
  { key: 'chase_exhausted', status: 'chase_exhausted' },
  { key: 'disqualified', status: 'disqualified' },
  { key: 'opted_out', status: 'opted_out' },
];

const DOT_CLASSES: Record<StatusTone, string> = {
  ok: 'bg-ok',
  alert: 'bg-alert',
  warn: 'bg-warn',
  mute: 'bg-mute',
};

export default function FunnelChart({
  funnel,
  leadsReceived,
}: {
  funnel: FunnelCounts;
  leadsReceived: number;
}) {
  // Scale to the largest bucket, not the total: with one dominant outcome every
  // other bar would collapse to a sliver and the comparison would be lost.
  const max = Math.max(...ROWS.map((row) => funnel[row.key]), 1);

  return (
    <section className="rounded-xl border border-line bg-surface p-5 sm:p-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-semibold text-ink-900">Outcomes</h2>
        <p className="tnum text-xs text-ink-400">
          {leadsReceived} lead{leadsReceived === 1 ? '' : 's'} in range
        </p>
      </div>

      {leadsReceived === 0 ? (
        <p className="mt-5 text-sm text-ink-600">No leads came in during this period.</p>
      ) : (
        <ul className="mt-5 space-y-3.5">
          {ROWS.map(({ key, status }) => {
            const count = funnel[key];
            const { label, tone } = statusMeta(status);
            const share = leadsReceived > 0 ? count / leadsReceived : 0;

            return (
              <li key={key}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="flex items-center gap-1.5 text-[13px] text-ink-900">
                    <span
                      aria-hidden
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${DOT_CLASSES[tone]}`}
                    />
                    {label}
                  </span>
                  <span className="tnum shrink-0 text-[13px] text-ink-600">
                    <span className="font-semibold text-ink-900">{count}</span>
                    <span className="text-ink-400"> · {Math.round(share * 100)}%</span>
                  </span>
                </div>

                {/* Track is a lighter step of the bar's own hue, so an empty row
                    still reads as part of the same scale. */}
                <div
                  className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-navy-800/[0.07]"
                  role="img"
                  aria-label={`${label}: ${count} of ${leadsReceived} leads`}
                >
                  <div
                    className="h-full rounded-full bg-navy-700 transition-[width] duration-500"
                    style={{ width: `${(count / max) * 100}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <p className="mt-5 border-t border-line pt-3.5 text-[11.5px] leading-relaxed text-ink-400">
        Bars are scaled to the largest outcome; percentages are of all leads in range.
      </p>
    </section>
  );
}
