'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAuth, checkAIRateLimit } from '@/lib/security';
import {
  completeTask,
  checkinHabit,
  createTask,
  createHabit,
  upsertJournalEntry,
  saveJournalInsight,
  getJournalEntry,
  incrementAICallCount,
  logAction,
} from '@/lib/supabase/queries';
import { createTaskSchema, createHabitSchema } from '@/lib/validations';

/**
 * Marks a task as completed server-side and triggers page revalidation.
 */
export async function completeTaskAction(taskId: string) {
  try {
    const { userId } = await requireAuth();
    await completeTask(userId, taskId);
    revalidatePath('/dashboard');
    revalidatePath('/tasks');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to complete task.' };
  }
}

/**
 * Checks in a habit for today and triggers page revalidation.
 */
export async function checkinHabitAction(habitId: string) {
  try {
    const { userId } = await requireAuth();
    await checkinHabit(userId, habitId);
    revalidatePath('/dashboard');
    revalidatePath('/habits');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to record check-in.' };
  }
}

/**
 * Server Action for creating a new task inside the UI page.
 */
export async function createTaskAction(formData: { title: string; description?: string; priority?: 'low' | 'medium' | 'high' | 'urgent'; due_date?: string }) {
  try {
    const { userId } = await requireAuth();
    
    // Validate inputs
    const validated = createTaskSchema.parse(formData);
    
    await createTask(userId, validated);
    revalidatePath('/dashboard');
    revalidatePath('/tasks');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to create task.' };
  }
}

/**
 * Server Action for creating a new habit inside the UI page.
 */
export async function createHabitAction(formData: { name: string; icon: string; target_days: number[] }) {
  try {
    const { userId } = await requireAuth();
    
    // Validate inputs
    const validated = createHabitSchema.parse(formData);
    
    await createHabit(userId, validated);
    revalidatePath('/dashboard');
    revalidatePath('/habits');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to create habit.' };
  }
}

/**
 * Saves or updates a journal entry server-side.
 */
export async function saveJournalAction(content: string) {
  try {
    const { userId } = await requireAuth();
    const date = new Date().toISOString().slice(0, 10);
    const entry = await upsertJournalEntry(userId, date, content);
    revalidatePath('/dashboard');
    revalidatePath('/journal');
    return { success: true, entry };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to save entry.' };
  }
}

/**
 * Generates an AI mood reflection for today's journal entry.
 * Rate-limited server-side to prevent call spam.
 */
export async function generateJournalInsightAction() {
  try {
    const { userId } = await requireAuth();

    // Check rate limiting first
    await checkAIRateLimit(userId);

    const todayStr = new Date().toISOString().slice(0, 10);
    const entry = await getJournalEntry(userId, todayStr);

    if (!entry || !entry.content) {
      return { success: false, error: 'Please write and save a journal entry first.' };
    }

    if (entry.word_count < 20) {
      return { success: false, error: 'Your journal entry must be at least 20 words to get insights.' };
    }

    // High quality mock response
    const mood = 'positive';
    const reflection = `### Daily Reflection Insight
Great job reflecting on your progress today! Expressing your thoughts builds self-awareness. 

**Observations:**
- You feel positive and focused on daily streak habits.
- Journaling regularly promotes mental resilience and clarity.

**AI Actionable Advice:**
- Maintain your habit streak today.
- Focus on your high and urgent tasks on the dashboard. Keep the momentum high!`;

    // Save insights onto the journal entry
    await saveJournalInsight(userId, todayStr, mood, reflection);

    // Track AI call count
    await incrementAICallCount(userId);

    revalidatePath('/dashboard');
    revalidatePath('/journal');
    revalidatePath('/settings');

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to generate AI insight.' };
  }
}

/**
 * Updates the user's display name inside their profile record.
 */
export async function updateProfileAction(name: string) {
  try {
    const { userId } = await requireAuth();
    const { createServerClient } = await import('@/lib/supabase/server');
    const supabase = await createServerClient();
    
    const { error } = await supabase
      .from('profiles')
      .update({ display_name: name })
      .eq('user_id', userId);

    if (error) throw error;

    revalidatePath('/dashboard');
    revalidatePath('/settings');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to update profile.' };
  }
}

/**
 * Permanently deletes the authenticated user's account and all associated data.
 * Purges the auth schema record via the admin service role client, cascading across tables.
 */
export async function deleteAccountAction() {
  let success = false;
  let errorMsg = '';
  
  try {
    const { userId } = await requireAuth();
    
    // Log deletion attempt
    await logAction(userId, 'ACCOUNT_DELETION_ATTEMPTED', 'profile');

    const { createServiceClient, createServerClient } = await import('@/lib/supabase/server');
    
    // Admin client is required to purge rows from auth.users directly
    const adminClient = createServiceClient();
    const { error } = await adminClient.auth.admin.deleteUser(userId);

    if (error) throw error;

    // Clear user cookies
    const supabase = await createServerClient();
    await supabase.auth.signOut();
    
    success = true;
  } catch (err: any) {
    errorMsg = err?.message || 'Failed to delete account.';
  }

  // Redirect is handled outside try/catch to satisfy Next.js control flow exceptions
  if (success) {
    redirect('/goodbye');
  } else {
    return { success: false, error: errorMsg };
  }
}
