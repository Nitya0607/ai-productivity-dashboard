import { NextRequest } from 'next/server';
import { requireAuth, error, fromError, ErrorCodes } from '@/lib/security';
import { logAction } from '@/lib/supabase/queries';
import { createServerClient } from '@/lib/supabase/server';

/**
 * GET /api/user/export
 * Compiles and exports the user's entire account records in structured JSON format.
 * Rates limits requests to a maximum of 1 export per hour.
 */
export async function GET(request: NextRequest) {
  try {
    const { userId } = await requireAuth();

    const supabase = await createServerClient();
    const oneHourAgo = new Date(Date.now() - 3600 * 1000).toISOString();

    // Step 1: Query audit log to enforce the 1-export-per-hour cap
    const { data: recentExports, error: auditError } = await supabase
      .from('audit_log')
      .select('created_at')
      .eq('user_id', userId)
      .eq('action', 'DATA_EXPORTED')
      .gte('created_at', oneHourAgo)
      .limit(1);

    if (auditError) {
      throw auditError;
    }

    if (recentExports && recentExports.length > 0) {
      const { error: errorResponse } = await import('@/lib/security/api-response');
      return errorResponse(
        'RATE_LIMITED',
        'You can only export your personal data once per hour.',
        429
      );
    }

    // Step 2: Fetch all user records from active tables in parallel
    const [tasksRes, habitsRes, habitEntriesRes, journalRes] = await Promise.all([
      supabase.from('tasks').select('*').eq('user_id', userId),
      supabase.from('habits').select('*').eq('user_id', userId),
      supabase.from('habit_entries').select('*').eq('user_id', userId),
      supabase.from('journal_entries').select('*').eq('user_id', userId),
    ]);

    // Check for postgres query errors
    if (tasksRes.error) throw tasksRes.error;
    if (habitsRes.error) throw habitsRes.error;
    if (habitEntriesRes.error) throw habitEntriesRes.error;
    if (journalRes.error) throw journalRes.error;

    // Step 3: Package the JSON payload
    const exportData = {
      meta: {
        application: 'Prodify AI Productivity Dashboard',
        exported_at: new Date().toISOString(),
        user_uuid: userId,
      },
      tasks: tasksRes.data ?? [],
      habits: habitsRes.data ?? [],
      habit_entries: habitEntriesRes.data ?? [],
      journal_entries: journalRes.data ?? [],
    };

    const dateStr = new Date().toISOString().slice(0, 10);
    const filename = `prodify-export-${dateStr}.json`;

    // Step 4: Write audit action prior to serving
    await logAction(userId, 'DATA_EXPORTED', 'profile');

    // Step 5: Stream down JSON attachment
    return new Response(JSON.stringify(exportData, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  } catch (err) {
    return fromError(err);
  }
}
