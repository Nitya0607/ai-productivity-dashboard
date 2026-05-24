/**
 * @file src/lib/security/auth-guard.ts
 * Server-side authentication and ownership guards.
 *
 * These functions are the single point of auth enforcement for all Route
 * Handlers and Server Actions. They always call `getUser()` (not
 * `getSession()`) so the JWT is validated against Supabase Auth — a forged
 * cookie cannot bypass the check.
 *
 * Both functions throw a typed APIError on failure so callers can catch and
 * convert to a structured HTTP response via `src/lib/security/api-response.ts`.
 */

import 'server-only';

import type { User } from '@supabase/supabase-js';
import type { APIError } from '@/types';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

// ---------------------------------------------------------------------------
// Return type
// ---------------------------------------------------------------------------

/** The payload returned by a successful `requireAuth()` call. */
export interface AuthContext {
  /** Supabase user UUID sourced from the verified JWT. */
  userId: string;
  /** Full Supabase User object — contains email, metadata, etc. */
  user: User;
}

// ---------------------------------------------------------------------------
// requireAuth
// ---------------------------------------------------------------------------

/**
 * Verifies that the current request has a valid Supabase session.
 *
 * Calls `auth.getUser()` which contacts the Supabase Auth server to validate
 * the JWT — this cannot be spoofed by a forged cookie.
 *
 * @returns `AuthContext` with the verified `userId` and `user` object.
 * @throws  Typed `APIError` with code `'UNAUTHORIZED'` if no valid session exists.
 *
 * @example
 * ```ts
 * export async function GET() {
 *   const { userId } = await requireAuth()
 *   const tasks = await getTasks(userId)
 *   return success(tasks)
 * }
 * ```
 */
export async function requireAuth(): Promise<AuthContext> {
  const cookieStore = await cookies();
  const supabase = createServerClient(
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
            // Safe to ignore in Server Components
          }
        },
      },
    }
  );

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  console.log('requireAuth user:', user?.id ?? 'NO USER');

  if (error || !user) {
    const apiError: APIError = {
      code: 'UNAUTHORIZED',
      message: 'Authentication required. Please sign in.',
    };
    throw apiError;
  }

  return { userId: user.id, user };
}

// ---------------------------------------------------------------------------
// requireOwnership
// ---------------------------------------------------------------------------

/**
 * Asserts that the authenticated user owns the requested resource.
 *
 * Call after `requireAuth()` when you have fetched a resource and need to
 * confirm it belongs to the current user before returning or mutating it.
 *
 * @param userId         - The authenticated user's ID (from `requireAuth()`).
 * @param resourceUserId - The `user_id` field on the resource being accessed.
 * @throws Typed `APIError` with code `'FORBIDDEN'` if the IDs do not match.
 *
 * @example
 * ```ts
 * const { userId } = await requireAuth()
 * const task = await getTaskById(userId, taskId)
 * if (task) requireOwnership(userId, task.user_id)
 * ```
 */
export function requireOwnership(
  userId: string,
  resourceUserId: string,
): void {
  if (userId !== resourceUserId) {
    const apiError: APIError = {
      code: 'FORBIDDEN',
      message: 'You do not have permission to access this resource.',
    };
    throw apiError;
  }
}
