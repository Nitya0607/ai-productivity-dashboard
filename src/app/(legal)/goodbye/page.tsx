import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Account Deleted · Goodbye',
  description: 'Your account has been deleted.',
};

export default function GoodbyePage() {
  return (
    <div className="min-h-dvh flex items-center justify-center bg-white px-4">
      <main className="w-full max-w-md border border-slate-200 p-10 rounded-[6px] text-center space-y-6 bg-white">
        <header className="space-y-2">
          <h1 className="text-[20px] font-medium text-slate-900 tracking-tight leading-none">
            Account Deleted
          </h1>
          <p className="text-[13px] text-slate-500 font-medium">
            We are sorry to see you go.
          </p>
        </header>

        <div className="p-4 bg-slate-50 border border-slate-200 rounded-[6px] text-[13px] text-slate-600 leading-relaxed font-normal">
          Your account has been closed and all personal data, tasks, habits, journal history, and AI briefs have been permanently removed from our active databases.
        </div>

        <p className="text-[12px] text-slate-400 font-medium">
          Thank you for using Prodify.
        </p>

        <div className="pt-2 border-t border-slate-100">
          <Link
            href="/signup"
            className="inline-flex items-center justify-center w-full h-9 px-4 bg-indigo-500 hover:bg-indigo-600 text-white text-[13px] font-medium rounded-[6px] transition-colors focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            Create a new account
          </Link>
        </div>
      </main>
    </div>
  );
}
