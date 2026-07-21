import { NextResponse } from 'next/server';
import { getViewer } from '@/lib/auth';
import { activeFirm } from '@/lib/types';
import { getConversations } from '@/lib/conversations';

/**
 * The list endpoint the Conversations page polls every 10 seconds.
 *
 * It takes no firm parameter on purpose. The firm comes from the session, so
 * there is nothing in the request a caller could change to read another firm's
 * leads — the worst they can do is re-read their own.
 */
export async function GET() {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const firm = activeFirm(viewer);
  if (!firm) return NextResponse.json({ conversations: [], firm: null });

  try {
    const conversations = await getConversations(firm.id);
    return NextResponse.json(
      { conversations, firm: { id: firm.id, name: firm.name } },
      // A poll response is stale the moment it lands; never let it be cached.
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    console.error('[api/conversations] failed', error);
    return NextResponse.json({ error: 'failed' }, { status: 500 });
  }
}
