import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

const PUBLIC_PATHS = ['/login', '/auth'];

/**
 * Refreshes the Supabase session cookie on every request and bounces anonymous
 * traffic to /login.
 *
 * This is a coarse gate, not the real access control — it only knows whether
 * *someone* is logged in. Which firm's data they may read is decided by
 * getViewer() on the server for each page.
 */
/**
 * A missing Supabase key otherwise surfaces as a 500 with a stack trace on
 * every route, which is a baffling first run. Fail with instructions instead.
 */
function setupRequiredResponse(missing: string[]): NextResponse {
  const html = `<!doctype html>
<meta charset="utf-8">
<title>Setup required · PlaintiffPilot</title>
<div style="font:15px/1.6 ui-sans-serif,system-ui,sans-serif;max-width:34rem;margin:12vh auto;padding:0 1.5rem;color:#14162b">
  <h1 style="font-size:1.15rem;margin:0 0 .75rem">Almost there — one value is missing</h1>
  <p style="margin:0 0 1rem;color:#4a4f6a">
    Add ${missing.length > 1 ? 'these' : 'this'} to <code>.env.local</code> in the project folder,
    then restart <code>npm run dev</code>:
  </p>
  <pre style="background:#f7f8fa;border:1px solid #e6e8ef;border-radius:8px;padding:1rem;overflow:auto">${missing
    .map((name) => `${name}=`)
    .join('\n')}</pre>
  <p style="margin:1rem 0 0;color:#7b81a0;font-size:.9rem">
    Supabase dashboard → Project Settings → API Keys.
  </p>
</div>`;

  return new NextResponse(html, {
    status: 503,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}

export async function proxy(request: NextRequest) {
  const missing = (
    [
      ['NEXT_PUBLIC_SUPABASE_URL', process.env.NEXT_PUBLIC_SUPABASE_URL],
      ['NEXT_PUBLIC_SUPABASE_ANON_KEY', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY],
    ] as const
  )
    .filter(([, value]) => !value)
    .map(([name]) => name);

  if (missing.length > 0) return setupRequiredResponse(missing);

  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
        },
      },
    },
  );

  // Touching getUser() is what performs the refresh — don't remove it.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  const isPublic = PUBLIC_PATHS.some((path) => pathname.startsWith(path));

  if (!user && !isPublic) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = '/login';
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (user && pathname === '/login') {
    const homeUrl = request.nextUrl.clone();
    homeUrl.pathname = '/dashboard';
    homeUrl.search = '';
    return NextResponse.redirect(homeUrl);
  }

  return response;
}

export const config = {
  // Everything except Next internals and static assets.
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)'],
};
