import React from 'react';
import { redirect } from 'next/navigation';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import {
  getTasks,
  getHabits,
  getTodayEntries,
  getJournalEntry,
} from '@/lib/supabase/queries';
import { getGreeting } from '@/lib/utils';
import StatCard from '@/components/ui/StatCard';
import TaskRow from '@/components/tasks/TaskRow';
import HabitRow from '@/components/habits/HabitRow';

/**
 * Dashboard page showing key status summaries and list previews.
 * Fetches all necessary data server-side in parallel.
 */
export default async function DashboardPage() {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Safe to ignore in Server Components
          }
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const userId = user.id;
  
  // Get date in YYYY-MM-DD format
  const todayStr = new Date().toISOString().slice(0, 10);

  // Parallel database reads
  const [openTasks, allHabits, todayEntries, todayJournal] = await Promise.all([
    getTasks(userId, 'open'),
    getHabits(userId),
    getTodayEntries(userId),
    getJournalEntry(userId, todayStr),
  ]);

  const name = user.user_metadata?.display_name || user.email?.split('@')[0] || 'User';

  // Calculate statistics
  const totalOpenTasks = openTasks.length;
  const urgentTasksCount = openTasks.filter((t) => t.priority === 'urgent').length;

  const totalHabitsCount = allHabits.length;
  const completedHabitsCount = todayEntries.filter((e) => e.completed).length;

  const wordCount = todayJournal?.word_count ?? 0;

  return (
    <div className="space-y-8">
      {/* Header Greeting */}
      <div>
        <h1 className="text-[20px] font-medium text-slate-900 tracking-tight leading-none">
          {getGreeting()}, {name}
        </h1>
        <p className="text-[13px] text-slate-500 mt-1.5">
          Here is your productivity brief for today.
        </p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Open Tasks"
          value={totalOpenTasks}
          delta={urgentTasksCount}
          deltaLabel="urgent"
        />
        <StatCard
          label="Habits Checked In"
          value={`${completedHabitsCount}/${totalHabitsCount}`}
          delta={completedHabitsCount}
          deltaLabel="done"
        />
        <StatCard
          label="Daily Journal"
          value={wordCount > 0 ? `${wordCount} words` : 'Not written'}
          delta={wordCount > 0 ? 1 : 0}
          deltaLabel={wordCount > 0 ? 'completed' : 'pending'}
        />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left Column: Tasks Preview */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <h2 className="text-[14px] font-medium text-slate-900 uppercase tracking-wide">
              Tasks Preview
            </h2>
            <a href="/tasks" className="text-[12px] font-medium text-indigo-500 hover:text-indigo-650">
              View all
            </a>
          </div>
          
          <div className="border border-slate-200 rounded-[6px] divide-y divide-slate-100 overflow-hidden bg-white">
            {openTasks.length > 0 ? (
              openTasks.slice(0, 5).map((task) => (
                <TaskRow key={task.id} task={task} />
              ))
            ) : (
              <div className="flex flex-col items-center justify-center p-8 text-center bg-white h-[200px]">
                <p className="text-[13px] text-slate-400 font-medium">No open tasks today.</p>
                <a href="/tasks" className="text-[12px] font-medium text-indigo-500 mt-1 hover:underline">
                  Add one now
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Habits Quick-Check */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <h2 className="text-[14px] font-medium text-slate-900 uppercase tracking-wide">
              Habits Quick-Check
            </h2>
            <a href="/habits" className="text-[12px] font-medium text-indigo-500 hover:text-indigo-650">
              View all
            </a>
          </div>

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
              <div className="flex flex-col items-center justify-center p-8 text-center bg-white h-[200px]">
                <p className="text-[13px] text-slate-400 font-medium">No active habits tracked.</p>
                <a href="/habits" className="text-[12px] font-medium text-indigo-500 mt-1 hover:underline">
                  Set up a habit
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
