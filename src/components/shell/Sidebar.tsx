'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Wordmark from '@/components/Wordmark';
import { accentOnNavy, DEFAULT_BRANDING, type Branding } from '@/lib/branding';

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: DashboardIcon },
  { href: '/conversations', label: 'Conversations', icon: ChatIcon },
  { href: '/settings', label: 'Settings', icon: SettingsIcon },
];

export default function Sidebar({
  branding = DEFAULT_BRANDING,
  onNavigate,
}: {
  branding?: Branding;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  // The brand accent lives on the navy sidebar, where almost any hue reads —
  // accentOnNavy falls back to gold only for a near-invisible dark brand.
  const accent = accentOnNavy(branding.accent);

  return (
    <div className="flex h-full flex-col bg-navy-800">
      <div className="flex h-14 shrink-0 items-center px-5">
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className="rounded outline-none focus-visible:ring-2 focus-visible:ring-white/40"
        >
          <Wordmark tone="light" branding={branding} />
        </Link>
      </div>

      <nav className="flex-1 space-y-0.5 px-3 py-3">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              aria-current={active ? 'page' : undefined}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                active
                  ? 'bg-white/10 font-semibold text-white'
                  : 'font-medium text-white/60 hover:bg-white/5 hover:text-white/90'
              }`}
            >
              <Icon style={active ? { color: accent } : undefined} className={active ? '' : 'text-white/40'} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="px-5 py-4">
        <p className="text-[11px] leading-relaxed text-white/30">
          Messages are sent under your firm&rsquo;s name and number.
        </p>
      </div>
    </div>
  );
}

/* Inline icons — a handful of 16px glyphs isn't worth an icon dependency. */

type IconProps = { className?: string; style?: React.CSSProperties };

function DashboardIcon({ className = '', style }: IconProps) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className={className} style={style} aria-hidden>
      <rect x="1.75" y="1.75" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <rect x="8.75" y="1.75" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <rect x="1.75" y="8.75" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <rect x="8.75" y="8.75" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function ChatIcon({ className = '', style }: IconProps) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className={className} style={style} aria-hidden>
      <path
        d="M14 8.5c0 2.9-2.7 5.25-6 5.25-.79 0-1.55-.13-2.24-.38L2.5 14.25l.92-2.62A5.02 5.02 0 0 1 2 8.5C2 5.6 4.7 3.25 8 3.25s6 2.35 6 5.25Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SettingsIcon({ className = '', style }: IconProps) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className={className} style={style} aria-hidden>
      <circle cx="8" cy="8" r="2.25" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M8 1.75v1.5M8 12.75v1.5M14.25 8h-1.5M3.25 8h-1.5M12.42 3.58l-1.06 1.06M4.64 11.36l-1.06 1.06M12.42 12.42l-1.06-1.06M4.64 4.64 3.58 3.58"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
