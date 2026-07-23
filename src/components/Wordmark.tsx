import Image from 'next/image';
import { accentOnNavy, DEFAULT_BRANDING, type Branding } from '@/lib/branding';

/**
 * The brand lockup in the sidebar and on the auth screens.
 *
 * With no custom branding it's the PlaintiffPilot wordmark, drawn in type so it
 * stays crisp and the gold dot reads as a "something is running" status light.
 * With agency branding it becomes their logo, or their name plus a dot in their
 * accent — so a firm they invite sees the agency, not us.
 */
export default function Wordmark({
  tone = 'light',
  branding = DEFAULT_BRANDING,
  className = '',
}: {
  /** 'light' for navy backgrounds, 'dark' for white ones. */
  tone?: 'light' | 'dark';
  branding?: Branding;
  className?: string;
}) {
  if (branding.logoUrl) {
    return (
      <Image
        src={branding.logoUrl}
        alt={branding.label}
        width={140}
        height={28}
        // Logos vary wildly; cap the height and let width follow.
        className={`h-7 w-auto max-w-[160px] object-contain object-left ${className}`}
        unoptimized
        priority
      />
    );
  }

  // PlaintiffPilot splits into two weights; a custom agency name renders whole.
  const isDefault = branding.label === DEFAULT_BRANDING.label;
  const dot = tone === 'light' ? accentOnNavy(branding.accent) : branding.accent;

  return (
    <span
      className={`inline-flex items-baseline gap-1.5 font-semibold tracking-tight ${
        tone === 'light' ? 'text-white' : 'text-navy-800'
      } ${className}`}
    >
      <span className="text-[15px] leading-none">
        {isDefault ? (
          <>
            Plaintiff
            <span style={{ color: tone === 'light' ? accentOnNavy(branding.accent) : '#e0aa00' }}>
              Pilot
            </span>
          </>
        ) : (
          branding.label
        )}
      </span>
      <span
        aria-hidden
        className="mb-[1px] inline-block h-1.5 w-1.5 shrink-0 rounded-full"
        style={{ backgroundColor: dot }}
      />
    </span>
  );
}
