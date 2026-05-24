'use client';

import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

interface TaskCompletionChartProps {
  data: { date: string; completed: number; created: number }[];
}

// Custom line-end label component to label lines directly at their endpoints
const LastLineLabel = (props: any) => {
  const { x, y, stroke, index, lastIndex, name } = props;
  if (index !== lastIndex) return null;
  return (
    <text
      x={x + 6}
      y={y + 3}
      fill={stroke}
      fontSize={10}
      fontWeight={500}
      textAnchor="start"
      className="select-none font-sans"
    >
      {name}
    </text>
  );
};

export default function TaskCompletionChart({ data }: TaskCompletionChartProps) {
  // Map and format dates into "May 24" format for the X-axis
  const formattedData = data.map((d) => {
    const [year, month, day] = d.date.split('-');
    const dateObj = new Date(Number(year), Number(month) - 1, Number(day));
    const label = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return {
      ...d,
      formattedDate: label,
    };
  });

  const lastIndex = formattedData.length - 1;

  return (
    <div className="border border-slate-200 p-5 rounded-[6px] bg-white space-y-4">
      <div>
        <h2 className="text-[13px] font-medium text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2">
          Task Activity (30 Days)
        </h2>
        <p className="text-[11px] text-slate-500 mt-1">
          Daily comparison of tasks completed vs new tasks created.
        </p>
      </div>

      <div className="w-full h-[240px] text-[12px] text-slate-500 font-sans">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={formattedData}
            margin={{ top: 10, right: 65, left: -20, bottom: 5 }}
          >
            <CartesianGrid
              vertical={false}
              stroke="#F1F5F9" // slate-100 horizontal lines
            />
            <XAxis
              dataKey="formattedDate"
              tickLine={false}
              axisLine={false}
              stroke="#64748B" // slate-500
              fontSize={11}
              dy={10}
              interval={Math.floor(formattedData.length / 5)} // Auto interval spacing
            />
            <YAxis
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
              stroke="#64748B" // slate-500
              fontSize={11}
              dx={-5}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const dayData = payload[0].payload;
                  return (
                    <div className="bg-white border border-slate-200 p-2.5 rounded-[6px] text-[11px] text-slate-700 font-medium font-sans space-y-1.5 shadow-none select-none">
                      <p className="text-[11px] text-slate-400 font-medium pb-1 border-b border-slate-100">
                        {dayData.formattedDate}
                      </p>
                      <p className="flex items-center space-x-2">
                        <span className="w-2 h-2 rounded-full bg-indigo-500 shrink-0" />
                        <span>Completed: {dayData.completed}</span>
                      </p>
                      <p className="flex items-center space-x-2">
                        <span className="w-2 h-2 rounded-full bg-slate-300 shrink-0" />
                        <span>Created: {dayData.created}</span>
                      </p>
                    </div>
                  );
                }
                return null;
              }}
              cursor={{ stroke: '#F1F5F9', strokeWidth: 1.5 }}
            />
            {/* Completed Tasks Line */}
            <Line
              type="monotone"
              dataKey="completed"
              stroke="#6366F1" // indigo-500
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, stroke: '#6366F1', strokeWidth: 1, fill: '#FFFFFF' }}
              label={
                <LastLineLabel
                  lastIndex={lastIndex}
                  name="Completed"
                  stroke="#6366F1"
                />
              }
            />
            {/* Created Tasks Line */}
            <Line
              type="monotone"
              dataKey="created"
              stroke="#CBD5E1" // slate-300
              strokeWidth={1.5}
              strokeDasharray="4 4"
              dot={false}
              activeDot={{ r: 4, stroke: '#CBD5E1', strokeWidth: 1, fill: '#FFFFFF' }}
              label={
                <LastLineLabel
                  lastIndex={lastIndex}
                  name="Created"
                  stroke="#94A3B8" // slate-400 for better visibility next to line
                />
              }
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
