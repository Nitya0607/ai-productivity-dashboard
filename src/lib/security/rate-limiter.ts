/**
 * @file src/lib/security/rate-limiter.ts
 * Server-side AI call rate limiting.
 *
 * Enforces a daily per-user cap on Gemini API calls. The cap is stored in
 * `profiles.ai_calls_today` and reset each calendar day in the user's timezone.
 *
 * This module is the ONLY place that reads `AI_DAILY_CALL_LIMIT` — always
 * import from here rather than reading `process.env` directly in route handlers.
 *
 * Rate-limit enforcement flow:
 *  1. Reset the counter if the last reset was on a previous day.
 *  2. Read the current count.
 *  3. Throw RATE_LIMITED if count >= limit.
 *  4. Caller invokes the AI API.
 *  5. Caller calls `incrementAICallCount()` after a successful AI call.
 */

import 'server-only';

import type { APIError } from '@/types';
import {
  resetAICallCountIfNeeded,
  getAICallCount,
} from '@/lib/supabase/queries/ai';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/**
 * Maximum number of AI API calls a single user can make per calendar day.
 * Reads from `AI_DAILY_CALL_LIMIT` env var; falls back to 20.
 * The env var must be a valid integer string — non-numeric values fall back.
 */
function getAIDailyLimit(): number {
  const raw = process.env.AI_DAILY_CALL_LIMIT;
  if (raw === undefined) return 20;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 20;
}

// ---------------------------------------------------------------------------
// checkAIRateLimit
// ---------------------------------------------------------------------------

/**
 * Enforces the daily AI call rate limit for a user.
 *
 * Must be called at the start of every Route Handler or Server Action that
 * triggers a Gemini API call. If the user has reached their daily limit,
 * an `APIError` with code `'RATE_LIMITED'` is thrown and the AI call should
 * not proceed.
 *
 * The function:
 * 1. Resets `ai_calls_today` to 0 if the last reset was on a previous day
 *    (in the user's stored timezone — defaults to UTC if not set).
 * 2. Reads the current call count.
 * 3. Throws `RATE_LIMITED` if `count >= limit`.
 *
 * @param userId   - The verified server-session user ID.
 * @param timezone - The user's IANA timezone string (e.g. "Asia/Kolkata").
 *                   Used to determine the rollover boundary. Defaults to "UTC".
 * @throws         Typed `APIError` with code `'RATE_LIMITED'` when limit exceeded.
 *
 * @example
 * ```ts
 * export async function POST(request: NextRequest) {
 *   try {
 *     const { userId } = await requireAuth()
 *     await checkAIRateLimit(userId, userProfile.timezone)
 *
 *     // Safe to call Gemini here.
 *     const brief = await generateBrief(userId)
 *     await incrementAICallCount(userId)
 *     return success(brief, 201)
 *   } catch (err) {
 *     return fromError(err)
 *   }
 * }
 * ```
 */
export async function checkAIRateLimit(
  userId: string,
  timezone = 'UTC',
): Promise<void> {
  const limit = getAIDailyLimit();

  // Step 1: Reset counter if the day has rolled over.
  await resetAICallCountIfNeeded(userId, timezone);

  // Step 2: Read the current daily call count.
  const count = await getAICallCount(userId);

  // Step 3: Throw if limit is reached.
  if (count >= limit) {
    const apiError: APIError = {
      code: 'RATE_LIMITED',
      message: `Daily AI limit reached. Resets tomorrow. (${count}/${limit} calls used)`,
      details: { count, limit },
    };
    throw apiError;
  }
}
