// Importing this module from a Client Component is a build error. It builds the
// service-key client, so that boundary is a security property, not a style rule.
import 'server-only';

import { createSupabaseAdminClient } from '@/lib/supabase/server';
import type { Lead, Message } from '@/lib/types';

export interface ConversationSummary {
  lead: Lead;
  lastMessage: { body: string; direction: 'inbound' | 'outbound'; created_at: string } | null;
  /** Seconds from lead creation to first outbound touch; null if never touched. */
  speedSeconds: number | null;
  messageCount: number;
}

export interface ConversationDetail {
  lead: Lead;
  messages: Message[];
  speedSeconds: number | null;
}

/** Seconds between lead creation and first touch, or null when not comparable. */
export function speedSeconds(createdAt: string, firstTouchAt: string | null): number | null {
  if (!firstTouchAt) return null;
  const seconds = (new Date(firstTouchAt).getTime() - new Date(createdAt).getTime()) / 1000;
  return Number.isFinite(seconds) && seconds >= 0 ? seconds : null;
}

/**
 * Every conversation for one firm, newest activity first.
 *
 * Callers must pass a firmId that came from the Viewer (see lib/auth.ts) — this
 * function trusts it and scopes the query to it, which is the only thing
 * standing between one firm and another's leads.
 *
 * Last-message previews are resolved with a second query over the fetched lead
 * ids rather than a per-lead join: two round trips total regardless of list
 * size. If a firm ever outgrows the cap below, this becomes a Postgres view.
 */
export async function getConversations(firmId: string): Promise<ConversationSummary[]> {
  const db = createSupabaseAdminClient();

  const { data: leads, error } = await db
    .from('leads')
    .select('*')
    .eq('firm_id', firmId)
    .order('created_at', { ascending: false })
    .limit(200);

  if (error) throw error;
  if (!leads || leads.length === 0) return [];

  const leadIds = leads.map((lead) => lead.id);

  const { data: messages, error: messageError } = await db
    .from('messages')
    .select('lead_id, body, direction, created_at')
    .in('lead_id', leadIds)
    .order('created_at', { ascending: false });

  if (messageError) throw messageError;

  const latest = new Map<string, ConversationSummary['lastMessage']>();
  const counts = new Map<string, number>();

  for (const message of messages ?? []) {
    counts.set(message.lead_id, (counts.get(message.lead_id) ?? 0) + 1);
    // Rows arrive newest-first, so the first one seen per lead is the latest.
    if (!latest.has(message.lead_id)) {
      latest.set(message.lead_id, {
        body: message.body ?? '',
        direction: message.direction,
        created_at: message.created_at,
      });
    }
  }

  const summaries = (leads as Lead[]).map((lead) => ({
    lead,
    lastMessage: latest.get(lead.id) ?? null,
    speedSeconds: speedSeconds(lead.created_at, lead.first_touch_at),
    messageCount: counts.get(lead.id) ?? 0,
  }));

  // Sort by most recent activity, so live conversations rise to the top.
  return summaries.sort((a, b) => {
    const aTime = new Date(a.lastMessage?.created_at ?? a.lead.created_at).getTime();
    const bTime = new Date(b.lastMessage?.created_at ?? b.lead.created_at).getTime();
    return bTime - aTime;
  });
}

/**
 * One conversation with its full message history.
 *
 * Returns null when the lead doesn't exist *or* belongs to another firm — the
 * firm_id filter is part of the lookup, so a guessed id is indistinguishable
 * from a missing one and leaks nothing.
 */
export async function getConversation(
  firmId: string,
  leadId: string,
): Promise<ConversationDetail | null> {
  const db = createSupabaseAdminClient();

  const { data: lead } = await db
    .from('leads')
    .select('*')
    .eq('id', leadId)
    .eq('firm_id', firmId)
    .maybeSingle();

  if (!lead) return null;

  const { data: messages, error } = await db
    .from('messages')
    .select('*')
    .eq('lead_id', leadId)
    .order('created_at', { ascending: true });

  if (error) throw error;

  return {
    lead: lead as Lead,
    messages: (messages ?? []) as Message[],
    speedSeconds: speedSeconds(lead.created_at, lead.first_touch_at),
  };
}
