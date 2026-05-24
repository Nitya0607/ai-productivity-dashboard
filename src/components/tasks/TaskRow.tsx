'use client';

import React, { useTransition } from 'react';
import type { Task } from '@/types';
import { cn, formatDate, truncate } from '@/lib/utils';
import { completeTaskAction } from '@/app/(app)/actions';
import { Calendar, Check, MoreVertical } from 'lucide-react';

interface TaskRowProps {
  task: Task;
}

export default function TaskRow({ task }: TaskRowProps) {
  const [isPending, startTransition] = useTransition();

  const isCompleted = task.status === 'completed';
  const isUrgent = task.priority === 'urgent';

  const handleCheckboxClick = () => {
    if (isCompleted) return;
    startTransition(async () => {
      await completeTaskAction(task.id);
    });
  };

  return (
    <div
      className={cn(
        "flex items-center justify-between w-full h-12 px-4 border-b border-slate-100 transition-colors hover:bg-slate-50",
        isUrgent && !isCompleted && "border-l-2 border-l-red-500",
        isPending && "opacity-50 pointer-events-none"
      )}
    >
      {/* Left Area: Checkbox and Title */}
      <div className="flex items-center min-w-0 mr-4">
        <button
          onClick={handleCheckboxClick}
          disabled={isCompleted || isPending}
          className={cn(
            "flex items-center justify-center w-4 h-4 rounded-[4px] border transition-colors cursor-pointer mr-3 shrink-0 focus:outline-none focus:ring-1 focus:ring-indigo-500",
            isCompleted
              ? "bg-emerald-600 border-emerald-600 text-white"
              : "bg-white border-slate-200 hover:border-indigo-500 text-transparent"
          )}
          aria-label={isCompleted ? "Completed task" : `Mark task "${task.title}" as complete`}
        >
          {isCompleted && <Check className="w-3 h-3 stroke-[3]" />}
        </button>

        <span
          className={cn(
            "text-[13px] text-slate-900 truncate font-medium",
            isCompleted && "line-through text-slate-400"
          )}
          title={task.title}
        >
          {truncate(task.title, 60)}
        </span>
      </div>

      {/* Right Area: Priority, Date, Kebab Menu */}
      <div className="flex items-center shrink-0 space-x-3">
        {/* Priority Badge */}
        {!isCompleted && (
          <span
            className={cn(
              "px-1.5 py-0.5 text-[10px] font-medium rounded-[4px] uppercase tracking-wider",
              task.priority === 'urgent' && "text-red-600 bg-red-50",
              task.priority === 'high' && "text-amber-600 bg-amber-50",
              task.priority === 'medium' && "text-indigo-600 bg-indigo-50",
              task.priority === 'low' && "text-slate-500 bg-slate-50"
            )}
          >
            {task.priority}
          </span>
        )}

        {/* Due Date */}
        {task.due_date && !isCompleted && (
          <span className="flex items-center text-[11px] text-slate-400 font-medium">
            <Calendar className="w-3.5 h-3.5 mr-1 shrink-0" />
            {formatDate(task.due_date)}
          </span>
        )}

        {/* Kebab Menu */}
        <button
          className="p-1 rounded-[4px] border border-transparent text-slate-400 hover:border-slate-200 hover:bg-white transition-colors focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
          aria-label="Task options"
        >
          <MoreVertical className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
