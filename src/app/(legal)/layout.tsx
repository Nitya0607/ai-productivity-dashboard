import React from 'react';
import Link from 'next/link';

/**
 * Centered layout for all legal, compliance, and policy pages.
 * Fully accessible without authentication.
 */
export default function LegalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-white text-slate-900 font-sans">
      <main className="max-w-2xl mx-auto py-16 px-6 space-y-8">
        {/* Navigation Back-Link */}
        <div className="shrink-0 border-b border-slate-100 pb-4">
          <Link
            href="/dashboard"
            className="text-[13px] font-medium text-indigo-500 hover:text-indigo-650 transition-colors focus:outline-none focus:ring-1 focus:ring-indigo-500 rounded-[4px] px-1 py-0.5"
          >
            ← Back to dashboard
          </Link>
        </div>

        {/* Policy Contents */}
        <div className="prose prose-slate max-w-none text-[14px] leading-relaxed text-slate-700 space-y-6">
          {children}
        </div>
      </main>
    </div>
  );
}
