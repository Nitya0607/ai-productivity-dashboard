import { NextRequest } from 'next/server';
import { requireAuth, sanitizeTaskTitle, success, fromError } from '@/lib/security';
import { createTask, getTasks, logAction } from '@/lib/supabase/queries';
import { createTaskSchema } from '@/lib/validations';

/**
 * GET /api/tasks
 * Returns all tasks for the authenticated user, optionally filtered by status and priority.
 */
export async function GET(request: NextRequest) {
  try {
    const { userId } = await requireAuth();

    // Parse query parameters
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || undefined;
    const priority = searchParams.get('priority') || undefined;

    // Validate parameters against the database enum structures
    const validStatus =
      status === 'open' || status === 'completed' || status === 'archived'
        ? status
        : undefined;

    const validPriority =
      priority === 'low' || priority === 'medium' || priority === 'high' || priority === 'urgent'
        ? priority
        : undefined;

    const tasks = await getTasks(userId, validStatus, validPriority);
    return success(tasks);
  } catch (err) {
    return fromError(err);
  }
}

/**
 * POST /api/tasks
 * Creates a new task for the authenticated user.
 */
export async function POST(request: NextRequest) {
  try {
    const { userId } = await requireAuth();

    // Parse body safely
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      const { error: errorResponse } = await import('@/lib/security/api-response');
      return errorResponse(
        'VALIDATION_ERROR',
        'Request body must be valid JSON.',
        400
      );
    }

    // Validate structure using Zod
    const validationResult = createTaskSchema.safeParse(body);
    if (!validationResult.success) {
      const fieldErrors = validationResult.error.flatten().fieldErrors;
      const { error: errorResponse } = await import('@/lib/security/api-response');
      return errorResponse(
        'VALIDATION_ERROR',
        'Validation failed for task parameters.',
        422,
        fieldErrors
      );
    }

    const { data } = validationResult;

    // Apply strict sanitisation to user-supplied text
    const sanitizedTitle = sanitizeTaskTitle(data.title);

    // Build creation payload
    const taskPayload = {
      ...data,
      title: sanitizedTitle,
    };

    // Insert task into Supabase using verified server user ID
    const task = await createTask(userId, taskPayload);

    // Audit log the creation using the fire-and-forget logging utility
    await logAction(userId, 'CREATE_TASK', 'task', task.id);

    return success(task, 201);
  } catch (err) {
    return fromError(err);
  }
}
