/**
 * @file src/lib/supabase/queries/audit.ts
 * Write-only audit logging via the service client.
 *
 * Design principles:
 * - Uses `createServiceClient()` (bypasses RLS) so audit writes always succeed
 *   even if the user's session has just expired.
 * - NEVER logs PII or sensitive content — only action type, resource kind,
 *   and resource ID. Journal text, task titles, habit names are never stored.
 * - Errors are caught and silently suppressed: an audit failure must never
 *   propagate up and break the user-facing flow.
 */

import 'server-only';

import { createServiceClient } from '@/lib/supabase/server';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/**
 * Supported resource type strings for the audit log.
 * Kept as a union rather than an enum to avoid importing a runtime value
 * into files that only need the type.
 */
export type AuditResourceType =
  | 'task'
  | 'habit'
  | 'habit_entry'
  | 'journal_entry'
  | 'ai_brief'
  | 'profile'
  | 'session';

// ---------------------------------------------------------------------------
// logAction
// ---------------------------------------------------------------------------

/**
 * Appends a single row to the `audit_log` table describing an action taken
 * by `userId`.
 *
 * Safety guarantees:
 * - Only `action`, `resource_type`, and `resource_id` are recorded — never
 *   any content from tasks, journal entries, or other sensitive fields.
 * - All errors are swallowed so audit failures never break the main flow.
 * - Uses the service client so the write cannot be blocked by RLS.
 *
 * @param userId       - The verified server-session user ID.
 * @param action       - A short past-tense action string, e.g. "task.created".
 * @param resourceType - Optional resource kind, e.g. "task".
 * @param resourceId   - Optional resource UUID to correlate log entries.
 *
 * @example
 * ```ts
 * await logAction(userId, 'task.completed', 'task', task.id)
 * await logAction(userId, 'ai_brief.generated')
 * await logAction(userId, 'session.signed_out')
 * ```
 */
export async function logAction(
  userId: string,
  action: string,
  resourceType?: AuditResourceType,
  resourceId?: string,
): Promise<void> {
  try {
    const supabase = createServiceClient();

    await supabase.from('audit_log').insert({
      user_id: userId,
      action,
      resource_type: resourceType ?? null,
      resource_id: resourceId ?? null,
      // `created_at` is set by the database DEFAULT (now()).
    });

    // We intentionally ignore both `data` and `error` here. An audit log
    // write failing (e.g. table doesn't exist yet in dev) must not surface
    // to the user.
  } catch {
    // Silently suppress all errors — audit failure is non-fatal by design.
  }
}
