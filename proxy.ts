/**
 * @file proxy.ts  (formerly middleware.ts — renamed in Next.js 16)
 *
 * This proxy runs before every matched request. It is the single source of
 * truth for session state:
 *
 * 1. Refreshes the Supabase session (rotating access/refresh tokens into
 *    Set-Cookie headers on the response) so Server Components always see a
 *    valid session without an extra round-trip.
 * 2. Redirects unauthenticated visitors away from protected routes.
 * 3. Redirects authenticated users away from the /login and /signup pages.
 *
 * Auth is verified with `getUser()` (contacts the Supabase Auth server) rather
 * than `getSession()` (reads local cookies without verification) to prevent
 * forged session cookies from bypassing access control.
 */

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

/** Routes that logged-in users should never reach. */
const AUTH_ROUTES = ['/login', '/signup'];

/** Path prefix that always requires authentication. */
const PROTECTED_PREFIX = '/dashboard';

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Build the response object that we will eventually return. We pass the
  // request cookies via getAll/setAll so that any token-refresh cookies
  // Supabase writes are included in the outgoing response.
  let response = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          // Write the cookies on to the request so downstream Server
          // Components see the refreshed values.
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value);
          });
          // Rebuild the response with the updated request and attach each
          // Set-Cookie header plus any cache-control headers Supabase requires.
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
          Object.entries(headers).forEach(([key, value]) => {
            response.headers.set(key, value);
          });
        },
      },
    },
  );

  // IMPORTANT: call getUser() (not getSession()) — this validates the token
  // against the Supabase Auth server and cannot be spoofed via a forged cookie.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isAuthenticated = !!user;
  const isAuthRoute = AUTH_ROUTES.some((r) => pathname.startsWith(r));
  const isProtectedRoute = pathname.startsWith(PROTECTED_PREFIX);

  // Redirect unauthenticated users trying to reach protected routes.
  if (!isAuthenticated && isProtectedRoute) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirectTo', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Redirect authenticated users away from auth pages (they're already in).
  if (isAuthenticated && isAuthRoute) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Run on all paths EXCEPT:
     * - _next/static  (Webpack/Turbopack bundles)
     * - _next/image   (Next.js image optimisation)
     * - favicon.ico   (browser icon request)
     * - api/health    (uptime-check endpoint — no auth needed)
     * - public assets (anything with a file extension in /public)
     */
    '/((?!_next/static|_next/image|favicon\\.ico|api/health|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?)$).*)',
  ],
};
