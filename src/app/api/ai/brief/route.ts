import { NextRequest } from 'next/server';
import { requireAuth, sanitizePromptInput, success, fromError } from '@/lib/security';
import { checkAIRateLimit } from '@/lib/security';
import {
  getBrief,
  saveBrief,
  getTasks,
  getHabits,
  incrementAICallCount,
  logAction,
} from '@/lib/supabase/queries';
import { getFlashModel } from '@/lib/gemini/client';
import { buildBriefPrompt } from '@/lib/gemini/prompts';

/**
 * POST /api/ai/brief
 * Generates or retrieves the cached morning brief for the authenticated user.
 */
export async function POST(request: NextRequest) {
  try {
    const { userId } = await requireAuth();

    // Enforce daily call rate limits
    await checkAIRateLimit(userId);

    const todayStr = new Date().toISOString().slice(0, 10);

    // Step 1: Check cache for today's brief
    const cachedBrief = await getBrief(userId, todayStr);
    if (cachedBrief) {
      return success({
        content: cachedBrief.content,
        cached: true,
      });
    }

    // Step 2: Fetch fresh open tasks and active habits
    const [openTasks, allHabits] = await Promise.all([
      getTasks(userId, 'open'),
      getHabits(userId),
    ]);

    // Step 3: Strictly sanitise text fields to prevent prompt injections
    const safeTasks = openTasks.map((t) => ({
      ...t,
      title: sanitizePromptInput(t.title),
    }));

    const safeHabits = allHabits.map((h) => ({
      name: sanitizePromptInput(h.name),
      streak: h.current_streak,
    }));

    // Step 4: Construct the prompt
    const prompt = buildBriefPrompt(safeTasks, safeHabits);

    // Step 5: Query Gemini 1.5 Flash
    const model = getFlashModel();
    const result = await model.generateContent(prompt);
    const content = result.response.text().trim();

    if (!content) {
      throw new Error('Gemini API returned empty briefing content.');
    }

    // Step 6: Cache today's brief, increment AI calls, log audit, and return
    await saveBrief(userId, todayStr, content);
    await incrementAICallCount(userId);
    await logAction(userId, 'AI_BRIEF_GENERATED', 'ai_brief');

    return success({
      content,
      cached: false,
    });
  } catch (err) {
    return fromError(err);
  }
}
