import { Suspense } from 'react';
import Wordmark from '@/components/Wordmark';
import LoginForm from './LoginForm';

export const metadata = {
  title: 'Sign in · PlaintiffPilot',
};

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh flex-col bg-navy-800">
      {/* Subtle brand wash, same gesture as the marketing site's hero */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(60rem 40rem at 50% -10%, rgba(255,204,51,0.10), transparent 60%)',
        }}
      />

      <div className="relative flex flex-1 items-center justify-center px-5 py-12">
        <div className="w-full max-w-[400px]">
          <div className="mb-8 flex justify-center">
            <Wordmark tone="light" className="scale-125" />
          </div>

          <div className="rounded-2xl border border-white/10 bg-navy-900/80 p-7 shadow-2xl backdrop-blur sm:p-8">
            <h1 className="text-xl font-semibold text-white">Sign in</h1>
            <p className="mt-1.5 text-sm text-white/60">
              Your firm&rsquo;s intake console.
            </p>

            <Suspense fallback={null}>
              <LoginForm />
            </Suspense>
          </div>

          <p className="mt-6 text-center text-xs leading-relaxed text-white/40">
            Access is provisioned by PlaintiffPilot. Need an account, or locked out?{' '}
            <a
              href="mailto:support@plaintiffpilot.com"
              className="text-white/70 underline underline-offset-4 hover:text-white"
            >
              support@plaintiffpilot.com
            </a>
          </p>
        </div>
      </div>
    </main>
  );
}
