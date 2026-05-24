import { redirect } from 'next/navigation';
import { createServerClient } from '@/lib/supabase/server';

/**
 * Root landing page routing.
 * Checks authentication status server-side and redirects appropriately
 * so that users never see unneeded starter templates or landing pages.
 */
export default async function Home() {
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect('/dashboard');
  } else {
    redirect('/login');
  }

  return null;
}
