import { NextResponse } from 'next/server';
import { getViewer } from '@/lib/auth';
import { activeFirm } from '@/lib/types';
import { getConversation } from '@/lib/conversations';

/**
 * One conversation's full thread, polled while it is open.
 *
 * The lead id does come from the URL here, so it is looked up with the session's
 * firm id as part of the query: another firm's lead simply isn't found, and
 * returns the same 404 as a lead that doesn't exist.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ leadId: string }> },
) {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const firm = activeFirm(viewer);
  if (!firm) return NextResponse.json({ error: 'no_firm' }, { status: 404 });

  const { leadId } = await params;

  try {
    const conversation = await getConversation(firm.id, leadId);
    if (!conversation) return NextResponse.json({ error: 'not_found' }, { status: 404 });

    return NextResponse.json(conversation, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('[api/conversations/:leadId] failed', error);
    return NextResponse.json({ error: 'failed' }, { status: 500 });
  }
}
