'use client';

import React, { useState, useTransition } from 'react';
import { createTaskAction } from '@/app/(app)/actions';
import { cn } from '@/lib/utils';
import { Plus, X } from 'lucide-react';

export default function AddTaskBlock() {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium');
  const [dueDate, setDueDate] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setError(null);
    startTransition(async () => {
      const res = await createTaskAction({
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
        due_date: dueDate || undefined,
      });

      if (res.success) {
        // Reset form
        setTitle('');
        setDescription('');
        setPriority('medium');
        setDueDate('');
        setIsOpen(false);
      } else {
        setError(res.error || 'Failed to create task.');
      }
    });
  };

  return (
    <div className="w-full">
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="inline-flex items-center justify-center h-9 px-4 bg-indigo-500 hover:bg-indigo-600 text-white text-[13px] font-medium rounded-[6px] transition-colors focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
        >
          <Plus className="w-4 h-4 mr-1.5 shrink-0" />
          New task
        </button>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="border border-slate-200 p-5 rounded-[6px] bg-white space-y-4 animate-fade-in"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <span className="text-[13px] font-medium text-slate-900 uppercase tracking-wide">
              Create New Task
            </span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-[6px] border border-slate-200 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {error && (
            <p className="text-[12px] text-red-650 font-medium bg-red-50 p-2 rounded-[4px]">
              {error}
            </p>
          )}

          <div className="space-y-3">
            {/* Title */}
            <div>
              <label htmlFor="task-title" className="block text-[11px] font-medium text-slate-500 uppercase tracking-wider mb-1">
                Title <span className="text-red-500">*</span>
              </label>
              <input
                id="task-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What needs to be done?"
                className="w-full h-9 px-3 border border-slate-200 rounded-[6px] text-[13px] text-slate-950 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                disabled={isPending}
              />
            </div>

            {/* Description */}
            <div>
              <label htmlFor="task-desc" className="block text-[11px] font-medium text-slate-500 uppercase tracking-wider mb-1">
                Description
              </label>
              <textarea
                id="task-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add some notes or details..."
                rows={2}
                className="w-full p-3 border border-slate-200 rounded-[6px] text-[13px] text-slate-950 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 bg-white resize-none"
                disabled={isPending}
              />
            </div>

            {/* Config: Priority and Due Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="task-priority" className="block text-[11px] font-medium text-slate-500 uppercase tracking-wider mb-1">
                  Priority
                </label>
                <select
                  id="task-priority"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as any)}
                  className="w-full h-9 px-3 border border-slate-200 rounded-[6px] text-[13px] text-slate-950 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                  disabled={isPending}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>

              <div>
                <label htmlFor="task-duedate" className="block text-[11px] font-medium text-slate-500 uppercase tracking-wider mb-1">
                  Due Date
                </label>
                <input
                  id="task-duedate"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-200 rounded-[6px] text-[13px] text-slate-950 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                  disabled={isPending}
                />
              </div>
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
              disabled={isPending || !title.trim()}
            >
              {isPending ? 'Creating...' : 'Create Task'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
