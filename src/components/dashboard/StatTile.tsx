/**
 * Stat tile: label · value · optional supporting note and meter.
 *
 * Values use proportional figures — tabular-nums is for columns that must align
 * vertically, and at 30px it just makes short numbers look gappy.
 */
export default function StatTile({
  label,
  value,
  note,
  meter,
}: {
  label: string;
  value: string;
  note?: string;
  /** 0–1. Renders a single-hue meter: filled navy on a lighter step of itself. */
  meter?: number | null;
}) {
  return (
    <div className="rounded-xl border border-line bg-surface p-5">
      <h3 className="text-xs font-medium uppercase tracking-wide text-ink-400">{label}</h3>
      <p className="mt-2 text-[30px] font-semibold leading-none tracking-tight text-ink-900">
        {value}
      </p>

      {typeof meter === 'number' && (
        <div
          className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-navy-800/10"
          role="presentation"
        >
          <div
            className="h-full rounded-full bg-navy-700"
            style={{ width: `${Math.max(0, Math.min(1, meter)) * 100}%` }}
          />
        </div>
      )}

      {note && <p className="mt-2.5 text-[12.5px] leading-relaxed text-ink-600">{note}</p>}
    </div>
  );
}
