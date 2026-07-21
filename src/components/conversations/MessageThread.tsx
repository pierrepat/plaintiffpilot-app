'use client';

import { useEffect, useRef } from 'react';
import { formatDayLabel, formatTime } from '@/lib/format';
import type { Message } from '@/lib/types';

/**
 * The SMS thread.
 *
 * Outbound sits right in the firm's navy, inbound left in grey — the phone
 * convention, so it reads correctly with no explanation. The one deliberate
 * departure: outbound messages are labelled with the firm's name rather than
 * "PlaintiffPilot". These texts go out under the firm's name and number, and
 * the UI must never suggest otherwise.
 */
export default function MessageThread({
  messages,
  firmName,
}: {
  messages: Message[];
  firmName: string;
}) {
  const endRef = useRef<HTMLDivElement>(null);
  const lastCountRef = useRef(0);

  useEffect(() => {
    if (messages.length === lastCountRef.current) return;

    // Jump on first paint, glide for messages that arrive while watching.
    endRef.current?.scrollIntoView({
      behavior: lastCountRef.current === 0 ? 'auto' : 'smooth',
      block: 'end',
    });
    lastCountRef.current = messages.length;
  }, [messages.length]);

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center p-8">
        <p className="text-sm text-ink-600">No messages in this conversation yet.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
      <div className="mx-auto flex max-w-2xl flex-col gap-1">
        {messages.map((message, index) => {
          const outbound = message.direction === 'outbound';
          const day = formatDayLabel(message.created_at);
          // Derived from the previous message rather than a running variable —
          // reassigning across map iterations is a mutation during render.
          const previous = messages[index - 1];
          const showDay = !previous || formatDayLabel(previous.created_at) !== day;

          return (
            <div key={message.id}>
              {showDay && (
                <div className="my-4 flex items-center gap-3">
                  <span className="h-px flex-1 bg-line" />
                  <span className="text-[11px] font-medium text-ink-400">{day}</span>
                  <span className="h-px flex-1 bg-line" />
                </div>
              )}

              <div className={`flex ${outbound ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[78%] ${outbound ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 text-[14.5px] leading-relaxed ${
                      outbound
                        ? 'rounded-br-md bg-navy-800 text-white'
                        : 'rounded-bl-md bg-surface text-ink-900 ring-1 ring-line'
                    }`}
                  >
                    {message.body}
                  </div>
                  <div
                    className={`mt-1 px-1 text-[11px] text-ink-400 ${
                      outbound ? 'text-right' : 'text-left'
                    }`}
                  >
                    {outbound ? firmName : 'Lead'} · {formatTime(message.created_at)}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>
    </div>
  );
}
