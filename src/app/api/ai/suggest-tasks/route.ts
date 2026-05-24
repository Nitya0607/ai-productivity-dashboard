import { NextRequest } from 'next/server';
import { requireAuth, sanitizePromptInput, success, error, fromError, ErrorCodes } from '@/lib/security';
import { checkAIRateLimit } from '@/lib/security';
import { getTasks, incrementAICallCount, logAction } from '@/lib/supabase/queries';
import { getFlashModel } from '@/lib/gemini/client';
import { buildTaskSuggestPrompt } from '@/lib/gemini/prompts';

/**
 * POST /api/ai/suggest-tasks
 * Generates 3 smart actionable task suggestions based on the user's current open tasks.
 */
export async function POST(request: NextRequest) {
  try {
    const { userId } = await requireAuth();

    // Verify rate limit cap
    await checkAIRateLimit(userId);

    // Fetch existing open tasks fresh from database
    const openTasks = await getTasks(userId, 'open');

    // Sanitise current task titles
    const safeExistingTitles = openTasks.map((t) => sanitizePromptInput(t.title));

    // Construct suggestion prompt
    const prompt = buildTaskSuggestPrompt(safeExistingTitles);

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

    const suggestions = parsed.suggestions;

    // Validate structure: must be an array of exactly 3 non-empty strings
    if (
      !Array.isArray(suggestions) ||
      suggestions.length !== 3 ||
      suggestions.some((s) => typeof s !== 'string' || !s.trim())
    ) {
      return error(
        ErrorCodes.AI_ERROR,
        'The AI assistant failed to return exactly 3 actionable task suggestions.',
        502
      );
    }

    // Clean suggestions list
    const cleanSuggestions = suggestions.map((s) => s.trim());

    // Increment AI calls, log audit, and return
    await incrementAICallCount(userId);
    await logAction(userId, 'AI_TASKS_SUGGESTED', 'task');

    return success({
      suggestions: cleanSuggestions,
    });
  } catch (err) {
    return fromError(err);
  }
}
