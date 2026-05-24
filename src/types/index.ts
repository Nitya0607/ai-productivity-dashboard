/**
 * @file src/types/index.ts
 * Central type definitions for the AI Productivity Dashboard.
 * All domain interfaces are exported from this single entry point.
 */

// ---------------------------------------------------------------------------
// Auth / Profile
// ---------------------------------------------------------------------------

/** Represents a Supabase authenticated user's core identity. */
export interface User {
  id: string;
  email: string;
  created_at: string;
}

/**
 * Extended profile record stored in the `profiles` table.
 * One-to-one with the auth User.
 */
export interface Profile {
  id: string;
  /** Foreign key referencing auth.users.id */
  user_id: string;
  /** Display name shown in the UI */
  display_name: string | null;
  /** URL to the user's avatar image */
  avatar_url: string | null;
  /** Timezone string, e.g. "America/New_York" */
  timezone: string;
  created_at: string;
  updated_at: string;
}

// ---------------------------------------------------------------------------
// Tasks
// ---------------------------------------------------------------------------

/** Lifecycle state of a task. */
export type TaskStatus = 'open' | 'completed' | 'archived';

/** Urgency level used to sort and highlight tasks. */
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

/**
 * A single actionable task owned by a user.
 * Maps to the `tasks` database table.
 */
export interface Task {
  id: string;
  /** Foreign key referencing the owning user. */
  user_id: string;
  /** Short headline for the task. Max 280 chars. */
  title: string;
  /** Optional longer description or notes. */
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  /** ISO-8601 date string for when the task is due. */
  due_date: string | null;
  /** ISO-8601 timestamp set when status transitions to 'completed'. */
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

// ---------------------------------------------------------------------------
// Habits
// ---------------------------------------------------------------------------

/**
 * A recurring habit the user wants to track.
 * Maps to the `habits` database table.
 */
export interface Habit {
  id: string;
  /** Foreign key referencing the owning user. */
  user_id: string;
  /** Human-readable name of the habit, e.g. "Morning Run". */
  name: string;
  /**
   * Emoji or icon identifier for the habit.
   * Stored as a string (e.g. "🏃" or a Lucide icon name).
   */
  icon: string;
  /**
   * Days of the week the habit should be performed.
   * Uses ISO weekday numbers: 1 = Monday … 7 = Sunday.
   */
  target_days: number[];
  /** Number of consecutive target days the habit has been completed. */
  current_streak: number;
  /** All-time best consecutive streak. */
  longest_streak: number;
  created_at: string;
}

/**
 * A single completion record for a Habit on a given calendar date.
 * Maps to the `habit_entries` database table.
 */
export interface HabitEntry {
  id: string;
  /** Foreign key referencing the parent Habit. */
  habit_id: string;
  /** Foreign key referencing the owning user (denormalised for RLS). */
  user_id: string;
  /** Calendar date of the entry, stored as "YYYY-MM-DD". */
  entry_date: string;
  /** Whether the habit was completed on this date. */
  completed: boolean;
  created_at: string;
}

// ---------------------------------------------------------------------------
// Journal
// ---------------------------------------------------------------------------

/** Subjective mood classification for a journal entry. */
export type MoodLabel = 'positive' | 'neutral' | 'negative';

/**
 * A daily journal entry written by the user.
 * Maps to the `journal_entries` database table.
 */
export interface JournalEntry {
  id: string;
  /** Foreign key referencing the owning user. */
  user_id: string;
  /** Calendar date of the entry, stored as "YYYY-MM-DD". */
  entry_date: string;
  /** Full journal text, up to MAX_JOURNAL_CHARS characters. */
  content: string;
  /** User-selected or AI-inferred mood for the entry. */
  mood: MoodLabel | null;
  /**
   * AI-generated reflection or summary of the journal entry.
   * Populated asynchronously after submission.
   */
  ai_reflection: string | null;
  /** Number of words in `content`, computed on save. */
  word_count: number;
  created_at: string;
  updated_at: string;
}

// ---------------------------------------------------------------------------
// AI Brief
// ---------------------------------------------------------------------------

/**
 * A daily AI-generated productivity brief for the user.
 * Contains a summary of tasks, habits, and journal insights.
 * Maps to the `ai_briefs` database table.
 */
export interface AIBrief {
  id: string;
  /** Foreign key referencing the owning user. */
  user_id: string;
  /** Calendar date the brief covers, stored as "YYYY-MM-DD". */
  brief_date: string;
  /** Markdown-formatted brief content generated by Gemini. */
  content: string;
  /** ISO-8601 timestamp when this brief was generated. */
  generated_at: string;
}

// ---------------------------------------------------------------------------
// API Utilities
// ---------------------------------------------------------------------------

/**
 * Structured error returned by API route handlers.
 * Follows a consistent shape for client-side error handling.
 */
export interface APIError {
  /** Machine-readable error code, e.g. "UNAUTHORIZED", "NOT_FOUND". */
  code: string;
  /** Human-readable error message safe to display to users. */
  message: string;
  /** Optional additional context or validation details. */
  details?: unknown;
}

/**
 * Generic wrapper for all API responses.
 * Either `data` or `error` will be present, never both.
 *
 * @template T - The shape of the success payload.
 */
export interface APIResponse<T> {
  data?: T;
  error?: APIError;
}
