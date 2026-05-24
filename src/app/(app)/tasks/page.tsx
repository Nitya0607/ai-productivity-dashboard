import React from 'react';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { requireAuth } from '@/lib/security';
import { getTasks } from '@/lib/supabase/queries';
import { cn } from '@/lib/utils';
import TaskRow from '@/components/tasks/TaskRow';
import AddTaskBlock from '@/components/tasks/AddTaskBlock';
import FocusCoach from '@/components/ai/FocusCoach';

interface PageProps {
  searchParams: Promise<{ filter?: string }>;
}

/**
 * Tasks Page showing lists of user tasks with tabbed filtering.
 * Employs Server Component data fetching using awaited Next.js 15 searchParams.
 */
export default async function TasksPage({ searchParams }: PageProps) {
  let auth;
  try {
    auth = await requireAuth();
  } catch {
    redirect('/login');
  }

  const { userId } = auth;
  const resolvedSearchParams = await searchParams;
  const filter = resolvedSearchParams.filter || 'open';

  // Fetch tasks based on filter parameter
  let tasks = [];
  if (filter === 'completed') {
    tasks = await getTasks(userId, 'completed');
  } else if (filter === 'urgent') {
    tasks = await getTasks(userId, undefined, 'urgent');
  } else if (filter === 'all') {
    tasks = await getTasks(userId);
  } else {
    // Default filter: 'open'
    tasks = await getTasks(userId, 'open');
  }

  const tabs = [
    { name: 'All', value: 'all' },
    { name: 'Open', value: 'open' },
    { name: 'Completed', value: 'completed' },
    { name: 'Urgent', value: 'urgent' },
  ];

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[20px] font-medium text-slate-900 tracking-tight leading-none">
            Tasks
          </h1>
          <p className="text-[13px] text-slate-500 mt-1.5">
            Manage your daily tasks, set due dates, and track priority.
          </p>
        </div>
        
        {/* Dynamic task addition form block */}
        <AddTaskBlock />
      </div>

      {/* Focus Coach Widget */}
      <FocusCoach />

      {/* Tabs list with Indigo underline */}
      <div className="flex items-center space-x-6 border-b border-slate-200 h-9">
        {tabs.map((tab) => {
          const isActive = filter === tab.value;
          return (
            <Link
              key={tab.value}
              href={`/tasks?filter=${tab.value}`}
              className={cn(
                "h-full flex items-center text-[13px] font-medium transition-all relative border-b-2 focus:outline-none focus:ring-1 focus:ring-indigo-500",
                isActive
                  ? "border-indigo-500 text-indigo-600 font-medium"
                  : "border-transparent text-slate-500 hover:text-slate-900"
              )}
            >
              {tab.name}
            </Link>
          );
        })}
      </div>

      {/* Task List container */}
      <div className="border border-slate-200 rounded-[6px] divide-y divide-slate-100 overflow-hidden bg-white">
        {tasks.length > 0 ? (
          tasks.map((task) => (
            <TaskRow key={task.id} task={task} />
          ))
        ) : (
          <div className="flex flex-col items-center justify-center p-12 text-center bg-white">
            <p className="text-[13px] text-slate-400 font-medium">
              No {filter !== 'all' ? filter : ''} tasks found. Add your first one.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
