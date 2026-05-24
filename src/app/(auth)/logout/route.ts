/**
 * @file src/app/(auth)/logout/route.ts
 * POST-only route handler for signing out.
 *
 * Use a `<form method="POST" action="/logout">` to invoke this.
 * GET requests are explicitly rejected to prevent CSRF via link-click.
 */

import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest): Promise<NextResponse> {
  const supabase = await createServerClient();

  // Sign out on the Supabase side (invalidates the refresh token server-side).
  // The proxy will clear the session cookies on the next request since
  // getUser() will return null.
  await supabase.auth.signOut();

  // Build the redirect URL from the incoming request's origin so this works
  // in any environment (localhost, staging, production) without env-var hacks.
  const loginUrl = new URL('/login', request.url);

  // 303 See Other — the correct status for a POST-redirect-GET pattern.
  return NextResponse.redirect(loginUrl, { status: 303 });
}

/** Reject GET requests with a clear error. */
export function GET(): NextResponse {
  return NextResponse.json(
    { error: 'Method not allowed. Use POST /logout.' },
    { status: 405 },
  );
}
