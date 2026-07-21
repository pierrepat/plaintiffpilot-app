import { requireViewer } from '@/lib/auth';
import { activeFirm } from '@/lib/types';
import { getConversations } from '@/lib/conversations';
import ConversationsView from '@/components/conversations/ConversationsView';

export const metadata = { title: 'Conversations · PlaintiffPilot' };

// Always render fresh: this page is a live view of an active inbox.
export const dynamic = 'force-dynamic';

export default async function ConversationsPage() {
  const viewer = await requireViewer();
  const firm = activeFirm(viewer);

  if (!firm) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-sm text-ink-600">
          No firm is linked to this account yet, so there are no conversations to show.
        </p>
      </div>
    );
  }

  // Fetched here rather than left to the client's first poll, so the list is
  // already populated on first paint.
  const conversations = await getConversations(firm.id);

  return (
    <ConversationsView initialConversations={conversations} firmName={firm.name} />
  );
}
