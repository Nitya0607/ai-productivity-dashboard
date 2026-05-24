'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { Sparkles, AlertCircle, RefreshCw } from 'lucide-react';

export default function FocusCoach() {
  const [recommendation, setRecommendation] = useState<{
    task_title: string;
    reason: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [noTasks, setNoTasks] = useState(false);

  const handleGetFocus = async () => {
    setLoading(true);
    setError(null);
    setNoTasks(false);
    setRecommendation(null);

    try {
      const res = await fetch('/api/ai/focus', {
        method: 'POST',
      });
      const data = await res.json();

      if (res.status === 429) {
        setError('Daily limit reached. Resets tomorrow.');
      } else if (!res.ok || data.error) {
        setError(data.error?.message || 'Failed to get recommendation.');
      } else if (data.data.message === 'No open tasks to analyse') {
        setNoTasks(true);
      } else {
        setRecommendation({
          task_title: data.data.task_title,
          reason: data.data.reason,
        });
      }
    } catch (err) {
      setError('A network error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="border border-slate-200 p-5 rounded-[6px] bg-white space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h3 className="text-[13px] font-medium text-slate-900 uppercase tracking-wide flex items-center">
            <Sparkles className="w-4 h-4 text-indigo-500 mr-2" />
            AI Focus Coach
          </h3>
          <p className="text-[11px] text-slate-500 font-medium">
            Let Gemini analyze your open tasks and select your single top priority.
          </p>
        </div>

        <button
          onClick={handleGetFocus}
          disabled={loading}
          className="inline-flex items-center justify-center h-8 px-3.5 border border-indigo-500 text-indigo-500 hover:bg-indigo-50 font-medium text-[12px] rounded-[6px] transition-all cursor-pointer focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:opacity-40 disabled:pointer-events-none bg-white shrink-0"
        >
          {loading ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 mr-1.5 animate-spin" />
              Analyzing...
            </>
          ) : (
            'What should I focus on?'
          )}
        </button>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-100 text-red-600 rounded-[4px] text-[12px] font-medium flex items-center">
          <AlertCircle className="w-4 h-4 mr-1.5 shrink-0" />
          {error}
        </div>
      )}

      {noTasks && (
        <div className="p-4 border border-dashed border-slate-200 rounded-[6px] text-center text-[12px] text-slate-400 font-medium">
          You have no open tasks to prioritize right now! Enjoy your clear schedule.
        </div>
      )}

      {recommendation && (
        <div className="border-l-4 border-l-indigo-500 bg-slate-50 bg-opacity-50 p-4 rounded-r-[6px] border border-slate-200 border-l-0 space-y-1 animate-fade-in">
          <p className="text-[11px] uppercase tracking-wider text-indigo-600 font-medium">
            Recommended Priority
          </p>
          <p className="text-[13px] font-medium text-slate-900 leading-snug">
            {recommendation.task_title}
          </p>
          <p className="text-[12px] text-slate-655 leading-relaxed font-normal pt-1 border-t border-slate-200 border-opacity-60 mt-1">
            {recommendation.reason}
          </p>
        </div>
      )}
    </div>
  );
}
