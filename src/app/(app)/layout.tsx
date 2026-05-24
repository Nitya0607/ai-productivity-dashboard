import React from 'react';
import { redirect } from 'next/navigation';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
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
  const cookieStore = await cookies();
  
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Safe to ignore in Server Components
          }
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const userId = user.id;
  const userEmail = user.email ?? '';
  const aiCallsToday = await getAICallCount(userId);

  return (
    <AppShell userEmail={userEmail} initialAiCallsToday={aiCallsToday}>
      {children}
    </AppShell>
  );
}
