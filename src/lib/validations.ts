/**
 * @file src/lib/validations.ts
 * Zod v4 validation schemas for all user-submitted data.
 * These schemas are shared between Server Actions and API route handlers.
 */

import { z } from 'zod';
import { MAX_TASK_TITLE_CHARS, MAX_JOURNAL_CHARS } from './constants';

// ---------------------------------------------------------------------------
// Reusable field definitions
// ---------------------------------------------------------------------------

/** Non-empty string trimmed of surrounding whitespace. */
const nonEmptyString = z.string().trim().min(1, 'This field is required');

/** ISO-8601 date string (YYYY-MM-DD), validated by coercing to Date. */
const isoDateString = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be a valid date in YYYY-MM-DD format');

// ---------------------------------------------------------------------------
// Task schemas
// ---------------------------------------------------------------------------

/**
 * Schema for creating a new task.
 * All required fields must be present; optional fields default to sensible values.
 */
export const createTaskSchema = z.object({
  title: nonEmptyString.max(
    MAX_TASK_TITLE_CHARS,
    `Title must be ${MAX_TASK_TITLE_CHARS} characters or fewer`,
  ),
  description: z.string().trim().max(5_000).nullable().optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
  due_date: isoDateString.nullable().optional(),
});

/** TypeScript type inferred from createTaskSchema. */
export type CreateTaskInput = z.infer<typeof createTaskSchema>;

/**
 * Schema for updating an existing task.
 * All fields are optional so callers can send only changed fields (PATCH semantics).
 */
export const updateTaskSchema = z.object({
  title: nonEmptyString
    .max(
      MAX_TASK_TITLE_CHARS,
      `Title must be ${MAX_TASK_TITLE_CHARS} characters or fewer`,
    )
    .optional(),
  description: z.string().trim().max(5_000).nullable().optional(),
  status: z.enum(['open', 'completed', 'archived']).optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
  due_date: isoDateString.nullable().optional(),
});

/** TypeScript type inferred from updateTaskSchema. */
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;

// ---------------------------------------------------------------------------
// Habit schemas
// ---------------------------------------------------------------------------

/**
 * Schema for creating a new habit.
 * `target_days` uses ISO weekday numbers (1 = Monday … 7 = Sunday).
 */
export const createHabitSchema = z.object({
  name: nonEmptyString.max(100, 'Habit name must be 100 characters or fewer'),
  icon: z.string().trim().min(1, 'Please select an icon').max(10),
  target_days: z
    .array(z.number().int().min(1).max(7))
    .min(1, 'Select at least one target day')
    .max(7),
});

/** TypeScript type inferred from createHabitSchema. */
export type CreateHabitInput = z.infer<typeof createHabitSchema>;

// ---------------------------------------------------------------------------
// Journal schemas
// ---------------------------------------------------------------------------

/**
 * Schema for saving or updating a journal entry.
 * `entry_date` defaults to today if omitted.
 */
export const journalEntrySchema = z.object({
  entry_date: isoDateString.optional(),
  content: z
    .string()
    .trim()
    .min(1, 'Journal entry cannot be empty')
    .max(
      MAX_JOURNAL_CHARS,
      `Entry must be ${MAX_JOURNAL_CHARS.toLocaleString()} characters or fewer`,
    ),
  mood: z.enum(['positive', 'neutral', 'negative']).nullable().optional(),
});

/** TypeScript type inferred from journalEntrySchema. */
export type JournalEntryInput = z.infer<typeof journalEntrySchema>;
