/**
 * @file src/lib/supabase/queries/_error.ts
 * Internal helper for converting Supabase/PostgREST errors into typed APIError
 * objects. Not exported outside the queries folder — callers see only APIError.
 */

import type { APIError } from '@/types';

/**
 * Maps a PostgREST error code to a human-readable APIError code string.
 * Falls back to the raw PostgREST code when no mapping exists.
 */
function mapPostgRESTCode(code: string): string {
  // PostgREST RLS / permission errors
  if (code === 'PGRST301' || code === '42501') return 'FORBIDDEN';
  // Unique constraint violation
  if (code === '23505') return 'CONFLICT';
  // Not found (e.g. .single() on an empty result)
  if (code === 'PGRST116') return 'NOT_FOUND';
  // Foreign key violation
  if (code === '23503') return 'REFERENCE_ERROR';
  return code;
}

/**
 * Converts any Supabase/PostgREST error object into a typed APIError.
 * Safe to call even when `err` is null (returns a generic UNKNOWN error).
 */
export function toAPIError(
  err: { message?: string; code?: string; details?: string } | null | unknown,
  fallbackMessage = 'An unexpected database error occurred.',
): APIError {
  if (!err || typeof err !== 'object') {
    return { code: 'UNKNOWN', message: fallbackMessage };
  }

  const e = err as { message?: string; code?: string; details?: string };

  return {
    code: mapPostgRESTCode(e.code ?? 'UNKNOWN'),
    message: e.message ?? fallbackMessage,
    details: e.details,
  };
}

/**
 * Throws a typed APIError if the Supabase error is non-null.
 * Call after every Supabase query: `assertNoError(error)`.
 */
export function assertNoError(
  error: { message?: string; code?: string; details?: string } | null,
  fallbackMessage?: string,
): asserts error is null {
  if (error !== null) {
    throw toAPIError(error, fallbackMessage);
  }
}
