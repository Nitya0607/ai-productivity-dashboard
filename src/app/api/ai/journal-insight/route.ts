import { NextRequest } from 'next/server';
import { requireAuth, sanitizePromptInput, success, error, fromError, ErrorCodes } from '@/lib/security';
import { checkAIRateLimit } from '@/lib/security';
import { getJournalEntry, saveJournalInsight, incrementAICallCount, logAction } from '@/lib/supabase/queries';
import { getFlashModel } from '@/lib/gemini/client';
import { buildJournalInsightPrompt } from '@/lib/gemini/prompts';

/**
 * POST /api/ai/journal-insight
 * Computes an AI reflection and sentiment analysis on a specific journal entry.
 */
export async function POST(request: NextRequest) {
  try {
    const { userId } = await requireAuth();

    // Check rate limit quota
    await checkAIRateLimit(userId);

    // Safely parse body
    let body: any;
    try {
      body = await request.json();
    } catch {
      return error(
        ErrorCodes.VALIDATION_ERROR,
        'Request body must be valid JSON.',
        400
      );
    }

    const { entry_date } = body;
    if (!entry_date || !/^\d{4}-\d{2}-\d{2}$/.test(entry_date)) {
      return error(
        ErrorCodes.VALIDATION_ERROR,
        'Please supply a valid entry_date in YYYY-MM-DD format.',
        422
      );
    }

    // Fetch journal entry directly from DB to verify authorship and content
    const entry = await getJournalEntry(userId, entry_date);
    if (!entry || !entry.content.trim()) {
      return error(
        ErrorCodes.VALIDATION_ERROR,
        'No journal entry found for this date. Write an entry first.',
        404
      );
    }

    if (entry.word_count < 20) {
      return error(
        ErrorCodes.VALIDATION_ERROR,
        'Your journal entry must be at least 20 words to request an insight.',
        422
      );
    }

    // Sanitise the content before prompt injection
    const safeContent = sanitizePromptInput(entry.content);

    // Build the analysis prompt
    const prompt = buildJournalInsightPrompt(safeContent);

    // Query Gemini 1.5 Flash in strict JSON mode
    const model = getFlashModel({ json: true });
    const result = await model.generateContent(prompt);

    const rawText = result.response.text().trim();

    // Safely parse JSON output, stripping backticks if present
    let jsonText = rawText;
    if (jsonText.startsWith('```')) {
      jsonText = jsonText.replace(/^```json\s*/i, '').replace(/```$/, '').trim();
    }

    let parsed: any;
    try {
      parsed = JSON.parse(jsonText);
    } catch {
      return error(
        ErrorCodes.AI_ERROR,
        'The AI assistant returned a malformed response format. Please try again.',
        502
      );
    }

    // Validate mood output matches enum criteria
    const validMoods = ['positive', 'neutral', 'negative'];
    const mood = parsed.mood?.toLowerCase().trim();
    const reflection = parsed.reflection?.trim();

    if (!mood || !validMoods.includes(mood) || !reflection) {
      return error(
        ErrorCodes.AI_ERROR,
        'The AI assistant returned an invalid mood classification or missing reflection.',
        502
      );
    }

    // Save insight details to database
    await saveJournalInsight(userId, entry_date, mood, reflection);

    // Increment AI calls, log audit, and return
    await incrementAICallCount(userId);
    await logAction(userId, 'AI_JOURNAL_INSIGHT_GENERATED', 'journal_entry', entry.id);

    return success({
      mood,
      reflection,
    });
  } catch (err) {
    return fromError(err);
  }
}
