import type { LeadStatus } from '@/lib/types';

/**
 * How lead statuses and triage tags are *presented*.
 *
 * Deliberately separate from lib/conversations.ts, which reaches the database
 * with the service key and must never be importable from the browser. Badges
 * and headers are Client Components, so the vocabulary they need lives here in
 * a module with no server dependencies at all.
 */

export type StatusTone = 'ok' | 'alert' | 'warn' | 'mute';

/**
 * Grouping happens once, here, so the list, the thread header, and any future
 * filter can never disagree about what a status means or what colour it gets.
 */
export const STATUS_META: Record<
  LeadStatus | 'needs_consent_review' | 'duplicate',
  { label: string; tone: StatusTone }
> = {
  qualified: { label: 'Qualified', tone: 'ok' },
  call_requested: { label: 'Call requested', tone: 'ok' },
  escalated: { label: 'Escalated', tone: 'alert' },
  in_progress: { label: 'Chasing', tone: 'warn' },
  new: { label: 'New', tone: 'warn' },
  opted_out: { label: 'Opted out', tone: 'mute' },
  disqualified: { label: 'Disqualified', tone: 'mute' },
  chase_exhausted: { label: 'No reply', tone: 'mute' },
  needs_consent_review: { label: 'Consent review', tone: 'warn' },
  duplicate: { label: 'Duplicate', tone: 'mute' },
};

export function statusMeta(status: string): { label: string; tone: StatusTone } {
  return STATUS_META[status as keyof typeof STATUS_META] ?? { label: status, tone: 'mute' };
}

/** Human triage-tag labels; unknown tags fall back to a de-shouted version. */
export function tagLabel(tag: string): string {
  switch (tag) {
    case 'ESCALATE_SEVERE_REPRESENTED':
      return 'Already represented';
    case 'ESCALATE_SEVERE_NO_TREATMENT':
      return 'Severe · no treatment yet';
    default:
      return tag.toLowerCase().replace(/_/g, ' ');
  }
}
