import { signOut } from '@/app/actions';
import Wordmark from '@/components/Wordmark';

export const metadata = { title: 'Account not linked · PlaintiffPilot' };

/**
 * Shown when someone signs in successfully but has no app_users row — i.e. the
 * Supabase Auth user exists but hasn't been mapped to a firm or agency yet.
 * A dead end by design, with a way out: contact support, or sign out.
 */
export default function NoAccessPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-navy-800 px-5 py-12">
      <div className="w-full max-w-[420px] text-center">
        <div className="mb-8 flex justify-center">
          <Wordmark tone="light" className="scale-125" />
        </div>

        <div className="rounded-2xl border border-white/10 bg-navy-900/80 p-8 shadow-2xl">
          <h1 className="text-lg font-semibold text-white">Your account isn&rsquo;t linked yet</h1>
          <p className="mt-3 text-sm leading-relaxed text-white/60">
            You signed in successfully, but this account hasn&rsquo;t been connected to a firm yet.
            That&rsquo;s a one-time setup step on our side.
          </p>

          <a
            href="mailto:support@plaintiffpilot.com"
            className="mt-6 inline-block w-full rounded-lg bg-gold-500 px-4 py-2.5 text-[15px] font-semibold text-navy-800 transition-colors hover:bg-gold-400"
          >
            Contact support
          </a>

          <form action={signOut} className="mt-3">
            <button
              type="submit"
              className="w-full rounded-lg border border-white/15 px-4 py-2.5 text-sm font-medium text-white/70 transition-colors hover:bg-white/5 hover:text-white"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
