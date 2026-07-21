/**
 * Date-range vocabulary.
 *
 * Split out from lib/engine.ts because the range picker is a Client Component:
 * engine.ts reads the engine's secret API key and is marked `server-only`, so
 * importing a value from it in the browser is a build error. Types are erased
 * and would have been fine; RANGE_DAYS is a runtime value and was not.
 */

export const RANGE_DAYS = [7, 30, 90] as const;
export type RangeDays = (typeof RANGE_DAYS)[number];

/** Falls back to 30 days for anything unrecognised in the URL. */
export function parseRangeDays(value: string | undefined): RangeDays {
  const parsed = Number(value);
  return (RANGE_DAYS as readonly number[]).includes(parsed) ? (parsed as RangeDays) : 30;
}

export function rangeToIso(days: RangeDays): { fromIso: string; toIso: string } {
  const to = new Date();
  const from = new Date(to.getTime() - days * 86_400_000);
  return { fromIso: from.toISOString(), toIso: to.toISOString() };
}
