import React from 'react';
import { redirect } from 'next/navigation';
import { requireAuth } from '@/lib/security';
import { getHabits, getTodayEntries, getHabitCalendar } from '@/lib/supabase/queries';
import HabitRow from '@/components/habits/HabitRow';
import AddHabitBlock from '@/components/habits/AddHabitBlock';

/**
 * Habits Tracking View.
 * Displays today's checklist and a 28-day historical heatmap grid for each habit.
 */
export default async function HabitsPage() {
  let auth;
  try {
    auth = await requireAuth();
  } catch {
    redirect('/login');
  }

  const { userId } = auth;

  // Parallel fetch of base habit list and today's completions
  const [allHabits, todayEntries] = await Promise.all([
    getHabits(userId),
    getTodayEntries(userId),
  ]);

  // Construct standard date array representing the last 28 days (oldest first)
  const last28Dates = Array.from({ length: 28 }, (_, i) => {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - (27 - i));
    return d.toISOString().slice(0, 10);
  });

  // Parallel fetch of 28-day calendar tables for each habit
  const habitCalendars = await Promise.all(
    allHabits.map(async (habit) => {
      const entries = await getHabitCalendar(userId, habit.id);
      const completionMap = new Map(entries.map((e) => [e.entry_date, e.completed]));
      const days = last28Dates.map((date) => completionMap.get(date) === true);
      return {
        habitId: habit.id,
        days,
      };
    })
  );

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-[20px] font-medium text-slate-900 tracking-tight leading-none">
          Habits
        </h1>
        <p className="text-[13px] text-slate-500 mt-1.5">
          Build consistency, maintain streaks, and monitor progress over time.
        </p>
      </div>

      {/* Section 1: Today's Checklist */}
      <div className="space-y-4">
        <h2 className="text-[14px] font-medium text-slate-900 uppercase tracking-wide border-b border-slate-200 pb-2">
          Today
        </h2>
        
        <div className="border border-slate-200 rounded-[6px] divide-y divide-slate-100 overflow-hidden bg-white">
          {allHabits.length > 0 ? (
            allHabits.map((habit) => {
              const isCompletedToday = todayEntries.some(
                (entry) => entry.habit_id === habit.id && entry.completed
              );
              return (
                <HabitRow
                  key={habit.id}
                  habit={habit}
                  isCompletedToday={isCompletedToday}
                />
              );
            })
          ) : (
            <div className="flex flex-col items-center justify-center p-8 text-center bg-white">
              <p className="text-[13px] text-slate-400 font-medium">No habits tracked yet. Set one up below.</p>
            </div>
          )}
        </div>
      </div>

      {/* Section 2: This Month's Heatmap */}
      {allHabits.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-[14px] font-medium text-slate-900 uppercase tracking-wide border-b border-slate-200 pb-2">
            This Month
          </h2>
          
          <div className="space-y-6">
            {allHabits.map((habit) => {
              const calendar = habitCalendars.find((c) => c.habitId === habit.id);
              const days = calendar ? calendar.days : Array(28).fill(false);
              return (
                <div
                  key={habit.id}
                  className="border border-slate-200 p-4 rounded-[6px] bg-white space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center min-w-0">
                      <span className="text-[15px] mr-2 shrink-0">{habit.icon}</span>
                      <span className="text-[13px] font-medium text-slate-900 truncate">
                        {habit.name}
                      </span>
                    </div>
                    <div className="text-[11px] font-medium text-slate-500 shrink-0">
                      Streak: {habit.current_streak} days | Longest: {habit.longest_streak} days
                    </div>
                  </div>

                  {/* SVG Heatmap bar: 14px squares, 4px gap, viewBox 500x14 */}
                  <div className="w-full flex items-center justify-start overflow-x-auto py-1 scrollbar-hide">
                    <svg
                      width="100%"
                      height="14"
                      viewBox="0 0 500 14"
                      className="min-w-[500px] w-full max-w-[500px] shrink-0"
                    >
                      {days.map((completed, i) => (
                        <rect
                          key={i}
                          x={i * 18}
                          y={0}
                          width={14}
                          height={14}
                          rx={2}
                          fill={completed ? '#10B981' : '#F1F5F9'}
                        />
                      ))}
                    </svg>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Add Habit block container */}
      <div className="pt-2">
        <AddHabitBlock />
      </div>
    </div>
  );
}
