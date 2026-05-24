'use client';

import React from 'react';

interface WeeklyScoreProps {
  score: number;
}

export default function WeeklyScore({ score }: WeeklyScoreProps) {
  // Let's divide the score into subscores for visual display.
  // Since tasks and habits are weighted 50/50, we split the overall score.
  // We can cleanly allocate half of the score to tasks and half to habits for representation.
  const tasksScore = Math.min(Math.round(score * 0.5), 50);
  const habitsScore = Math.max(score - tasksScore, 0);

  const tasksPercentage = (tasksScore / 50) * 100;
  const habitsPercentage = (habitsScore / 50) * 100;

  return (
    <div className="border border-slate-200 p-4 rounded-[6px] bg-white space-y-4 select-none">
      <div>
        <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
          Weekly Score
        </p>
        <div className="flex items-baseline space-x-2 mt-1">
          <p className="text-[48px] font-medium text-slate-900 tracking-tight tabular-nums leading-none">
            {score}
          </p>
          <span className="text-[14px] text-slate-400 font-medium font-sans">/ 100</span>
        </div>
      </div>

      {/* Progress Bars for breakdown */}
      <div className="space-y-3.5 border-t border-slate-100 pt-3.5">
        {/* Tasks Sub-score */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-medium text-slate-655">
            <span>Task Completions</span>
            <span className="tabular-nums font-semibold text-slate-900">{tasksScore} / 50 pts</span>
          </div>
          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200 border-opacity-40">
            <div
              className="h-full bg-indigo-500 transition-all duration-300"
              style={{ width: `${tasksPercentage}%` }}
            />
          </div>
        </div>

        {/* Habits Sub-score */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-medium text-slate-655">
            <span>Habit Consistencies</span>
            <span className="tabular-nums font-semibold text-slate-900">{habitsScore} / 50 pts</span>
          </div>
          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200 border-opacity-40">
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${habitsPercentage}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
