import { requireViewer } from '@/lib/auth';
import { activeFirm } from '@/lib/types';
import { fetchMetrics, type MetricsResponse } from '@/lib/engine';
import { parseRangeDays, rangeToIso } from '@/lib/range';
import PageHeader from '@/components/PageHeader';
import RangePicker from '@/components/dashboard/RangePicker';
import HeroSpeedCard from '@/components/dashboard/HeroSpeedCard';
import StatTile from '@/components/dashboard/StatTile';
import FunnelChart from '@/components/dashboard/FunnelChart';

export const metadata = { title: 'Dashboard · PlaintiffPilot' };

// Live figures — never prerender or cache this page.
export const dynamic = 'force-dynamic';

function percent(value: number): string {
  return `${Math.round(value * 100)}%`;
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const viewer = await requireViewer();
  const firm = activeFirm(viewer);

  const days = parseRangeDays((await searchParams).range);

  if (!firm) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <PageHeader title="Dashboard" />
        <p className="mt-6 text-sm text-ink-600">
          No firm is linked to this account yet, so there are no metrics to show.
        </p>
      </div>
    );
  }

  const { fromIso, toIso } = rangeToIso(days);
  const result = await fetchMetrics(firm.id, fromIso, toIso);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <PageHeader
        title="Dashboard"
        description={`Intake performance for ${firm.name}.`}
        actions={<RangePicker active={days} />}
      />

      {!result.ok ? (
        <div className="mt-6 rounded-xl border border-line bg-surface p-6">
          <h2 className="text-sm font-semibold text-ink-900">Couldn&rsquo;t load metrics</h2>
          <p className="mt-1.5 max-w-prose text-sm text-ink-600">
            {result.reason === 'unreachable'
              ? 'The intake engine didn’t respond. Your leads and conversations are unaffected — this page will fill in once it’s reachable again.'
              : result.reason === 'unauthorized'
                ? 'This app isn’t authorised to read metrics from the engine. The API key may need updating.'
                : result.reason === 'not_found'
                  ? 'The engine doesn’t recognise this firm yet.'
                  : 'The engine returned an error while calculating metrics.'}
          </p>
        </div>
      ) : (
        <Metrics data={result.data} days={days} />
      )}
    </div>
  );
}

function Metrics({ data, days }: { data: MetricsResponse; days: number }) {
  const m = data.metrics;
  const { chase, funnel, speed_to_first_touch: speed } = m;

  return (
    <div className="mt-6 space-y-4">
      <HeroSpeedCard
        medianSeconds={speed.median_seconds}
        p90Seconds={speed.p90_seconds}
        sample={speed.sample}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile
          label="Leads received"
          value={String(m.leads_received)}
          note={`In the last ${days} days`}
        />
        <StatTile
          label="Contact rate"
          value={percent(m.contact_rate)}
          meter={m.contact_rate}
          note={`${m.contacts} of ${m.leads_received} replied at least once`}
        />
        <StatTile
          label="Chase saves"
          value={String(chase.chase_saves)}
          meter={chase.chase_save_rate}
          note={
            chase.chase_saves > 0
              ? `${percent(chase.chase_save_rate)} of replies came only after a follow-up`
              : 'Replies that arrived only after a follow-up'
          }
        />
        <StatTile
          label="Escalations"
          value={String(m.escalations_handled)}
          note="Handed to a human for review"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <FunnelChart funnel={funnel} leadsReceived={m.leads_received} />

        <section className="rounded-xl border border-line bg-surface p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-ink-900">Follow-up</h2>
          <dl className="mt-5 space-y-4">
            <Row
              label="Follow-up messages sent"
              value={String(chase.touches_sent)}
              note="Excludes the first touch"
            />
            <Row
              label="Replies after a follow-up"
              value={String(chase.chase_saves)}
              note="Conversations that would likely have gone cold"
            />
            <Row
              label="Save rate"
              value={percent(chase.chase_save_rate)}
              note="Share of all replies that needed a chase"
            />
          </dl>
          <p className="mt-5 border-t border-line pt-3.5 text-[11.5px] leading-relaxed text-ink-400">
            Every lead is followed up automatically until they reply or the cadence ends.
          </p>
        </section>
      </div>

      <p className="pt-1 text-[11.5px] text-ink-400">
        {new Date(data.range.from).toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
        })}
        {' – '}
        {new Date(data.range.to).toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })}
        {' · '}
        Figures come straight from your intake engine.
      </p>
    </div>
  );
}

function Row({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <div className="min-w-0">
        <dt className="text-[13px] text-ink-900">{label}</dt>
        <dd className="text-[11.5px] text-ink-400">{note}</dd>
      </div>
      <span className="tnum shrink-0 text-lg font-semibold text-ink-900">{value}</span>
    </div>
  );
}
