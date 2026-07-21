'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { ACTIVE_FIRM_COOKIE, getViewer } from '@/lib/auth';
import { createSupabaseServerClient } from '@/lib/supabase/server';

/**
 * Switch which firm an agency user is looking at.
 *
 * The id is validated against the agency's own firms before it is stored, so
 * posting someone else's firm id here changes nothing.
 */
export async function setActiveFirm(firmId: string) {
  const viewer = await getViewer();
  if (!viewer || viewer.role !== 'agency') return;

  if (!viewer.firms.some((firm) => firm.id === firmId)) return;

  const cookieStore = await cookies();
  cookieStore.set(ACTIVE_FIRM_COOKIE, firmId, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
  });

  revalidatePath('/', 'layout');
}

export async function signOut() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect('/login');
}
