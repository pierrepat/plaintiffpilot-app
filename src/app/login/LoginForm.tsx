'use client';

import { useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

/*
 * Email/password only, and no sign-up link: accounts are created by hand in the
 * Supabase dashboard for now. Deliberately no "forgot password" either — until
 * a reset email template is configured, a link that goes nowhere is worse than
 * the support address in the footer.
 */
export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    const form = new FormData(event.currentTarget);
    const supabase = createSupabaseBrowserClient();

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: String(form.get('email') ?? '').trim(),
      password: String(form.get('password') ?? ''),
    });

    if (signInError) {
      // Supabase returns the same message for wrong-password and no-such-user,
      // which is the behaviour we want — don't leak which addresses exist.
      setError('That email and password combination didn’t work.');
      setSubmitting(false);
      return;
    }

    const next = searchParams.get('next');
    router.push(next && next.startsWith('/') ? next : '/dashboard');
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-white/80">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          autoFocus
          className="w-full rounded-lg border border-white/15 bg-navy-950/60 px-3.5 py-2.5 text-[15px] text-white outline-none transition-colors placeholder:text-white/25 focus:border-gold-500"
          placeholder="you@firm.com"
        />
      </div>

      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-white/80">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="w-full rounded-lg border border-white/15 bg-navy-950/60 px-3.5 py-2.5 text-[15px] text-white outline-none transition-colors placeholder:text-white/25 focus:border-gold-500"
          placeholder="••••••••••"
        />
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-alert/30 bg-alert/10 px-3.5 py-2.5 text-sm text-[#ffb4b4]"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-lg bg-gold-500 px-4 py-2.5 text-[15px] font-semibold text-navy-800 transition-all hover:bg-gold-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}
