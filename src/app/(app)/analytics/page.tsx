import React from 'react';
import { redirect } from 'next/navigation';
import { requireAuth } from '@/lib/security';
import {
  getWeeklyProductivityScore,
  getAnalyticsSummary,
  getTaskCompletionByDay,
  getHabitConsistency,
  getMoodTrend,
  getJournalWordCounts,
} from '@/lib/analytics/queries';
import AnalyticsDashboard from '@/components/analytics/AnalyticsDashboard';

/**
 * Analytics Server Component Page.
 * Authenticates user and fetches productivity indicators in parallel.
 */
export default async function AnalyticsPage() {
  let auth;
  try {
    auth = await requireAuth();
  } catch {
    redirect('/login');
  }

  const { userId } = auth;

  // Run all analytics calculations in parallel to speed up load times
  const [
    weeklyScore,
    summary,
    taskCompletion,
    habitConsistency,
    moodTrend,
    wordCounts,
  ] = await Promise.all([
    getWeeklyProductivityScore(userId),
    getAnalyticsSummary(userId),
    getTaskCompletionByDay(userId, 30),
    getHabitConsistency(userId),
    getMoodTrend(userId, 14),
    getJournalWordCounts(userId, 14),
  ]);

  return (
    <div className="space-y-6">
      {/* Visual Header */}
      <div>
        <h1 className="text-[20px] font-medium text-slate-900 tracking-tight leading-none">
          Analytics
        </h1>
        <p className="text-[14px] text-slate-500 mt-1.5 font-normal">
          Your productivity over time
        </p>
      </div>

      {/* Main Interactive Charts Canvas */}
      <AnalyticsDashboard
        weeklyScore={weeklyScore}
        summary={summary}
        taskCompletion={taskCompletion}
        habitConsistency={habitConsistency}
        moodTrend={moodTrend}
        wordCounts={wordCounts}
      />
    </div>
  );
}
