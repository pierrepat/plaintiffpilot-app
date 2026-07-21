'use client';

import { useCallback, useEffect, useState } from 'react';
import type { ConversationDetail, ConversationSummary } from '@/lib/conversations';
import LeadList from './LeadList';
import MessageThread from './MessageThread';
import ThreadHeader from './ThreadHeader';

const POLL_MS = 10_000;

export default function ConversationsView({
  initialConversations,
  firmName,
}: {
  initialConversations: ConversationSummary[];
  firmName: string;
}) {
  const [conversations, setConversations] = useState(initialConversations);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialConversations[0]?.lead.id ?? null,
  );
  const [detail, setDetail] = useState<ConversationDetail | null>(null);
  const [staleSince, setStaleSince] = useState<number | null>(null);

  /* Mobile is one pane at a time; desktop shows both. */
  const [mobileShowsThread, setMobileShowsThread] = useState(false);

  const refresh = useCallback(async (leadId: string | null) => {
    try {
      const [listResponse, detailResponse] = await Promise.all([
        fetch('/api/conversations', { cache: 'no-store' }),
        leadId
          ? fetch(`/api/conversations/${leadId}`, { cache: 'no-store' })
          : Promise.resolve(null),
      ]);

      if (!listResponse.ok) throw new Error('list failed');

      const listData = await listResponse.json();
      setConversations(listData.conversations ?? []);

      if (detailResponse?.ok) setDetail(await detailResponse.json());

      setStaleSince(null);
    } catch {
      // Keep showing the last good data; just mark it as possibly out of date.
      setStaleSince((current) => current ?? Date.now());
    }
  }, []);

  /*
   * Poll every 10s, and immediately on regaining focus. selectedId is a real
   * dependency so the thread refreshes too; restarting the timer on each
   * selection is harmless.
   */
  useEffect(() => {
    const tick = () => {
      if (document.visibilityState === 'visible') void refresh(selectedId);
    };

    const timer = setInterval(tick, POLL_MS);
    document.addEventListener('visibilitychange', tick);

    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [refresh, selectedId]);

  /* Load a thread when the selection changes. */
  useEffect(() => {
    if (!selectedId) return;

    const controller = new AbortController();

    fetch(`/api/conversations/${selectedId}`, {
      cache: 'no-store',
      signal: controller.signal,
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => setDetail(data))
      .catch(() => {
        /* Aborted or offline — the poll will catch up. */
      });

    return () => controller.abort();
  }, [selectedId]);

  /*
   * Only trust `detail` when it matches the current selection. Without this the
   * previous lead's thread flashes under the new lead's header while the fetch
   * is in flight — and no setState-in-effect is needed to clear it.
   */
  const currentDetail = detail && detail.lead.id === selectedId ? detail : null;

  // Derived rather than tracked: a selection with no matching thread yet *is*
  // the loading state, so there is no second source of truth to keep in sync.
  const loadingDetail = selectedId !== null && currentDetail === null;

  const handleSelect = (leadId: string) => {
    setSelectedId(leadId);
    setMobileShowsThread(true);
  };

  return (
    <div className="flex h-[calc(100dvh-3.5rem)]">
      {/* ── Left: lead list ── */}
      <section
        aria-label="Leads"
        className={`w-full shrink-0 flex-col border-r border-line bg-surface lg:flex lg:w-[340px] ${
          mobileShowsThread ? 'hidden lg:flex' : 'flex'
        }`}
      >
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line px-4 py-3">
          <h1 className="text-sm font-semibold text-ink-900">
            Conversations
            <span className="tnum ml-1.5 font-normal text-ink-400">{conversations.length}</span>
          </h1>
          {staleSince && (
            <span
              title="Couldn’t reach the server on the last refresh — showing the most recent data."
              className="rounded-md bg-warn-bg px-1.5 py-0.5 text-[11px] font-medium text-warn"
            >
              Reconnecting…
            </span>
          )}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <LeadList
            conversations={conversations}
            selectedId={selectedId}
            onSelect={handleSelect}
          />
        </div>
      </section>

      {/* ── Right: thread ── */}
      <section
        aria-label="Conversation"
        className={`min-w-0 flex-1 flex-col bg-canvas lg:flex ${
          mobileShowsThread ? 'flex' : 'hidden lg:flex'
        }`}
      >
        {currentDetail ? (
          <>
            <ThreadHeader
              lead={currentDetail.lead}
              speedSeconds={currentDetail.speedSeconds}
              onBack={() => setMobileShowsThread(false)}
            />
            <MessageThread messages={currentDetail.messages} firmName={firmName} />

            {/* Read-only for now — say so plainly rather than showing a
                composer that silently does nothing. */}
            <div className="shrink-0 border-t border-line bg-surface px-4 py-3 sm:px-6">
              <p className="mx-auto max-w-2xl text-center text-[12.5px] text-ink-400">
                Read-only view. Replying from here — human takeover — is coming soon.
              </p>
            </div>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center p-8 text-center">
            <p className="text-sm text-ink-600">
              {loadingDetail
                ? 'Loading…'
                : conversations.length === 0
                  ? 'No conversations yet.'
                  : 'Select a conversation to read the thread.'}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
