'use client';

import React, { useState, useTransition } from 'react';
import { createHabitAction } from '@/app/(app)/actions';
import { cn } from '@/lib/utils';
import { Plus, X } from 'lucide-react';

export default function AddHabitBlock() {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [icon, setIcon] = useState('⭐');
  const [targetDays, setTargetDays] = useState<number[]>([1, 2, 3, 4, 5, 6, 7]); // default all days

  const weekdays = [
    { label: 'M', value: 1 },
    { label: 'T', value: 2 },
    { label: 'W', value: 3 },
    { label: 'T', value: 4 },
    { label: 'F', value: 5 },
    { label: 'S', value: 6 },
    { label: 'S', value: 7 },
  ];

  const handleDayToggle = (day: number) => {
    if (targetDays.includes(day)) {
      setTargetDays(targetDays.filter((d) => d !== day));
    } else {
      setTargetDays([...targetDays, day].sort());
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (targetDays.length === 0) {
      setError('Please select at least one target day.');
      return;
    }

    setError(null);
    startTransition(async () => {
      const res = await createHabitAction({
        name: name.trim(),
        icon: icon.trim() || '⭐',
        target_days: targetDays,
      });

      if (res.success) {
        setName('');
        setIcon('⭐');
        setTargetDays([1, 2, 3, 4, 5, 6, 7]);
        setIsOpen(false);
      } else {
        setError(res.error || 'Failed to create habit.');
      }
    });
  };

  return (
    <div className="w-full">
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="text-[13px] font-medium text-indigo-500 hover:text-indigo-600 transition-colors focus:outline-none focus:underline cursor-pointer flex items-center"
        >
          <Plus className="w-4 h-4 mr-1 shrink-0" />
          Add habit
        </button>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="border border-slate-200 p-5 rounded-[6px] bg-white space-y-4 animate-fade-in mt-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <span className="text-[13px] font-medium text-slate-900 uppercase tracking-wide">
              Create New Habit
            </span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-[6px] border border-slate-200 text-slate-400 hover:text-slate-650 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {error && (
            <p className="text-[12px] text-red-650 font-medium bg-red-50 p-2 rounded-[4px]">
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Name */}
            <div className="sm:col-span-2">
              <label htmlFor="habit-name" className="block text-[11px] font-medium text-slate-500 uppercase tracking-wider mb-1">
                Habit Name <span className="text-red-500">*</span>
              </label>
              <input
                id="habit-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Drink water, Morning run"
                className="w-full h-9 px-3 border border-slate-200 rounded-[6px] text-[13px] text-slate-950 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                disabled={isPending}
              />
            </div>

            {/* Icon */}
            <div>
              <label htmlFor="habit-icon" className="block text-[11px] font-medium text-slate-500 uppercase tracking-wider mb-1">
                Emoji Icon
              </label>
              <input
                id="habit-icon"
                type="text"
                maxLength={2}
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-[6px] text-[13px] text-slate-950 text-center focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                disabled={isPending}
              />
            </div>
          </div>

          {/* Target Days Checklist */}
          <div>
            <label className="block text-[11px] font-medium text-slate-500 uppercase tracking-wider mb-1.5">
              Target Days
            </label>
            <div className="flex items-center space-x-1.5">
              {weekdays.map((day) => {
                const isSelected = targetDays.includes(day.value);
                return (
                  <button
                    key={day.value}
                    type="button"
                    onClick={() => handleDayToggle(day.value)}
                    disabled={isPending}
                    className={cn(
                      "flex items-center justify-center w-8 h-8 rounded-[6px] border text-[11px] font-medium transition-colors focus:outline-none cursor-pointer",
                      isSelected
                        ? "bg-indigo-50 border-indigo-250 text-indigo-600 font-medium"
                        : "bg-white border-slate-200 text-slate-500 hover:border-slate-350"
                    )}
                    aria-label={`Toggle habit target for ${day.label}`}
                  >
                    {day.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-end space-x-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="h-9 px-4 border border-slate-200 hover:bg-slate-50 text-[13px] font-medium rounded-[6px] transition-colors cursor-pointer"
              disabled={isPending}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-9 px-4 bg-indigo-500 hover:bg-indigo-600 text-white text-[13px] font-medium rounded-[6px] transition-colors focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
              disabled={isPending || !name.trim()}
            >
              {isPending ? 'Creating...' : 'Create Habit'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
