/**
 * @file src/lib/security/api-response.ts
 * Typed factory functions for consistent JSON API responses.
 *
 * All Route Handlers return responses through these helpers so the client
 * always receives a predictable `{ data }` or `{ error }` envelope.
 *
 * NEVER include sensitive values (service role key, raw DB errors, stack
 * traces) in error responses returned to the client.
 */

import { NextResponse } from 'next/server';
import type { APIResponse } from '@/types';

// ---------------------------------------------------------------------------
// Standard error code constants
// ---------------------------------------------------------------------------

/** Canonical error codes used in all API responses. */
export const ErrorCodes = {
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  RATE_LIMITED: 'RATE_LIMITED',
  AI_ERROR: 'AI_ERROR',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
} as const;

/** Union type of all valid error code strings. */
export type ErrorCode = (typeof ErrorCodes)[keyof typeof ErrorCodes];

// ---------------------------------------------------------------------------
// HTTP status defaults per error code
// ---------------------------------------------------------------------------

/** Default HTTP status codes for each error code. */
const DEFAULT_STATUS: Record<string, number> = {
  [ErrorCodes.UNAUTHORIZED]: 401,
  [ErrorCodes.FORBIDDEN]: 403,
  [ErrorCodes.NOT_FOUND]: 404,
  [ErrorCodes.VALIDATION_ERROR]: 422,
  [ErrorCodes.RATE_LIMITED]: 429,
  [ErrorCodes.AI_ERROR]: 502,
  [ErrorCodes.INTERNAL_ERROR]: 500,
};

// ---------------------------------------------------------------------------
// Response helpers
// ---------------------------------------------------------------------------

/**
 * Returns a successful JSON response wrapped in `{ data }`.
 *
 * @param data   - The response payload. Any JSON-serialisable value.
 * @param status - HTTP status code. Defaults to 200. Use 201 for created resources.
 * @returns      A `NextResponse` with `Content-Type: application/json`.
 *
 * @example
 * ```ts
 * return success(tasks)         // 200
 * return success(task, 201)     // 201 Created
 * ```
 */
export function success<T>(data: T, status = 200): NextResponse<APIResponse<T>> {
  return NextResponse.json({ data }, { status });
}

/**
 * Returns a structured error JSON response wrapped in `{ error }`.
 *
 * @param code    - Machine-readable error code string (use `ErrorCodes.*`).
 * @param message - Human-readable message safe to display to users.
 * @param status  - HTTP status code. Defaults to the standard for `code` or 500.
 * @param details - Optional extra context (validation issues, etc.).
 * @returns       A `NextResponse` with `Content-Type: application/json`.
 *
 * @example
 * ```ts
 * return error(ErrorCodes.NOT_FOUND, 'Task not found.', 404)
 * return error(ErrorCodes.VALIDATION_ERROR, 'Invalid input.', 422, fieldErrors)
 * ```
 */
export function error(
  code: string,
  message: string,
  status?: number,
  details?: unknown,
): NextResponse<APIResponse<never>> {
  const httpStatus = status ?? DEFAULT_STATUS[code] ?? 500;

  return NextResponse.json(
    {
      error: {
        code,
        message,
        ...(details !== undefined ? { details } : {}),
      },
    },
    { status: httpStatus },
  );
}

// ---------------------------------------------------------------------------
// Error-to-response converter
// ---------------------------------------------------------------------------

/**
 * Converts a caught error value into a structured `NextResponse`.
 *
 * Handles three cases:
 * 1. Typed `APIError` objects thrown by auth guards, rate limiter, or query
 *    layer — mapped to their corresponding status code.
 * 2. `Error` instances — returned as INTERNAL_ERROR without exposing details.
 * 3. Unknown values — returned as a generic INTERNAL_ERROR.
 *
 * @param err - The caught error value (unknown type from a catch block).
 * @returns   A `NextResponse` with an appropriate status code.
 *
 * @example
 * ```ts
 * try {
 *   const { userId } = await requireAuth()
 *   // ...
 * } catch (err) {
 *   return fromError(err)
 * }
 * ```
 */
export function fromError(err: unknown): NextResponse<APIResponse<never>> {
  // Typed APIError thrown by auth guards, rate limiter, queries, etc.
  if (isAPIError(err)) {
    return error(err.code, err.message, DEFAULT_STATUS[err.code]);
  }

  // Standard JS Error — never expose the raw message (may contain internals).
  if (err instanceof Error) {
    return error(
      ErrorCodes.INTERNAL_ERROR,
      'An unexpected error occurred. Please try again.',
      500,
    );
  }

  return error(
    ErrorCodes.INTERNAL_ERROR,
    'An unexpected error occurred. Please try again.',
    500,
  );
}

// ---------------------------------------------------------------------------
// Type guard
// ---------------------------------------------------------------------------

/** Narrows an unknown caught value to a typed APIError shape. */
function isAPIError(
  err: unknown,
): err is { code: string; message: string; details?: unknown } {
  return (
    typeof err === 'object' &&
    err !== null &&
    typeof (err as Record<string, unknown>).code === 'string' &&
    typeof (err as Record<string, unknown>).message === 'string'
  );
}
