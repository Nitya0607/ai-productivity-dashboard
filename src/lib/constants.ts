/**
 * @file src/lib/constants.ts
 * Application-wide constants and label maps.
 * Import from here rather than scattering magic values through the codebase.
 */

import type { TaskPriority, MoodLabel } from '@/types';

// ---------------------------------------------------------------------------
// Task constants
// ---------------------------------------------------------------------------

/**
 * Human-readable labels for each TaskPriority level.
 * Used in select inputs, badges, and filter chips.
 */
export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  urgent: 'Urgent',
} as const;

/**
 * Maximum number of characters allowed in a task title.
 * Enforced by Zod schema and displayed as a live counter in the UI.
 */
export const MAX_TASK_TITLE_CHARS = 280 as const;

// ---------------------------------------------------------------------------
// Journal constants
// ---------------------------------------------------------------------------

/**
 * Human-readable labels for each MoodLabel value.
 * Used in mood selector buttons and analytics charts.
 */
export const MOOD_LABELS: Record<NonNullable<MoodLabel>, string> = {
  positive: 'Positive',
  neutral: 'Neutral',
  negative: 'Negative',
} as const;

/**
 * Maximum number of characters allowed in a journal entry.
 * Enforced by Zod schema and the journal textarea component.
 */
export const MAX_JOURNAL_CHARS = 10_000 as const;

// ---------------------------------------------------------------------------
// AI constants
// ---------------------------------------------------------------------------

/**
 * Maximum number of AI-assisted actions (briefs, reflections) a user
 * can trigger per calendar day. Enforced server-side via rate-limit middleware.
 */
export const AI_DAILY_LIMIT = 20 as const;
