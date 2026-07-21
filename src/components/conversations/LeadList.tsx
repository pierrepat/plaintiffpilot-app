'use client';

import { formatRelative } from '@/lib/format';
import type { ConversationSummary } from '@/lib/conversations';
import StatusBadge from './StatusBadge';
import SpeedChip from './SpeedChip';

export default function LeadList({
  conversations,
  selectedId,
  onSelect,
}: {
  conversations: ConversationSummary[];
  selectedId: string | null;
  onSelect: (leadId: string) => void;
}) {
  if (conversations.length === 0) {
    return (
      <div className="flex h-full items-center justify-center p-8 text-center">
        <div>
          <p className="text-sm font-medium text-ink-900">No conversations yet</p>
          <p className="mx-auto mt-1.5 max-w-[24ch] text-sm text-ink-600">
            New leads appear here the moment they come in.
          </p>
        </div>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-line">
      {conversations.map(({ lead, lastMessage, speedSeconds }) => {
        const selected = lead.id === selectedId;

        return (
          <li key={lead.id}>
            <button
              type="button"
              onClick={() => onSelect(lead.id)}
              aria-current={selected ? 'true' : undefined}
              className={`w-full px-4 py-3 text-left transition-colors ${
                selected ? 'bg-navy-800/[0.045]' : 'hover:bg-canvas'
              }`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="truncate text-sm font-semibold text-ink-900">
                  {lead.first_name ?? 'Unknown caller'}
                </span>
                <span className="tnum shrink-0 text-[11px] text-ink-400">
                  {formatRelative(lastMessage?.created_at ?? lead.created_at)}
                </span>
              </div>

              <div className="mt-1 flex items-center gap-1.5">
                <StatusBadge status={lead.status} />
                <SpeedChip seconds={speedSeconds} />
                {lead.state && (
                  <span className="truncate text-[11px] text-ink-400">{lead.state}</span>
                )}
              </div>

              {lastMessage && (
                <p className="mt-1.5 truncate text-[13px] text-ink-600">
                  {/* Naming the direction stops an outbound message reading as
                      something the lead said. */}
                  {lastMessage.direction === 'outbound' && (
                    <span className="text-ink-400">You: </span>
                  )}
                  {lastMessage.body}
                </p>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
