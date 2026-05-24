/**
 * @file src/lib/supabase/queries/habits.ts
 * All database query functions for the `habits` and `habit_entries` tables.
 *
 * Security contract: `userId` is always sourced from the verified server
 * session and applied as a filter or insert value — never from client input.
 */

import 'server-only';

import type { Habit, HabitEntry } from '@/types';
import type { CreateHabitInput } from '@/lib/validations';
import { createServerClient } from '@/lib/supabase/server';
import { assertNoError } from './_error';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Returns today's date as a "YYYY-MM-DD" string in UTC. */
function todayUTC(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Returns the date that was `daysAgo` days before today, as "YYYY-MM-DD" UTC.
 */
function daysAgoUTC(daysAgo: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

// ---------------------------------------------------------------------------
// Read operations
// ---------------------------------------------------------------------------

/**
 * Returns all habits belonging to `userId`, ordered by creation date ascending
 * so habits appear in the order the user created them.
 *
 * @param userId - The verified server-session user ID.
 * @returns      An array of Habit objects (may be empty).
 * @throws       APIError on database failure.
 */
export async function getHabits(userId: string): Promise<Habit[]> {
  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from('habits')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });

  assertNoError(error);
  return (data ?? []) as Habit[];
}

/**
 * Returns all habit_entries for `userId` for today's date (UTC).
 * Used by the dashboard to determine which habits have been checked in today.
 *
 * @param userId - The verified server-session user ID.
 * @returns      An array of HabitEntry objects for today (may be empty).
 * @throws       APIError on database failure.
 */
export async function getTodayEntries(userId: string): Promise<HabitEntry[]> {
  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from('habit_entries')
    .select('*')
    .eq('user_id', userId)
    .eq('entry_date', todayUTC());

  assertNoError(error);
  return (data ?? []) as HabitEntry[];
}

/**
 * Returns the last 28 days of habit_entries for a single habit,
 * ordered by entry_date ascending (oldest → newest) for calendar display.
 *
 * @param userId  - The verified server-session user ID.
 * @param habitId - The UUID of the habit to fetch entries for.
 * @returns       An array of HabitEntry objects (may be empty).
 * @throws        APIError on database failure.
 */
export async function getHabitCalendar(
  userId: string,
  habitId: string,
): Promise<HabitEntry[]> {
  const supabase = await createServerClient();

  const since = daysAgoUTC(27); // 28 days inclusive of today

  const { data, error } = await supabase
    .from('habit_entries')
    .select('*')
    .eq('user_id', userId)
    .eq('habit_id', habitId)
    .gte('entry_date', since)
    .order('entry_date', { ascending: true });

  assertNoError(error);
  return (data ?? []) as HabitEntry[];
}

// ---------------------------------------------------------------------------
// Write operations
// ---------------------------------------------------------------------------

/**
 * Creates a new habit for `userId`.
 * The `user_id` is always set server-side — never from `data`.
 *
 * @param userId - The verified server-session user ID.
 * @param data   - Validated CreateHabitInput from the Zod schema.
 * @returns      The newly created Habit with streak counts initialised to 0.
 * @throws       APIError on database failure.
 */
export async function createHabit(
  userId: string,
  data: CreateHabitInput,
): Promise<Habit> {
  const supabase = await createServerClient();

  const { data: habit, error } = await supabase
    .from('habits')
    .insert({
      user_id: userId, // always server-sourced
      name: data.name,
      icon: data.icon,
      target_days: data.target_days,
      current_streak: 0,
      longest_streak: 0,
    })
    .select()
    .single();

  assertNoError(error, 'Failed to create habit.');
  return habit as Habit;
}

/**
 * Records a habit check-in for today. Uses upsert so calling it twice on the
 * same day is idempotent. After upserting the entry, updates the habit's
 * current_streak and longest_streak.
 *
 * Streak logic (simple sequential-day algorithm):
 *   - Fetch yesterday's entry. If it is completed, increment current_streak.
 *   - Otherwise reset current_streak to 1 (today is the start of a new streak).
 *   - Update longest_streak if current_streak exceeds it.
 *
 * @param userId  - The verified server-session user ID.
 * @param habitId - The UUID of the habit to check in.
 * @returns       The upserted HabitEntry for today.
 * @throws        APIError on database failure.
 */
export async function checkinHabit(
  userId: string,
  habitId: string,
): Promise<HabitEntry> {
  const supabase = await createServerClient();
  const today = todayUTC();
  const yesterday = daysAgoUTC(1);

  // 1. Upsert today's entry as completed.
  const { data: entry, error: entryError } = await supabase
    .from('habit_entries')
    .upsert(
      {
        habit_id: habitId,
        user_id: userId,
        entry_date: today,
        completed: true,
      },
      { onConflict: 'habit_id,entry_date' },
    )
    .select()
    .single();

  assertNoError(entryError, 'Failed to record habit check-in.');

  // 2. Fetch yesterday's completed entry to determine streak continuity.
  const { data: yesterdayEntry } = await supabase
    .from('habit_entries')
    .select('completed')
    .eq('habit_id', habitId)
    .eq('user_id', userId)
    .eq('entry_date', yesterday)
    .maybeSingle();

  // 3. Fetch current habit to read existing streak values.
  const { data: habit, error: habitFetchError } = await supabase
    .from('habits')
    .select('current_streak, longest_streak')
    .eq('id', habitId)
    .eq('user_id', userId)
    .single();

  assertNoError(habitFetchError, 'Failed to fetch habit streak data.');

  const wasYesterdayCompleted = yesterdayEntry?.completed === true;
  const prevStreak = (habit as { current_streak: number }).current_streak ?? 0;
  const prevLongest = (habit as { longest_streak: number }).longest_streak ?? 0;

  const newStreak = wasYesterdayCompleted ? prevStreak + 1 : 1;
  const newLongest = Math.max(newStreak, prevLongest);

  // 4. Update streak counters on the habit row.
  const { error: streakError } = await supabase
    .from('habits')
    .update({ current_streak: newStreak, longest_streak: newLongest })
    .eq('id', habitId)
    .eq('user_id', userId);

  assertNoError(streakError, 'Failed to update habit streak.');

  return entry as HabitEntry;
}

/**
 * Permanently deletes a habit and its associated entries.
 * Verifies ownership via `user_id` filter.
 * NOTE: habit_entries should cascade-delete via FK constraint in the DB schema.
 *
 * @param userId  - The verified server-session user ID.
 * @param habitId - The UUID of the habit to delete.
 * @throws        APIError on database failure.
 */
export async function deleteHabit(userId: string, habitId: string): Promise<void> {
  const supabase = await createServerClient();

  const { error } = await supabase
    .from('habits')
    .delete()
    .eq('id', habitId)
    .eq('user_id', userId); // ownership check

  assertNoError(error, 'Failed to delete habit.');
}
