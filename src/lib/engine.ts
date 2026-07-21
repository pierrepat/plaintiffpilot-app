// Talks to the intake engine with a secret API key, so it must never be
// importable from a Client Component.
import 'server-only';

import { serverEnv } from '@/lib/env';

/** Mirrors the engine's Metrics type (see metrics.ts in the engine repo). */
export interface FunnelCounts {
  qualified: number;
  escalated: number;
  disqualified: number;
  opted_out: number;
  chase_exhausted: number;
  in_progress: number;
}

export interface Metrics {
  leads_received: number;
  speed_to_first_touch: {
    median_seconds: number | null;
    p90_seconds: number | null;
    /** Leads that had a first touch — the basis for the median/p90. */
    sample: number;
  };
  contacts: number;
  contact_rate: number;
  funnel: FunnelCounts;
  chase: {
    touches_sent: number;
    chase_saves: number;
    chase_save_rate: number;
  };
  escalations_handled: number;
}

export interface MetricsResponse {
  firm: { id: string; name: string };
  range: { from: string; to: string };
  metrics: Metrics;
}

export type MetricsResult =
  | { ok: true; data: MetricsResponse }
  | { ok: false; reason: 'unreachable' | 'unauthorized' | 'not_found' | 'failed' };

/**
 * Fetch metrics for one firm over a date range.
 *
 * Returns a typed failure rather than throwing: the engine being briefly
 * unreachable should degrade the dashboard to an honest "couldn't load"
 * message, not blow up the whole page.
 *
 * The caller must pass a firmId that came from the Viewer — this puts it
 * straight into the URL.
 */
export async function fetchMetrics(
  firmId: string,
  fromIso: string,
  toIso: string,
): Promise<MetricsResult> {
  const url = new URL(`/metrics/${firmId}`, serverEnv.engineUrl);
  url.searchParams.set('from', fromIso);
  url.searchParams.set('to', toIso);

  let response: Response;
  try {
    response = await fetch(url, {
      headers: { 'X-API-Key': serverEnv.engineApiKey },
      // Metrics move with live traffic; never serve a cached copy.
      cache: 'no-store',
      signal: AbortSignal.timeout(12_000),
    });
  } catch (error) {
    console.error('[engine] metrics request failed', error);
    return { ok: false, reason: 'unreachable' };
  }

  if (response.status === 401) return { ok: false, reason: 'unauthorized' };
  if (response.status === 404) return { ok: false, reason: 'not_found' };

  if (!response.ok) {
    console.error('[engine] metrics returned', response.status);
    return { ok: false, reason: 'failed' };
  }

  return { ok: true, data: (await response.json()) as MetricsResponse };
}
