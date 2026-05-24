'use client';

import React, { useState, useTransition, useEffect } from 'react';
import Link from 'next/link';
import { updateProfileAction } from '@/app/(app)/actions';
import { cn } from '@/lib/utils';
import { Sparkles, Moon, Sun, Check, AlertCircle } from 'lucide-react';

interface SettingsFormProps {
  initialName: string;
  email: string;
  aiCallsToday: number;
}

export default function SettingsForm({ initialName, email, aiCallsToday }: SettingsFormProps) {
  const [name, setName] = useState(initialName);
  const [isPending, startTransition] = useTransition();
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saved' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    setIsDark(root.classList.contains('dark'));
  }, []);

  const handleThemeToggle = () => {
    const root = document.documentElement;
    if (root.classList.contains('dark')) {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      setIsDark(false);
    } else {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      setIsDark(true);
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSaveStatus('idle');

    startTransition(async () => {
      const res = await updateProfileAction(name.trim());
      if (res.success) {
        setSaveStatus('saved');
        setTimeout(() => setSaveStatus('idle'), 2000);
      } else {
        setSaveStatus('error');
        setErrorMsg(res.error || 'Failed to update profile.');
      }
    });
  };

  const aiLimit = 20;
  const aiPercentage = Math.min((aiCallsToday / aiLimit) * 100, 100);

  return (
    <div className="space-y-6 max-w-xl">
      {/* Profile Section */}
      <section className="border border-slate-200 p-5 rounded-[6px] bg-white space-y-4">
        <h2 className="text-[13px] font-medium text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2">
          Profile Details
        </h2>

        {saveStatus === 'saved' && (
          <p className="text-[12px] text-emerald-650 font-medium bg-emerald-50 p-2.5 rounded-[4px] border border-emerald-100 flex items-center">
            <Check className="w-4 h-4 mr-1.5 shrink-0 text-emerald-600" />
            Profile updated successfully.
          </p>
        )}

        {saveStatus === 'error' && (
          <p className="text-[12px] text-red-650 font-medium bg-red-50 p-2.5 rounded-[4px] border border-red-105 flex items-center">
            <AlertCircle className="w-4 h-4 mr-1.5 shrink-0" />
            {errorMsg}
          </p>
        )}

        <form onSubmit={handleSaveProfile} className="space-y-4">
          {/* Email (Read Only) */}
          <div>
            <label htmlFor="settings-email" className="block text-[11px] font-medium text-slate-500 uppercase tracking-wider mb-1">
              Email Address
            </label>
            <input
              id="settings-email"
              type="email"
              readOnly
              value={email}
              className="w-full h-9 px-3 border border-slate-200 rounded-[6px] text-[13px] text-slate-400 bg-slate-50 cursor-not-allowed focus:outline-none"
            />
          </div>

          {/* Display Name */}
          <div>
            <label htmlFor="settings-name" className="block text-[11px] font-medium text-slate-500 uppercase tracking-wider mb-1">
              Display Name
            </label>
            <input
              id="settings-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your display name"
              className="w-full h-9 px-3 border border-slate-200 rounded-[6px] text-[13px] text-slate-950 focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
              disabled={isPending}
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isPending || name.trim() === initialName.trim()}
              className="h-9 px-4 bg-indigo-500 hover:bg-indigo-600 text-white text-[13px] font-medium rounded-[6px] transition-colors focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
            >
              {isPending ? 'Saving...' : 'Save settings'}
            </button>
          </div>
        </form>
      </section>

      {/* Appearance Section */}
      <section className="border border-slate-200 p-5 rounded-[6px] bg-white space-y-4">
        <h2 className="text-[13px] font-medium text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2">
          Appearance
        </h2>
        
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[13px] font-medium text-slate-900">Theme Preference</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Toggle between light and dark visual aesthetics.</p>
          </div>

          <button
            onClick={handleThemeToggle}
            className="flex items-center justify-center p-2 rounded-[6px] border border-slate-200 hover:bg-slate-50 text-slate-655 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-colors cursor-pointer"
            aria-label="Toggle theme mode"
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-amber-600 shrink-0" />
            ) : (
              <Moon className="w-4 h-4 text-slate-600 shrink-0" />
            )}
          </button>
        </div>
      </section>

      {/* AI Usage Section */}
      <section className="border border-slate-200 p-5 rounded-[6px] bg-white space-y-4">
        <h2 className="text-[13px] font-medium text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2 flex items-center">
          <Sparkles className="w-4 h-4 text-indigo-500 mr-2 shrink-0" />
          AI Resource Usage
        </h2>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-[12px] font-medium text-slate-700">
            <span>Daily Call Cap</span>
            <span className="tabular-nums">{aiCallsToday} / {aiLimit} calls</span>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200 border-opacity-40">
            <div
              className="h-full bg-indigo-500 transition-all duration-300"
              style={{ width: `${aiPercentage}%` }}
            />
          </div>

          <p className="text-[11px] text-slate-400 mt-1 font-medium leading-normal">
            Refreshes automatically at midnight in your local timezone. Caps are in place to ensure fair usage of the Gemini service.
          </p>
        </div>
      </section>

      {/* Data & Privacy Section */}
      <section className="border border-slate-200 p-5 rounded-[6px] bg-white space-y-4">
        <h2 className="text-[13px] font-medium text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2">
          Data & Privacy
        </h2>
        
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[13px] font-medium text-slate-900">Manage Your Data</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Export your records or permanently delete your account.</p>
          </div>

          <Link
            href="/settings/data"
            className="inline-flex items-center justify-center h-8 px-3 border border-slate-200 hover:bg-slate-50 text-[12px] font-medium text-slate-700 rounded-[6px] transition-colors focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
          >
            Manage Data
          </Link>
        </div>
      </section>
    </div>
  );
}
