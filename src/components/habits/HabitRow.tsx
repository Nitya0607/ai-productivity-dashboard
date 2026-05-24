'use client';

import React, { useTransition } from 'react';
import type { Habit } from '@/types';
import { cn } from '@/lib/utils';
import { checkinHabitAction } from '@/app/(app)/actions';
import { Check } from 'lucide-react';

interface HabitRowProps {
  habit: Habit;
  isCompletedToday: boolean;
}

export default function HabitRow({ habit, isCompletedToday }: HabitRowProps) {
  const [isPending, startTransition] = useTransition();

  const handleToggleClick = () => {
    if (isCompletedToday) return; // already checked in
    startTransition(async () => {
      await checkinHabitAction(habit.id);
    });
  };

  return (
    <div
      className={cn(
        "flex items-center justify-between w-full h-12 px-4 border-b border-slate-100 transition-colors hover:bg-slate-50",
        isPending && "opacity-50 pointer-events-none"
      )}
    >
      {/* Left: Icon and Name */}
      <div className="flex items-center min-w-0 mr-4">
        <span className="text-[16px] mr-2.5 shrink-0" role="img" aria-label="Habit icon">
          {habit.icon}
        </span>
        <span className="text-[13px] text-slate-900 font-medium truncate" title={habit.name}>
          {habit.name}
        </span>
      </div>

      {/* Right: Streak and Toggle */}
      <div className="flex items-center shrink-0 space-x-4">
        {/* Streak Counter */}
        <span className="text-[11px] font-medium text-slate-500">
          {habit.current_streak} {habit.current_streak === 1 ? 'day' : 'days'} streak
        </span>

        {/* Toggle Button */}
        <button
          onClick={handleToggleClick}
          disabled={isCompletedToday || isPending}
          className={cn(
            "flex items-center justify-center w-5 h-5 rounded-full border transition-all cursor-pointer focus:outline-none focus:ring-1 focus:ring-indigo-500",
            isCompletedToday
              ? "bg-emerald-600 border-emerald-600 text-white"
              : "bg-white border-slate-200 hover:border-slate-450 text-transparent"
          )}
          aria-label={isCompletedToday ? "Habit checked in today" : `Check in habit "${habit.name}"`}
        >
          {isCompletedToday && <Check className="w-3 h-3 stroke-[3]" />}
        </button>
      </div>
    </div>
  );
}
