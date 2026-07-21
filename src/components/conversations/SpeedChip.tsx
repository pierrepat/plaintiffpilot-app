import { formatSpeed } from '@/lib/format';

/**
 * Speed to first touch for one lead.
 *
 * Sub-minute is the product working as promised, so it gets the gold treatment.
 * Anything slower is shown plainly rather than in a warning colour — a slow
 * touch usually means the lead arrived outside a send window, not a failure,
 * and crying wolf in the list would train people to ignore the chip.
 */
export default function SpeedChip({ seconds }: { seconds: number | null }) {
  if (seconds === null) return null;

  const fast = seconds < 60;

  return (
    <span
      title={`First contacted ${formatSpeed(seconds)} after this lead came in`}
      className={`tnum inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${
        fast ? 'bg-gold-500/15 text-gold-600' : 'bg-mute-bg text-mute'
      }`}
    >
      <svg width="9" height="9" viewBox="0 0 10 10" fill="none" aria-hidden>
        <path
          d="M5.6.8 1.5 5.6h2.6l-.7 3.6 4.1-4.8H4.9L5.6.8Z"
          fill="currentColor"
        />
      </svg>
      {formatSpeed(seconds)}
    </span>
  );
}
