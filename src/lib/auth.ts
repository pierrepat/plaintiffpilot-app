import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createSupabaseAdminClient, createSupabaseServerClient } from '@/lib/supabase/server';
import type { Agency, Firm, Viewer } from '@/lib/types';

export const ACTIVE_FIRM_COOKIE = 'pp_active_firm';

/**
 * Resolve the logged-in user into a Viewer: their role plus the exact set of
 * firms they may read.
 *
 * This is the single place that answers "what is this user allowed to see". Data
 * fetches take a firm id that came from here — never one from a URL or form —
 * which is what keeps one firm from reading another's leads even though the
 * queries run with the service key.
 *
 * Returns null when nobody is logged in, or when a user exists in Supabase Auth
 * but has no app_users row yet (created in the dashboard but not yet mapped).
 */
export async function getViewer(): Promise<Viewer | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const admin = createSupabaseAdminClient();

  const { data: appUser, error } = await admin
    .from('app_users')
    .select('user_id, role, firm_id, agency_id, full_name')
    .eq('user_id', user.id)
    .maybeSingle();

  if (error) {
    console.error('[auth] failed to load app_users row', error);
    return null;
  }
  if (!appUser) return null;

  const email = user.email ?? '';
  const fullName = (appUser.full_name as string | null) ?? null;

  if (appUser.role === 'firm') {
    if (!appUser.firm_id) return null;

    const { data: firm } = await admin
      .from('firms')
      .select('*')
      .eq('id', appUser.firm_id)
      .maybeSingle();

    if (!firm) return null;

    return { role: 'firm', userId: user.id, email, fullName, firm: firm as Firm };
  }

  if (!appUser.agency_id) return null;

  const [{ data: agency }, { data: firms }] = await Promise.all([
    admin.from('agencies').select('*').eq('id', appUser.agency_id).maybeSingle(),
    admin
      .from('firms')
      .select('*')
      .eq('agency_id', appUser.agency_id)
      .order('name', { ascending: true }),
  ]);

  if (!agency) return null;

  const firmList = (firms ?? []) as Firm[];

  // The switcher stores a firm id in a cookie. Validate it against the agency's
  // own firms so a hand-edited cookie can't widen access.
  const cookieStore = await cookies();
  const requested = cookieStore.get(ACTIVE_FIRM_COOKIE)?.value;
  const active = firmList.find((f) => f.id === requested) ?? firmList[0] ?? null;

  return {
    role: 'agency',
    userId: user.id,
    email,
    fullName,
    agency: agency as Agency,
    firms: firmList,
    activeFirm: active,
  };
}

/**
 * getViewer, but redirects instead of returning null.
 *
 * The two failure modes go to different places on purpose. Sending an unmapped
 * user to /login would loop forever: middleware sees a valid session and sends
 * them straight back to /dashboard. They're authenticated but not provisioned,
 * which is a support problem, not a login problem.
 */
export async function requireViewer(): Promise<Viewer> {
  const viewer = await getViewer();
  if (viewer) return viewer;

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  redirect(user ? '/no-access' : '/login');
}

/**
 * Assert that a firm id is one the viewer may read, and return it. Use this on
 * any code path where a firm id could come from the request.
 */
export function assertFirmAccess(viewer: Viewer, firmId: string): string {
  const allowed =
    viewer.role === 'firm' ? [viewer.firm.id] : viewer.firms.map((firm) => firm.id);

  if (!allowed.includes(firmId)) {
    throw new Error('Forbidden: firm outside this user’s scope');
  }
  return firmId;
}
