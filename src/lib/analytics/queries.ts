import 'server-only';

import { createServerClient } from '@/lib/supabase/server';
import { assertNoError } from '@/lib/supabase/queries/_error';
import { getAICallCount } from '@/lib/supabase/queries';
import type { MoodLabel } from '@/types';

// Helper to calculate days ago date string in YYYY-MM-DD
function daysAgoString(days: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().slice(0, 10);
}

/**
 * Returns task creation vs completion metrics for each day in the last `days` days.
 * 
 * @param userId - The verified server-session user ID.
 * @param days - Number of historical days to cover (default 30).
 */
export async function getTaskCompletionByDay(
  userId: string,
  days = 30
): Promise<{ date: string; completed: number; created: number }[]> {
  const since = new Date();
  since.setUTCDate(since.getUTCDate() - days);
  since.setUTCHours(0, 0, 0, 0);

  const supabase = await createServerClient();
  const { data: tasks, error } = await supabase
    .from('tasks')
    .select('created_at, completed_at')
    .eq('user_id', userId)
    .or(`created_at.gte.${since.toISOString()},completed_at.gte.${since.toISOString()}`);

  assertNoError(error, 'Failed to fetch task completion history.');

  // Initialize daily map for all dates in the range (oldest to newest)
  const map: Record<string, { date: string; completed: number; created: number }> = {};
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    map[dateStr] = { date: dateStr, completed: 0, created: 0 };
  }

  // Populate map with task creations and completions
  tasks?.forEach((t) => {
    const createdDate = t.created_at.slice(0, 10);
    if (map[createdDate]) {
      map[createdDate].created += 1;
    }
    if (t.completed_at) {
      const completedDate = t.completed_at.slice(0, 10);
      if (map[completedDate]) {
        map[completedDate].completed += 1;
      }
    }
  });

  return Object.values(map);
}

/**
 * Computes percentage of target weekdays completed in the last 30 days for each habit.
 * 
 * @param userId - The verified server-session user ID.
 */
export async function getHabitConsistency(
  userId: string
): Promise<{ habit_id: string; name: string; completion_rate: number; current_streak: number }[]> {
  const sinceDateStr = daysAgoString(29); // 30 days inclusive of today

  const supabase = await createServerClient();
  const { data: habits, error: habitsError } = await supabase
    .from('habits')
    .select('id, name, target_days, current_streak')
    .eq('user_id', userId);

  assertNoError(habitsError, 'Failed to fetch habits for consistency analysis.');

  if (!habits || habits.length === 0) {
    return [];
  }

  const { data: entries, error: entriesError } = await supabase
    .from('habit_entries')
    .select('habit_id, entry_date, completed')
    .eq('user_id', userId)
    .gte('entry_date', sinceDateStr)
    .eq('completed', true);

  assertNoError(entriesError, 'Failed to fetch habit completion logs.');

  const completedMap = new Set<string>();
  entries?.forEach((e) => {
    completedMap.add(`${e.habit_id}_${e.entry_date}`);
  });

  return habits.map((h) => {
    let targetDaysCount = 0;
    let completedTargetDaysCount = 0;

    // Evaluate target days and completions for the last 30 days
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setUTCDate(d.getUTCDate() - i);
      const dateStr = d.toISOString().slice(0, 10);

      // ISO weekday: 1 = Mon, ..., 7 = Sun (Date.getUTCDay(): 0 = Sun, 1 = Mon)
      let weekday = d.getUTCDay();
      if (weekday === 0) weekday = 7;

      if (h.target_days.includes(weekday)) {
        targetDaysCount++;
        if (completedMap.has(`${h.id}_${dateStr}`)) {
          completedTargetDaysCount++;
        }
      }
    }

    const completion_rate = targetDaysCount > 0
      ? Math.round((completedTargetDaysCount / targetDaysCount) * 100)
      : 0;

    return {
      habit_id: h.id,
      name: h.name,
      completion_rate,
      current_streak: h.current_streak || 0,
    };
  });
}

/**
 * Returns mood trend values for each day in the last `days` days.
 * 
 * @param userId - The verified server-session user ID.
 * @param days - Number of historical days to cover (default 14).
 */
export async function getMoodTrend(
  userId: string,
  days = 14
): Promise<{ date: string; mood: 'positive' | 'neutral' | 'negative' | null }[]> {
  const sinceDateStr = daysAgoString(days - 1);

  const supabase = await createServerClient();
  const { data: entries, error } = await supabase
    .from('journal_entries')
    .select('entry_date, mood')
    .eq('user_id', userId)
    .gte('entry_date', sinceDateStr);

  assertNoError(error, 'Failed to fetch journal entries for mood analysis.');

  const moodMap = new Map<string, MoodLabel>();
  entries?.forEach((e) => {
    if (e.mood) {
      moodMap.set(e.entry_date, e.mood as MoodLabel);
    }
  });

  const result: { date: string; mood: MoodLabel | null }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - i);
    const dateStr = d.toISOString().slice(0, 10);

    result.push({
      date: dateStr,
      mood: moodMap.get(dateStr) || null,
    });
  }

  return result;
}

/**
 * Returns word count trends of journal entries over the last `days` days.
 * 
 * @param userId - The verified server-session user ID.
 * @param days - Number of historical days to cover (default 14).
 */
