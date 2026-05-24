import React from 'react';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { requireAuth } from '@/lib/security';
import DataControlsForm from '@/components/settings/DataControlsForm';
import { ChevronLeft } from 'lucide-react';

/**
 * Data Controls settings subpage.
 * Accessible inside the authenticated application shell under Settings.
 */
export default async function DataSettingsPage() {
  let auth;
  try {
    auth = await requireAuth();
  } catch {
    redirect('/login');
  }

  const { user } = auth;

  return (
    <div className="space-y-6">
      {/* Top back navigation and headers */}
      <div className="space-y-3">
        <Link
          href="/settings"
          className="inline-flex items-center text-[12px] font-medium text-indigo-500 hover:text-indigo-600 transition-colors select-none group"
        >
          <ChevronLeft className="w-4 h-4 mr-0.5 shrink-0 transition-transform group-hover:-translate-x-0.5" />
          Back to settings
        </Link>

        <div>
          <h1 className="text-[20px] font-medium text-slate-900 tracking-tight leading-none">
            Your Data Controls
          </h1>
          <p className="text-[13px] text-slate-500 mt-1.5">
            Manage your personal data records, download data archives, or permanently delete your account.
          </p>
        </div>
      </div>

      {/* Interactive data management cards */}
      <DataControlsForm email={user.email ?? ''} />
    </div>
  );
}
