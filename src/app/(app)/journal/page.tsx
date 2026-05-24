import React from 'react';
import { redirect } from 'next/navigation';
import { requireAuth } from '@/lib/security';
import { getJournalEntry } from '@/lib/supabase/queries';
import { formatDate } from '@/lib/utils';
import JournalEditor from '@/components/journal/JournalEditor';

/**
 * Journaling Page.
 * Fetches today's written entries server-side and passes to the editor client canvas.
 */
export default async function JournalPage() {
  let auth;
  try {
    auth = await requireAuth();
  } catch {
    redirect('/login');
  }

  const { userId } = auth;
  const todayStr = new Date().toISOString().slice(0, 10);
  
  // Read today's journal entry if already saved
  const todayJournal = await getJournalEntry(userId, todayStr);

  return (
    <div className="space-y-6">
      {/* Date Header */}
      <div>
        <h1 className="text-[20px] font-medium text-slate-900 tracking-tight leading-none">
          Daily Journal
        </h1>
        <p className="text-[13px] text-slate-500 mt-1.5 font-medium">
          {formatDate(new Date())}
        </p>
      </div>

      {/* Editor Component Canvas */}
      <JournalEditor initialEntry={todayJournal} />
    </div>
  );
}
