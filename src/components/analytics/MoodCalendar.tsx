'use client';

import React, { useState } from 'react';

interface MoodDay {
  date: string;
  mood: 'positive' | 'neutral' | 'negative' | null;
}

interface MoodCalendarProps {
  data: MoodDay[];
}

export default function MoodCalendar({ data }: MoodCalendarProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // Helper to format short weekday, e.g. "Mon"
  const getShortWeekday = (dateStr: string) => {
    const [year, month, day] = dateStr.split('-');
    const d = new Date(Number(year), Number(month) - 1, Number(day));
    return d.toLocaleDateString('en-US', { weekday: 'short' });
  };

  // Helper to format date for the hover tooltip, e.g. "Mon, May 24"
  const getTooltipDate = (dateStr: string) => {
    const [year, month, day] = dateStr.split('-');
    const d = new Date(Number(year), Number(month) - 1, Number(day));
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  // Get circle color based on mood value
  const getMoodConfig = (mood: 'positive' | 'neutral' | 'negative' | null) => {
    switch (mood) {
      case 'positive':
        return { fill: '#34D399', stroke: '#10B981', label: 'Positive' }; // emerald-400
      case 'neutral':
        return { fill: '#CBD5E1', stroke: '#94A3B8', label: 'Neutral' }; // slate-300
      case 'negative':
        return { fill: '#FBBF24', stroke: '#F59E0B', label: 'Negative' }; // amber-400
      default:
        return { fill: '#F1F5F9', stroke: '#E2E8F0', label: 'No entry' }; // slate-100 / slate-200 border
    }
  };

  return (
    <div className="relative w-full select-none">
      {/* Dynamic Hover Tooltip Box */}
      {hoveredIndex !== null && (
        <div
          className="absolute z-20 bg-white border border-slate-200 p-2 rounded-[6px] text-[11px] text-slate-700 font-medium font-sans shadow-none pointer-events-none -translate-x-1/2 -top-12 transition-all duration-100"
          style={{
            // Map tooltip horizontal offset based on standard 30px step width of SVG viewBox (420px total)
            left: `${(hoveredIndex * 30 + 15) * (100 / 420)}%`,
          }}
        >
          <p className="text-[10px] text-slate-400 border-b border-slate-100 pb-0.5 mb-1 font-medium whitespace-nowrap">
            {getTooltipDate(data[hoveredIndex].date)}
          </p>
          <p className="flex items-center space-x-1.5 whitespace-nowrap">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: getMoodConfig(data[hoveredIndex].mood).fill }}
            />
            <span className="font-semibold text-slate-900">
              {getMoodConfig(data[hoveredIndex].mood).label}
            </span>
          </p>
        </div>
      )}

      {/* SVG Canvas */}
      <svg
        viewBox="0 0 420 60"
        className="w-full h-auto overflow-visible"
        xmlns="http://www.w3.org/2000/svg"
      >
        {data.map((day, i) => {
          const cx = i * 30 + 15;
          const cy = 18;
          const r = 10;
          const config = getMoodConfig(day.mood);

          return (
            <g
              key={day.date}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
              aria-label={`Mood for ${day.date}: ${config.label}`}
            >
              {/* Highlight halo on hover */}
              {hoveredIndex === i && (
                <circle
                  cx={cx}
                  cy={cy}
                  r={r + 3}
                  fill="transparent"
                  stroke="#E2E8F0"
                  strokeWidth={1}
                />
              )}

              {/* Day Circle Node */}
              <circle
                cx={cx}
                cy={cy}
                r={r}
                fill={config.fill}
                stroke={day.mood === null ? '#E2E8F0' : 'transparent'}
                strokeWidth={day.mood === null ? 1 : 0}
              />

              {/* Day Weekday Label belowcircle */}
              <text
                x={cx}
                y={46}
                textAnchor="middle"
                fontSize={9}
                fontWeight={hoveredIndex === i ? 500 : 400}
                fill={hoveredIndex === i ? '#0F172A' : '#94A3B8'} // slate-900 or slate-400
                className="transition-colors duration-150 font-sans"
              >
                {getShortWeekday(day.date)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
