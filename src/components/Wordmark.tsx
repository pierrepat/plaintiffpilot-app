/**
 * PlaintiffPilot wordmark. Drawn in type rather than shipped as an image so it
 * stays crisp at any size and recolours with the surface it sits on.
 *
 * The gold dot is the only ornament — it reads as a status light, which suits a
 * product whose whole promise is "something is running for you right now".
 */
export default function Wordmark({
  tone = 'light',
  className = '',
}: {
  /** 'light' for navy backgrounds, 'dark' for white ones. */
  tone?: 'light' | 'dark';
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-baseline gap-1.5 font-semibold tracking-tight ${
        tone === 'light' ? 'text-white' : 'text-navy-800'
      } ${className}`}
    >
      <span className="text-[15px] leading-none">
        Plaintiff<span className={tone === 'light' ? 'text-gold-500' : 'text-gold-600'}>Pilot</span>
      </span>
      <span
        aria-hidden
        className="mb-[1px] inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-gold-500"
      />
    </span>
  );
}
