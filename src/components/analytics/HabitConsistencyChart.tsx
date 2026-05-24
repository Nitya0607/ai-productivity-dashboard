'use client';

import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';

interface HabitConsistencyProps {
  data: { habit_id: string; name: string; completion_rate: number; current_streak: number }[];
}

export default function HabitConsistencyChart({ data }: HabitConsistencyProps) {
  // Format habit names for display: truncate to 10 chars on X Axis, but keep full name for tooltips
  const formattedData = data.map((h) => {
    const truncatedName = h.name.length > 10
      ? h.name.slice(0, 10) + '…'
      : h.name;
    return {
      ...h,
      truncatedName,
    };
  });

  return (
    <div className="border border-slate-200 p-5 rounded-[6px] bg-white space-y-4">
      <div>
        <h2 className="text-[13px] font-medium text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2">
          Habit Consistency (30 Days)
        </h2>
        <p className="text-[11px] text-slate-500 mt-1">
          Percentage of target days completed in the last month.
        </p>
      </div>

      {formattedData.length === 0 ? (
        <div className="w-full h-[240px] flex items-center justify-center border border-dashed border-slate-200 rounded-[6px] select-none bg-slate-50">
          <p className="text-[12px] text-slate-400 font-medium">No habits tracked yet. Create one on the habits page.</p>
        </div>
      ) : (
        <div className="w-full h-[240px] text-[12px] text-slate-500 font-sans">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={formattedData}
              margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
              barSize={24}
            >
              <XAxis
                dataKey="truncatedName"
                tickLine={false}
                axisLine={false}
                stroke="#64748B" // slate-500
                fontSize={11}
                dy={10}
              />
              <YAxis
                domain={[0, 100]}
                tickLine={false}
                axisLine={false}
                stroke="#64748B" // slate-500
                fontSize={11}
                dx={-5}
                tickFormatter={(value) => `${value}%`}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const habit = payload[0].payload;
                    return (
                      <div className="bg-white border border-slate-200 p-2.5 rounded-[6px] text-[11px] text-slate-700 font-medium font-sans space-y-1.5 shadow-none select-none">
                        <p className="text-[11px] text-slate-900 font-semibold truncate pb-1 border-b border-slate-100">
                          {habit.name}
                        </p>
                        <p className="flex items-center justify-between space-x-4">
                          <span className="text-slate-400">Consistency:</span>
                          <span className="font-semibold text-slate-900 tabular-nums">
                            {habit.completion_rate}%
                          </span>
                        </p>
                        <p className="flex items-center justify-between space-x-4">
                          <span className="text-slate-400">Current Streak:</span>
                          <span className="font-semibold text-slate-900 tabular-nums">
                            {habit.current_streak} days
                          </span>
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
                cursor={{ fill: '#F8FAFC', opacity: 0.8 }} // slate-50 on hover
              />
              <Bar dataKey="completion_rate" radius={[4, 4, 0, 0]}>
                {formattedData.map((entry, index) => {
                  // Color codes: >=70: emerald-500, 40-69: amber-500, <40: red-400
                  let fill = '#F87171'; // red-400
                  if (entry.completion_rate >= 70) {
                    fill = '#10B981'; // emerald-500
                  } else if (entry.completion_rate >= 40) {
                    fill = '#F59E0B'; // amber-500
                  }
                  return (
                    <Cell
                      key={`cell-${index}`}
                      fill={fill}
                    />
                  );
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
