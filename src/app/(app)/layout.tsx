import { redirect } from 'next/navigation';
import { requireAuth } from '@/lib/security';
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
  
  try {
    const { user } = await requireAuth();
    userEmail = user.email ?? '';
  } catch {
    // Redirect if unauthenticated
    redirect('/login');
  }

  return <AppShell userEmail={userEmail}>{children}</AppShell>;
}
