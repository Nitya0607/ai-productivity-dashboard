/**
 * @file src/lib/supabase/queries/journal.ts
 * All database query functions for the `journal_entries` table.
 *
 * Security contract: `userId` is always sourced from the verified server
 * session. Journal content is treated as sensitive — it is never logged
 * and is only returned to the requesting user.
 */

import 'server-only';

import type { JournalEntry, MoodLabel } from '@/types';
import { countWords } from '@/lib/utils';
import { createServerClient } from '@/lib/supabase/server';
import { assertNoError } from './_error';

// ---------------------------------------------------------------------------
// Read operations
// ---------------------------------------------------------------------------

/**
 * Returns the journal entry for a specific calendar date, or null if the
 * user has not written one for that date.
 *
 * @param userId - The verified server-session user ID.
 * @param date   - Calendar date in "YYYY-MM-DD" format.
 * @returns      The JournalEntry or null if not found.
 * @throws       APIError on database failure.
 */
export async function getJournalEntry(
  userId: string,
  date: string,
): Promise<JournalEntry | null> {
  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from('journal_entries')
    .select('*')
    .eq('user_id', userId)
    .eq('entry_date', date)
    .maybeSingle();

  assertNoError(error);
  return data as JournalEntry | null;
}

/**
 * Returns the most recent journal entries for `userId`, ordered by
 * entry_date descending (newest first).
 *
 * @param userId - The verified server-session user ID.
 * @param limit  - Maximum number of entries to return. Defaults to 10.
 * @returns      An array of JournalEntry objects (may be empty).
 * @throws       APIError on database failure.
 */
export async function getJournalHistory(
  userId: string,
  limit = 10,
): Promise<JournalEntry[]> {
  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from('journal_entries')
    .select('*')
    .eq('user_id', userId)
    .order('entry_date', { ascending: false })
    .limit(limit);

  assertNoError(error);
  return (data ?? []) as JournalEntry[];
}

// ---------------------------------------------------------------------------
// Write operations
// ---------------------------------------------------------------------------

/**
 * Creates or updates (upserts) a journal entry for a given date.
 * Automatically computes and persists the word count from the content.
 * Conflict resolution is on (user_id, entry_date) — only one entry per day.
 *
 * @param userId  - The verified server-session user ID.
 * @param date    - Calendar date in "YYYY-MM-DD" format.
 * @param content - The journal text (validated upstream by journalEntrySchema).
 * @returns       The created or updated JournalEntry.
 * @throws        APIError on database failure.
 */
export async function upsertJournalEntry(
  userId: string,
  date: string,
  content: string,
): Promise<JournalEntry> {
  const supabase = await createServerClient();

  const word_count = countWords(content);

  const { data, error } = await supabase
    .from('journal_entries')
    .upsert(
      {
        user_id: userId, // always server-sourced
        entry_date: date,
        content,
        word_count,
        // Preserve mood and ai_reflection from existing row on update by
        // not specifying them here — upsert with onConflict will merge.
      },
      { onConflict: 'user_id,entry_date' },
    )
    .select()
    .single();

  assertNoError(error, 'Failed to save journal entry.');
  return data as JournalEntry;
}

/**
 * Saves an AI-generated mood classification and reflection text onto an
 * existing journal entry. Does not overwrite the user's written content.
 *
 * @param userId     - The verified server-session user ID.
 * @param date       - Calendar date of the entry to update.
 * @param mood       - AI-classified mood label.
 * @param reflection - AI-generated reflection text (Markdown).
 * @throws           APIError on database failure.
 */
export async function saveJournalInsight(
  userId: string,
  date: string,
  mood: MoodLabel,
  reflection: string,
): Promise<void> {
  const supabase = await createServerClient();

  const { error } = await supabase
    .from('journal_entries')
    .update({ mood, ai_reflection: reflection })
    .eq('user_id', userId)
    .eq('entry_date', date);

  assertNoError(error, 'Failed to save journal AI insight.');
}
