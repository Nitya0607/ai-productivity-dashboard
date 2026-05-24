'use client';

import React, { useState, useTransition } from 'react';
import { deleteAccountAction } from '@/app/(app)/actions';
import { Download, Trash2, AlertTriangle, AlertCircle, Loader2 } from 'lucide-react';

interface DataControlsFormProps {
  email: string;
}

export default function DataControlsForm({ email }: DataControlsFormProps) {
  const [confirmText, setConfirmText] = useState('');
  const [isPending, startTransition] = useTransition();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleDeleteAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (confirmText !== 'DELETE') {
      setErrorMsg('Please type the confirmation word exactly to proceed.');
      return;
    }

    setErrorMsg(null);

    startTransition(async () => {
      const res = await deleteAccountAction();
      if (res && !res.success) {
        setErrorMsg(res.error || 'Failed to delete account.');
      }
    });
  };

  const isDeleteEnabled = confirmText === 'DELETE' && !isPending;

  return (
    <div className="space-y-6 max-w-xl">
      {/* Export Data Section */}
      <section className="border border-slate-200 p-5 rounded-[6px] bg-white space-y-4">
        <h2 className="text-[13px] font-medium text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2 flex items-center">
          <Download className="w-4 h-4 text-indigo-500 mr-2 shrink-0" />
          Export Personal Data
        </h2>
        
        <p className="text-[13px] text-slate-500 leading-normal">
          You can request a complete archive of your productivity data. This includes all tasks, habits, and daily journal entries stored in your account. The data will be exported as a standard, machine-readable JSON file.
        </p>

        <div className="bg-slate-50 border border-slate-200 p-3 rounded-[6px]">
          <p className="text-[11px] text-slate-500 font-medium leading-normal">
            Note: To prevent abuse, exports are rate-limited to once per hour.
          </p>
        </div>

        <div className="pt-2">
          <a
            href="/api/user/export"
            className="h-9 px-4 bg-indigo-500 hover:bg-indigo-600 text-white text-[13px] font-medium rounded-[6px] transition-colors focus:outline-none focus:ring-1 focus:ring-indigo-500 inline-flex items-center justify-center cursor-pointer select-none"
            aria-label="Download your complete data archive"
          >
            <Download className="w-4 h-4 mr-2 shrink-0" />
            Download Data Archive
          </a>
        </div>
      </section>

      {/* Delete Account Section */}
      <section className="border border-slate-200 p-5 rounded-[6px] bg-white space-y-4">
        <h2 className="text-[13px] font-medium text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2 flex items-center">
          <Trash2 className="w-4 h-4 text-red-650 mr-2 shrink-0" />
          Delete Account
        </h2>

        {/* Amber Warning Box */}
        <div className="border border-amber-250 p-4 rounded-[6px] bg-amber-50 flex items-start space-x-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="text-[13px] font-medium text-amber-900">Irreversible Action</h3>
            <p className="text-[12px] text-amber-800 leading-normal">
              This action is permanent. Once you delete your account, your profile, tasks, habit records, journal logs, and history will be completely and irrevocably wiped out from our databases. This cannot be undone.
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="border border-red-200 p-3 rounded-[6px] bg-red-50 flex items-center space-x-2 text-[12px] text-red-650 font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleDeleteAccount} className="space-y-4 pt-2">
          <div>
            <label htmlFor="confirm-email" className="block text-[11px] font-medium text-slate-500 uppercase tracking-wider mb-1">
              Your Registered Email
            </label>
            <input
              id="confirm-email"
              type="text"
              readOnly
              value={email}
              className="w-full h-9 px-3 border border-slate-200 rounded-[6px] text-[13px] text-slate-400 bg-slate-50 cursor-not-allowed focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="confirm-delete" className="block text-[11px] font-medium text-slate-500 uppercase tracking-wider mb-1">
              Type <span className="font-semibold text-slate-900 font-mono">DELETE</span> to confirm
            </label>
            <input
              id="confirm-delete"
              type="text"
              required
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="Type DELETE in capital letters"
              className="w-full h-9 px-3 border border-slate-200 rounded-[6px] text-[13px] text-slate-950 focus:outline-none focus:ring-1 focus:ring-red-500 bg-white placeholder:text-slate-400 font-mono"
              disabled={isPending}
              autoComplete="off"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={!isDeleteEnabled}
              className="h-9 px-4 bg-red-600 hover:bg-red-700 text-white text-[13px] font-medium rounded-[6px] transition-colors focus:outline-none focus:ring-1 focus:ring-red-500 disabled:opacity-40 disabled:pointer-events-none cursor-pointer inline-flex items-center justify-center"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin shrink-0" />
                  Deleting Account...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4 mr-2 shrink-0" />
                  Permanently Delete My Account
                </>
              )}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
