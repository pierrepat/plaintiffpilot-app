import { requireViewer } from '@/lib/auth';
import { resolveBranding } from '@/lib/branding';
import AppShell from '@/components/shell/AppShell';

/**
 * Every authenticated page lives under this layout, so the viewer is resolved
 * once per navigation and the shell always reflects real access — there is no
 * route in this group that can render without a valid Viewer.
 */
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const viewer = await requireViewer();

  const contextLabel =
    viewer.role === 'agency' ? `${viewer.agency.name} · Agency` : viewer.firm.name;

  return (
    <AppShell
      email={viewer.email}
      fullName={viewer.fullName}
      contextLabel={contextLabel}
      branding={resolveBranding(viewer)}
      switcher={
        viewer.role === 'agency'
          ? { firms: viewer.firms, activeFirm: viewer.activeFirm }
          : null
      }
    >
      {children}
    </AppShell>
  );
}
