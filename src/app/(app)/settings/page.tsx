import PageHeader from '@/components/PageHeader';

export const metadata = { title: 'Settings · PlaintiffPilot' };

/** Placeholder until Slice 4 (firm config, read-mostly). */
export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <PageHeader title="Settings" description="Your firm’s configuration." />
      <div className="mt-6 rounded-xl border border-dashed border-line bg-surface/60 p-8 text-center">
        <p className="text-sm text-ink-600">Coming in a later slice.</p>
      </div>
    </div>
  );
}
