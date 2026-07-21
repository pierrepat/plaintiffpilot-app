import { statusMeta, type StatusTone } from '@/lib/status';

/*
 * Tone -> classes. Written out in full rather than interpolated because
 * Tailwind only ships classes it can see as literal strings at build time.
 */
const TONE_CLASSES: Record<StatusTone, string> = {
  ok: 'bg-ok-bg text-ok',
  alert: 'bg-alert-bg text-alert',
  warn: 'bg-warn-bg text-warn',
  mute: 'bg-mute-bg text-mute',
};

const DOT_CLASSES: Record<StatusTone, string> = {
  ok: 'bg-ok',
  alert: 'bg-alert',
  warn: 'bg-warn',
  mute: 'bg-mute',
};

export default function StatusBadge({
  status,
  size = 'sm',
}: {
  status: string;
  size?: 'sm' | 'md';
}) {
  const { label, tone } = statusMeta(status);

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full font-medium ${
        TONE_CLASSES[tone]
      } ${size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'}`}
    >
      {/* The dot carries the same signal as the colour, so the badge stays
          readable for anyone who can't distinguish the hues. */}
      <span className={`h-1.5 w-1.5 rounded-full ${DOT_CLASSES[tone]}`} aria-hidden />
      {label}
    </span>
  );
}
