'use client';

/**
 * @file src/hooks/useAuth.ts
 * React hook that subscribes to Supabase auth state changes on the client.
 *
 * Returns the current user, session, loading state, and a signOut helper.
 * The hook re-renders the consuming component whenever the auth state changes
 * (login, logout, token refresh).
 *
 * ⚠️  For authorization decisions in Server Components, use
 * `createServerClient` + `supabase.auth.getUser()` instead of this hook.
 * Client-side auth state is for UI purposes only (e.g., showing user name).
 */

import { useEffect, useState, useCallback } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { createBrowserClient } from '@/lib/supabase/client';

export interface AuthState {
  /** The currently authenticated user, or null if not signed in. */
  user: User | null;
  /** The active Supabase session containing access/refresh tokens. */
  session: Session | null;
  /**
   * True while the initial auth state is being loaded from cookies.
   * Show skeleton UI during this window to prevent a flash of unauthenticated
   * content.
   */
  loading: boolean;
  /**
   * Signs the current user out via the browser client.
   * Navigates to /login via the POST /logout route for a clean server-side
   * session teardown. Call this instead of invoking Supabase directly so that
   * server-side session cookies are properly cleared.
   */
  signOut: () => Promise<void>;
}

/**
 * Subscribes to Supabase auth state changes for UI rendering.
 *
 * @example
 * ```tsx
 * 'use client'
 * import { useAuth } from '@/hooks/useAuth'
 *
 * export function UserMenu() {
 *   const { user, loading, signOut } = useAuth()
 *   if (loading) return <Skeleton />
 *   if (!user) return null
 *   return <button onClick={signOut}>{user.email}</button>
 * }
 * ```
 */
export function useAuth(): AuthState {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createBrowserClient();

    // Load initial session from cookies synchronously where possible.
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Subscribe to future auth state changes (login, logout, token refresh).
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signOut = useCallback(async () => {
    // POST to the server route so httpOnly session cookies are cleared
    // server-side. A client-only signOut() would leave the cookies intact.
    await fetch('/logout', { method: 'POST' });
    // The server will 303-redirect to /login; follow it via navigation.
    window.location.href = '/login';
  }, []);

  return { user, session, loading, signOut };
}
