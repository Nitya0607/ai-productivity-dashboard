import React from 'react';
import { redirect } from 'next/navigation';
import { requireAuth } from '@/lib/security';
import { getAICallCount } from '@/lib/supabase/queries';
import { createServerClient } from '@/lib/supabase/server';
import SettingsForm from '@/components/settings/SettingsForm';

/**
 * Settings Management View.
 * Server component fetching profile details and daily AI call limits from the DB.
 */
export default async function SettingsPage() {
  let auth;
  try {
    auth = await requireAuth();
  } catch {
    redirect('/login');
  }

  const { userId, user } = auth;

  // Retrieve user display name from the profiles table
  const supabase = await createServerClient();
  const { data: profile } = await supabase
    .from('profiles')
    .select('display_name')
    .eq('user_id', userId)
    .maybeSingle();

  const displayName = profile?.display_name || user.user_metadata?.display_name || '';

  // Read AI daily resource utilization
  const aiCallsToday = await getAICallCount(userId);

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div>
        <h1 className="text-[20px] font-medium text-slate-900 tracking-tight leading-none">
          Settings
        </h1>
        <p className="text-[13px] text-slate-500 mt-1.5">
          Manage your personal details, visual preferences, and service resource limits.
        </p>
      </div>

      {/* Interactive form canvas */}
      <SettingsForm
        initialName={displayName}
        email={user.email ?? ''}
        aiCallsToday={aiCallsToday}
      />
    </div>
  );
}
