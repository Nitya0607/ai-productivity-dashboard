import React from 'react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  label: string;
  value: string | number;
  delta?: number;
  deltaLabel?: string;
}

export default function StatCard({ label, value, delta, deltaLabel }: StatCardProps) {
  const isPositive = delta !== undefined && delta > 0;
  const isNeutral = delta !== undefined && delta === 0;

  return (
    <div className="bg-white border border-slate-200 p-4 rounded-[6px]">
      <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
        {label}
      </p>
      
      <div className="flex items-baseline justify-between mt-1">
        <p className="text-[28px] font-medium text-slate-900 tracking-tight tabular-nums leading-none">
          {value}
        </p>

        {delta !== undefined && (
          <span
            className={cn(
              "inline-flex items-center px-1.5 py-0.5 text-[11px] font-medium rounded-[4px] leading-none",
              isPositive
                ? "text-emerald-600 bg-emerald-50"
                : isNeutral
                ? "text-slate-500 bg-slate-50"
                : "text-slate-400 bg-slate-50"
            )}
          >
            {isPositive ? '+' : ''}
            {delta}
            {deltaLabel && <span className="ml-1 text-slate-400 font-normal">{deltaLabel}</span>}
          </span>
        )}
      </div>
    </div>
  );
}
