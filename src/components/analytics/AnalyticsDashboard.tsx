'use client';

import React from 'react';
import StatCard from '@/components/ui/StatCard';
import WeeklyScore from './WeeklyScore';
import TaskCompletionChart from './TaskCompletionChart';
import HabitConsistencyChart from './HabitConsistencyChart';
import MoodCalendar from './MoodCalendar';
import ExportReportButton from './ExportReportButton';

interface AnalyticsSummary {
  tasks_this_week: number;
  best_streak: number;
  avg_mood: string;
  ai_calls_remaining: number;
}

interface AnalyticsDashboardProps {
  weeklyScore: number;
  summary: AnalyticsSummary;
  taskCompletion: { date: string; completed: number; created: number }[];
  habitConsistency: { habit_id: string; name: string; completion_rate: number; current_streak: number }[];
  moodTrend: { date: string; mood: 'positive' | 'neutral' | 'negative' | null }[];
  wordCounts: { date: string; word_count: number }[];
}

export default function AnalyticsDashboard({
  weeklyScore,
  summary,
  taskCompletion,
  habitConsistency,
  moodTrend,
}: AnalyticsDashboardProps) {
  const formattedMood = summary.avg_mood
    ? summary.avg_mood.charAt(0).toUpperCase() + summary.avg_mood.slice(1)
    : 'None';

  return (
    <div className="space-y-6">
      {/* 4 Top Summary Indicators */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Weekly Score"
          value={weeklyScore}
        />
        <StatCard
          label="Tasks Completed"
          value={summary.tasks_this_week}
        />
        <StatCard
          label="Best Habit Streak"
          value={`${summary.best_streak} days`}
        />
        <StatCard
          label="Average Mood"
          value={formattedMood}
        />
      </div>

      {/* Main Grid: Weekly Score & Task Line Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col: Weekly Score breakdown & plain text export */}
        <div className="space-y-6 lg:col-span-1">
          <WeeklyScore score={weeklyScore} />
          
          <div className="border border-slate-200 p-5 rounded-[6px] bg-white flex flex-col justify-between space-y-4">
            <div>
              <p className="text-[13px] font-medium text-slate-900">Weekly Summary Report</p>
              <p className="text-[11px] text-slate-500 mt-1 leading-normal">
                Download a clean, plain-text report summarizing your productivity scores, task counts, and streaks.
              </p>
            </div>
            
            <ExportReportButton
              score={weeklyScore}
              tasksCount={summary.tasks_this_week}
              bestStreak={summary.best_streak}
              avgMood={summary.avg_mood}
            />
          </div>
        </div>

        {/* Right Col: Tasks Completed vs Created Line Graph */}
        <div className="lg:col-span-2">
          <TaskCompletionChart data={taskCompletion} />
        </div>
      </div>

      {/* Secondary Grid: Habits Consistency Bar Chart & Mood SVG Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col: Habit Completion Percentages */}
        <div className="lg:col-span-2">
          <HabitConsistencyChart data={habitConsistency} />
        </div>

        {/* Right Col: SVG Mood Grid */}
        <div className="lg:col-span-1">
          <div className="border border-slate-200 p-5 rounded-[6px] bg-white flex flex-col h-full justify-between space-y-4">
            <div className="space-y-1">
              <h2 className="text-[13px] font-medium text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2">
                14-Day Mood Calendar
              </h2>
              <p className="text-[11px] text-slate-500 leading-normal">
                A daily map representing the sentiment scores of your written journal entries. Hover over any node to view daily details.
              </p>
            </div>

            <div className="flex-1 flex items-center justify-center py-4">
              <MoodCalendar data={moodTrend} />
            </div>

            <div className="flex items-center justify-start space-x-4 border-t border-slate-100 pt-3.5 text-[10px] text-slate-500 font-medium select-none">
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0" />
                <span>Positive</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300 shrink-0" />
                <span>Neutral</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shrink-0" />
                <span>Negative</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-100 shrink-0 border border-slate-200" />
                <span>None</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
