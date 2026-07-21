import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { publicEnv, serverEnv } from '@/lib/env';

/**
 * Auth-scoped client for Server Components, Route Handlers, and Server Actions.
 * Reads and refreshes the logged-in user's session from cookies. Use this to
 * answer "who is this?" — never to fetch firm data, because it carries only the
 * anon key and the app's tables are RLS-locked with no policies.
 */
export async function createSupabaseServerClient() {
  const cookieStore = await cookies();

  return createServerClient(publicEnv.supabaseUrl, publicEnv.supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Called from a Server Component, where cookies are read-only. The
          // middleware refreshes the session, so this is safe to ignore.
        }
      },
    },
  });
}

/**
 * Service-role client: bypasses RLS, so it must never be constructed anywhere
 * that could run in the browser. Every call site is responsible for scoping its
 * own query to the caller's firm — see lib/auth.ts, which resolves that scope
 * once so pages don't have to re-derive it.
 */
export function createSupabaseAdminClient() {
  return createClient(serverEnv.supabaseUrl, serverEnv.supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
