import PageHeader from '@/components/PageHeader';

export const metadata = { title: 'Conversations · PlaintiffPilot' };

/** Placeholder until Slice 2, which builds the lead list and thread view. */
export default function ConversationsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <PageHeader
        title="Conversations"
        description="Every lead conversation your agent is running, in one place."
      />
      <div className="mt-6 rounded-xl border border-dashed border-line bg-surface/60 p-8 text-center">
        <p className="text-sm text-ink-600">Coming in the next slice.</p>
      </div>
    </div>
  );
}