export async function getJournalWordCounts(
  userId: string,
  days = 14
): Promise<{ date: string; word_count: number }[]> {
  const sinceDateStr = daysAgoString(days - 1);

  const supabase = await createServerClient();
  const { data: entries, error } = await supabase
    .from('journal_entries')
    .select('entry_date, word_count')
    .eq('user_id', userId)
    .gte('entry_date', sinceDateStr);

  assertNoError(error, 'Failed to fetch journal entries for word count analysis.');

  const wordMap = new Map<string, number>();
  entries?.forEach((e) => {
    wordMap.set(e.entry_date, e.word_count || 0);
  });

  const result: { date: string; word_count: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - i);
    const dateStr = d.toISOString().slice(0, 10);

    result.push({
      date: dateStr,
      word_count: wordMap.get(dateStr) || 0,
    });
  }

  return result;
}

/**
 * Computes a productivity score (0-100) based on tasks completed and habit consistencies.
 * 
 * @param userId - The verified server-session user ID.
 */
export async function getWeeklyProductivityScore(userId: string): Promise<number> {
  const since = new Date();
  since.setUTCDate(since.getUTCDate() - 6);
  since.setUTCHours(0, 0, 0, 0);

  const supabase = await createServerClient();

  // 1. Fetch completed tasks count for the last 7 days
  const { data: completedTasks, error: tasksError } = await supabase
    .from('tasks')
    .select('id')
    .eq('user_id', userId)
    .eq('status', 'completed')
    .gte('completed_at', since.toISOString());

  assertNoError(tasksError, 'Failed to fetch tasks for scoring.');

  const tasksCount = completedTasks?.length || 0;
  const tasks_score = Math.min((tasksCount / 7) * 50, 50);

  // 2. Fetch habits and habit entries in the last 7 days
  const { data: habits, error: habitsError } = await supabase
    .from('habits')
    .select('id, target_days')
    .eq('user_id', userId);

  assertNoError(habitsError, 'Failed to fetch habits for scoring.');

  const sinceDateStr = since.toISOString().slice(0, 10);
  const { data: entries, error: entriesError } = await supabase
    .from('habit_entries')
    .select('habit_id, entry_date, completed')
    .eq('user_id', userId)
    .gte('entry_date', sinceDateStr)
    .eq('completed', true);

  assertNoError(entriesError, 'Failed to fetch habit logs for scoring.');

  const completedMap = new Set<string>();
  entries?.forEach((e) => {
    completedMap.add(`${e.habit_id}_${e.entry_date}`);
  });

  let avgCompletionRate = 0;
  if (habits && habits.length > 0) {
    let totalRatesSum = 0;

    habits.forEach((h) => {
      let targetDaysCount = 0;
      let completedTargetDaysCount = 0;

      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setUTCDate(d.getUTCDate() - i);
        const dateStr = d.toISOString().slice(0, 10);

        let weekday = d.getUTCDay();
        if (weekday === 0) weekday = 7;

        if (h.target_days.includes(weekday)) {
          targetDaysCount++;
          if (completedMap.has(`${h.id}_${dateStr}`)) {
            completedTargetDaysCount++;
          }
        }
      }

      const rate = targetDaysCount > 0 ? completedTargetDaysCount / targetDaysCount : 0;
      totalRatesSum += rate;
    });

    avgCompletionRate = totalRatesSum / habits.length;
  }

  const habits_score = Math.min(avgCompletionRate * 50, 50);
  return Math.round(tasks_score + habits_score);
}

/**
 * Returns a high-level summary of tasks, streaks, moods, and quota limits.
 * 
 * @param userId - The verified server-session user ID.
 */
export async function getAnalyticsSummary(
  userId: string
): Promise<{
  tasks_this_week: number;
  best_streak: number;
  avg_mood: string;
  ai_calls_remaining: number;
}> {
  const since = new Date();
  since.setUTCDate(since.getUTCDate() - 6);
  since.setUTCHours(0, 0, 0, 0);

  const supabase = await createServerClient();

  // 1. Fetch completed tasks count for the last 7 days
  const { data: completedTasks, error: tasksError } = await supabase
    .from('tasks')
    .select('id')
    .eq('user_id', userId)
    .eq('status', 'completed')
    .gte('completed_at', since.toISOString());

  assertNoError(tasksError, 'Failed to fetch tasks for analytics summary.');
  const tasks_this_week = completedTasks?.length || 0;

  // 2. Fetch habits for best streak calculation
  const { data: habits, error: habitsError } = await supabase
    .from('habits')
    .select('longest_streak')
    .eq('user_id', userId);

  assertNoError(habitsError, 'Failed to fetch habits for analytics summary.');
  const best_streak = habits && habits.length > 0
    ? Math.max(...habits.map((h) => h.longest_streak || 0))
    : 0;

  // 3. Fetch journal moods to calculate average mood
  const sinceDateStr = since.toISOString().slice(0, 10);
  const { data: moodEntries, error: moodError } = await supabase
    .from('journal_entries')
    .select('mood')
    .eq('user_id', userId)
    .gte('entry_date', sinceDateStr);

  assertNoError(moodError, 'Failed to fetch mood entries for analytics summary.');

  const counts = { positive: 0, neutral: 0, negative: 0 };
  moodEntries?.forEach((e) => {
    if (e.mood && e.mood in counts) {
      counts[e.mood as MoodLabel]++;
    }
  });

  let avg_mood = 'neutral';
  if (counts.positive > 0 || counts.neutral > 0 || counts.negative > 0) {
    if (counts.positive >= counts.neutral && counts.positive >= counts.negative) {
      avg_mood = 'positive';
    } else if (counts.neutral >= counts.positive && counts.neutral >= counts.negative) {
      avg_mood = 'neutral';
    } else {
      avg_mood = 'negative';
    }
  }

  // 4. Fetch daily AI call count
  const aiCallsToday = await getAICallCount(userId);
  const ai_calls_remaining = Math.max(20 - aiCallsToday, 0);

  return {
    tasks_this_week,
    best_streak,
    avg_mood,
    ai_calls_remaining,
  };
}
