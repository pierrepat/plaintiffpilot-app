import { requireViewer } from '@/lib/auth';
import PageHeader from '@/components/PageHeader';
import BrandingForm from '@/components/settings/BrandingForm';

export const metadata = { title: 'Settings · PlaintiffPilot' };
export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const viewer = await requireViewer();

  // White-label branding is an agency capability. Firm users see a short note
  // (their firm config is the separate, later, settings slice).
  if (viewer.role !== 'agency') {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <PageHeader title="Settings" description="Your firm’s configuration." />
        <div className="mt-6 rounded-xl border border-dashed border-line bg-surface/60 p-8 text-center">
          <p className="text-sm text-ink-600">Firm settings are coming in a later slice.</p>
        </div>
      </div>
    );
  }

  const { agency } = viewer;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <PageHeader
        title="Branding"
        description="Make the console yours. This is what the firms you invite will see."
      />

      <div className="mt-6">
        <BrandingForm
          initialName={agency.display_name ?? ''}
          initialColor={agency.accent_color ?? ''}
          initialLogoUrl={agency.logo_url}
          fallbackName={agency.name}
        />
      </div>
    </div>
  );
}
