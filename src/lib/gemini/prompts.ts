import 'server-only';

import type { Task } from '@/types';

/**
 * Builds the prompt string for the daily morning productivity brief.
 * Serializes the user's active tasks and habit streaks to provide tailored encouragement.
 */
export function buildBriefPrompt(
  tasks: Task[],
  habits: { name: string; streak: number }[]
): string {
  const taskList = tasks.length > 0
    ? tasks.map((t) => `- ${t.title} (${t.priority} priority, due: ${t.due_date || 'No due date'})`).join('\n')
    : 'No open tasks listed.';

  const habitList = habits.length > 0
    ? habits.map((h) => `- ${h.name} (${h.streak} day streak)`).join('\n')
    : 'No active habits tracked.';

  return `You are a productivity assistant. Write a friendly 3-4 sentence morning summary based on this data. Focus on encouragement and priorities.

Tasks:
${taskList}

Habits:
${habitList}

Do not make up information not in the data.`;
}

/**
 * Builds the prompt string for the Focus Coach.
 * Asks Gemini to select the single most important task and explain why in one sentence in JSON format.
 */
export function buildFocusPrompt(tasks: Task[]): string {
  const taskList = tasks.map(
    (t) => `- ID: ${t.id} | Title: ${t.title} | Priority: ${t.priority} | Due: ${t.due_date || 'None'}`
  ).join('\n');

  return `You are a task prioritization expert. Given these open tasks, recommend the single most important one to work on right now and explain why in one sentence.

Return ONLY valid JSON matching this schema:
{
  "task_id": "The exact ID of the recommended task from the list",
  "task_title": "The exact title of the recommended task",
  "reason": "One clear sentence explaining why this task is the top priority"
}

Tasks:
${taskList}`;
}

/**
 * Builds the prompt string for the Journal Mood & Reflection insight analyzer.
 * Processes the sanitised journal entry text and requests a sentiment and reflection in JSON format.
 */
export function buildJournalInsightPrompt(content: string): string {
  return `You are a supportive journal assistant. Read this journal entry and return ONLY valid JSON with two fields: mood (must be exactly one of: positive, neutral, negative) and reflection (one supportive sentence under 150 characters).

Return ONLY valid JSON matching this schema:
{
  "mood": "positive | neutral | negative",
  "reflection": "A supportive sentence under 150 characters based on their entry"
}

Entry:
${content}`;
}

/**
 * Builds the prompt string for task suggestions.
 * Suggests three new tasks that would fit well alongside existing ones, in JSON format.
 */
export function buildTaskSuggestPrompt(existingTasks: string[]): string {
  const taskList = existingTasks.length > 0
    ? existingTasks.map((t) => `- ${t}`).join('\n')
    : 'None';

  return `You are a productivity planner. Based on these existing tasks, suggest 3 new actionable tasks that would complement them well.

Return ONLY valid JSON matching this schema:
{
  "suggestions": [
    "Actionable task suggestion 1",
    "Actionable task suggestion 2",
    "Actionable task suggestion 3"
  ]
}

Existing tasks:
${taskList}`;
}
