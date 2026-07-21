import { requireViewer } from '@/lib/auth';
import { activeFirm } from '@/lib/types';
import PageHeader from '@/components/PageHeader';

export const metadata = { title: 'Dashboard · PlaintiffPilot' };

/**
 * Slice 1 placeholder. The real metrics come from the engine's /metrics
 * endpoint in Slice 3; this exists so the shell has a landing page and the
 * firm-scoping is visibly working end to end.
 */
export default async function DashboardPage() {
  const viewer = await requireViewer();
  const firm = activeFirm(viewer);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <PageHeader
        title="Dashboard"
        description={
          firm
            ? `Intake performance for ${firm.name}.`
            : 'No firm is linked to this account yet.'
        }
      />

      {firm ? (
        <div className="mt-6 space-y-4">
          <div className="rounded-xl border border-line bg-surface p-6">
            <h2 className="text-sm font-semibold text-ink-900">Connected</h2>
            <dl className="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-2">
              <Row label="Firm" value={firm.name} />
              <Row
                label="States served"
                value={firm.states_served.length ? firm.states_served.join(', ') : '—'}
              />
              <Row label="Timezone" value={firm.timezone} />
              <Row label="Status" value={firm.status} />
            </dl>
          </div>

          <div className="rounded-xl border border-dashed border-line bg-surface/60 p-6">
            <p className="text-sm text-ink-600">
              Speed-to-first-touch, contact rate, funnel, and chase saves land here in the next
              slice, read live from your engine.
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-6 rounded-xl border border-line bg-surface p-6">
          <p className="text-sm text-ink-600">
            This account isn&rsquo;t linked to a firm yet. Once a firm is attached it will appear
            here automatically.
          </p>
        </div>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-ink-400">{label}</dt>
      <dd className="mt-1 text-sm text-ink-900">{value}</dd>
    </div>
  );
}
