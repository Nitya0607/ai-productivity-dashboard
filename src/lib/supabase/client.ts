/**
 * @file src/lib/supabase/client.ts
 * Browser-side Supabase client factory.
 *
 * Import `createBrowserClient` from this module inside Client Components
 * ("use client"). Do NOT use this in Server Components, Route Handlers,
 * or Server Actions — use `createServerClient` from `./server` instead.
 *
 * The browser client reads/writes cookies via `document.cookie` automatically
 * (the @supabase/ssr default), keeping auth state in httpOnly cookies that
 * are synced with the server client in the proxy.
 */

import { createBrowserClient as createSSRBrowserClient } from '@supabase/ssr';

/**
 * Returns a Supabase client configured for browser (Client Component) use.
 *
 * Call this once per component — the client is lightweight and re-creation
 * is safe. For global state, wrap in a React context or Zustand store.
 *
 * @example
 * ```ts
 * 'use client'
 * import { createBrowserClient } from '@/lib/supabase/client'
 *
 * const supabase = createBrowserClient()
 * const { data } = await supabase.from('tasks').select('*')
 * ```
 */
export function createBrowserClient() {
  return createSSRBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
