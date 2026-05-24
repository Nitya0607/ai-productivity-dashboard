import { NextRequest } from 'next/server';
import { requireAuth, sanitizePromptInput, success, error, fromError, ErrorCodes } from '@/lib/security';
import { checkAIRateLimit } from '@/lib/security';
import { getTasks, incrementAICallCount, logAction } from '@/lib/supabase/queries';
import { getFlashModel } from '@/lib/gemini/client';
import { buildFocusPrompt } from '@/lib/gemini/prompts';

/**
 * POST /api/ai/focus
 * Identifies the single most important task for the user to focus on.
 */
export async function POST(request: NextRequest) {
  try {
    const { userId } = await requireAuth();

    // Check rate limit quota
    await checkAIRateLimit(userId);

    // Fetch active open tasks server-side
    const openTasks = await getTasks(userId, 'open');
    if (openTasks.length === 0) {
      return success({
        message: 'No open tasks to analyse',
      });
    }

    // Sanitise task titles prior to building prompt
    const safeTasks = openTasks.map((t) => ({
      ...t,
      title: sanitizePromptInput(t.title),
    }));

    // Build instruction prompt
    const prompt = buildFocusPrompt(safeTasks);

    // Request structured JSON response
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

    // Verify ownership and presence of task_id to prevent hallucinations
    const matchedTask = openTasks.find((t) => t.id === parsed.task_id);
    if (!parsed.task_id || !parsed.task_title || !parsed.reason || !matchedTask) {
      return error(
        ErrorCodes.AI_ERROR,
        'The AI assistant recommended an invalid or missing task entry.',
        502
      );
    }

    // Increment AI calls, log audit, and return prioritization
    await incrementAICallCount(userId);
    await logAction(userId, 'AI_FOCUS_GENERATED', 'task', parsed.task_id);

    return success({
      task_id: parsed.task_id,
      task_title: matchedTask.title, // use official DB title for safety
      reason: parsed.reason,
    });
  } catch (err) {
    return fromError(err);
  }
}
