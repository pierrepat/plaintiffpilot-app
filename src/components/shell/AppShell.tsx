'use client';

import { useState } from 'react';
import Sidebar from './Sidebar';
import FirmSwitcher from './FirmSwitcher';
import UserMenu from './UserMenu';
import type { Firm } from '@/lib/types';
import type { Branding } from '@/lib/branding';

interface AppShellProps {
  children: React.ReactNode;
  email: string;
  fullName: string | null;
  contextLabel: string;
  branding: Branding;
  /** Present only for agency users; firm users get no switcher. */
  switcher: { firms: Firm[]; activeFirm: Firm | null } | null;
}

/**
 * Two-column app frame: fixed navy sidebar on desktop, off-canvas drawer on
 * mobile. Client-side purely to own the drawer's open state — all data arrives
 * as props already resolved on the server.
 */
export default function AppShell({
  children,
  email,
  fullName,
  contextLabel,
  branding,
  switcher,
}: AppShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="flex min-h-dvh">
      {/* Desktop sidebar */}
      <aside className="hidden w-[228px] shrink-0 lg:block">
        <div className="fixed inset-y-0 left-0 w-[228px]">
          <Sidebar branding={branding} />
        </div>
      </aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-navy-950/50"
          />
          <div className="absolute inset-y-0 left-0 w-[248px] shadow-2xl">
            <Sidebar branding={branding} onNavigate={() => setDrawerOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center gap-3 border-b border-line bg-surface/85 px-4 backdrop-blur sm:px-6">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            className="-ml-1 rounded-lg p-2 text-ink-600 transition-colors hover:bg-canvas lg:hidden"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
              <path d="M2.5 4.5h13M2.5 9h13M2.5 13.5h13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>

          <div className="min-w-0 flex-1">
            {!switcher && (
              <p className="truncate text-sm font-semibold text-ink-900">{contextLabel}</p>
            )}
          </div>

          <div className="flex items-center gap-3">
            {switcher && <FirmSwitcher firms={switcher.firms} activeFirm={switcher.activeFirm} />}
            <UserMenu email={email} fullName={fullName} contextLabel={contextLabel} />
          </div>
        </header>

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
