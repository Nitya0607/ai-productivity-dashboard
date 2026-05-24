/**
 * @file src/lib/supabase/server.ts
 * Server-side Supabase client factories.
 *
 * - `createServerClient` — use in Server Components, Server Actions,
 *   Route Handlers. Reads/writes cookies via next/headers.
 * - `createServiceClient` — use only in trusted server contexts that need
 *   to bypass Row Level Security (e.g. cron jobs, admin operations).
 *   Protected by 'server-only' — importing this in a Client Component
 *   will throw a build-time error.
 *
 * Per the @supabase/ssr docs, a new client must be created for every
 * request — never share a client across requests.
 */

import 'server-only';

import { createServerClient as createSSRServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';

// ---------------------------------------------------------------------------
// Standard server client (anon key, honours RLS)
// ---------------------------------------------------------------------------

/**
 * Returns a Supabase client bound to the current request's cookie store.
 *
 * Uses `getAll` + `setAll` (the non-deprecated @supabase/ssr API) so that
 * cookie chunking state changes are handled correctly.
 *
 * `setAll` is intentionally omitted here because Server Components and
 * Server Actions cannot reliably set response cookies — that is handled
 * exclusively in the proxy (see `proxy.ts`). If a token refresh is needed
 * the proxy will have already refreshed it before this code runs.
 *
 * @example
 * ```ts
 * import { createServerClient } from '@/lib/supabase/server'
 *
 * export default async function Page() {
 *   const supabase = await createServerClient()
 *   const { data: { user } } = await supabase.auth.getUser()
 * }
 * ```
 */
export async function createServerClient() {
  const cookieStore = await cookies();

  return createSSRServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Called from Server Component — safe to ignore
          }
        },
      },
    },
  );
}

// Export createServerSupabaseClient alias to satisfy requirement
export const createServerSupabaseClient = createServerClient;

// ---------------------------------------------------------------------------
// Service client (service role key, bypasses RLS)
// ---------------------------------------------------------------------------

/**
 * Returns a Supabase client authenticated with the service role key.
 *
 * ⚠️  WARNING: This client bypasses ALL Row Level Security policies.
 * Use it only for trusted server-side operations such as:
 * - Admin user management
 * - Cron / background jobs
 * - Creating the user profile record after signup
 *
 * Never expose this client to the browser or pass it to Client Components.
 * The `server-only` import at the top of this file prevents accidental
 * client-side usage at build time.
 */
export function createServiceClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        // Disable session persistence — this client is per-request, not
        // shared across users. We never want it to cache a session.
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    },
  );
}
