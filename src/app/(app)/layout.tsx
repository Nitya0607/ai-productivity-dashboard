import { redirect } from 'next/navigation';
import { requireAuth } from '@/lib/security';
import { getAICallCount } from '@/lib/supabase/queries';
import AppShell from '@/components/layout/AppShell';

/**
 * Route group layout protecting all internal authenticated views
 * and applying the clean layout shell.
 */
export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let userEmail = '';
  let aiCallsToday = 0;
  
  try {
    const { userId, user } = await requireAuth();
    userEmail = user.email ?? '';
    aiCallsToday = await getAICallCount(userId);
  } catch {
    // Redirect if unauthenticated
    redirect('/login');
  }

  return (
    <AppShell userEmail={userEmail} initialAiCallsToday={aiCallsToday}>
      {children}
    </AppShell>
  );
}
