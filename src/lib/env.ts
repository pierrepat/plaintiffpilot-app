/**
 * Environment access, in one place so a missing variable fails loudly at the
 * point of use instead of surfacing as a confusing runtime error later.
 *
 * The NEXT_PUBLIC_ pair is safe in the browser by design (the anon key is
 * public and RLS-gated). Everything else in this file is server-only — importing
 * `serverEnv` from a Client Component is a build error, which is the guardrail
 * that keeps the service key out of the bundle.
 */

function required(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(
      `Missing environment variable ${name}. Copy .env.example to .env.local and fill it in.`,
    );
  }
  return value;
}

/** Safe in the browser. */
export const publicEnv = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
};

/** Server-only. Never import this into a Client Component. */
export const serverEnv = {
  get supabaseUrl() {
    return required('NEXT_PUBLIC_SUPABASE_URL', process.env.NEXT_PUBLIC_SUPABASE_URL);
  },
  get supabaseServiceKey() {
    return required('SUPABASE_SERVICE_KEY', process.env.SUPABASE_SERVICE_KEY);
  },
  /** Base URL of the intake engine on Railway. Used from Slice 3 onward. */
  get engineUrl() {
    return required('ENGINE_API_URL', process.env.ENGINE_API_URL);
  },
  get engineApiKey() {
    return required('ENGINE_API_KEY', process.env.ENGINE_API_KEY);
  },
};
