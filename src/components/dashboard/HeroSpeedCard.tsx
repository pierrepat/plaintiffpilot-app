import { formatSpeed } from '@/lib/format';

/**
 * The one number this dashboard leads with.
 *
 * Navy card so the gold figure clears contrast — gold on white is ~1.7:1 and
 * would be unreadable. Exactly one hero figure per view, in the same sans as
 * everything else, with proportional (not tabular) figures: at 60px, tabular
 * digits make a short number look loose.
 *
 * The footnote is not decoration. Speed to first touch is only meaningful for
 * leads that arrive via the form — an inbound-first lead has no form-submit to
 * measure from — so the basis and the sample size travel with the number, the
 * same way they do on the engine's own dashboard. A number this good has to be
 * unimpeachable.
 */
export default function HeroSpeedCard({
  medianSeconds,
  p90Seconds,
  sample,
}: {
  medianSeconds: number | null;
  p90Seconds: number | null;
  sample: number;
}) {
  return (
    <section className="overflow-hidden rounded-2xl bg-navy-800 p-6 sm:p-8">
      <h2 className="text-xs font-semibold uppercase tracking-widest text-white/50">
        Speed to first touch (median)
      </h2>

      {sample > 0 && medianSeconds !== null ? (
        <>
          <p className="mt-3 text-[56px] font-semibold leading-none tracking-tight text-gold-500 sm:text-[64px]">
            {formatSpeed(medianSeconds)}
          </p>
          <p className="mt-2.5 text-[15px] text-white/70">industry median: hours</p>

          <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3 border-t border-white/10 pt-5">
            <div>
              <dt className="text-[11px] font-medium uppercase tracking-wide text-white/40">
                90th percentile
              </dt>
              <dd className="tnum mt-0.5 text-sm font-semibold text-white">
                {formatSpeed(p90Seconds)}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-medium uppercase tracking-wide text-white/40">
                Leads measured
              </dt>
              <dd className="tnum mt-0.5 text-sm font-semibold text-white">{sample}</dd>
            </div>
          </dl>

          <p className="mt-4 text-[11.5px] leading-relaxed text-white/40">
            Form-sourced leads only, measured from form submission to the first text sent.
          </p>
        </>
      ) : (
        <>
          <p className="mt-3 text-[56px] font-semibold leading-none tracking-tight text-white/25 sm:text-[64px]">
            —
          </p>
          <p className="mt-2.5 max-w-prose text-[15px] text-white/60">
            No form-sourced leads were contacted in this period, so there is nothing to
            measure yet.
          </p>
        </>
      )}
    </section>
  );
}
