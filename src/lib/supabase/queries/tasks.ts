/**
 * @file src/lib/supabase/queries/tasks.ts
 * All database query functions for the `tasks` table.
 *
 * Security contract: every function receives `userId` from the verified server
 * session (never from the request body) and adds it as a filter on every
 * query so that RLS is supplemented by application-level isolation.
 */

import 'server-only';

import type { Task, TaskStatus, TaskPriority } from '@/types';
import type { CreateTaskInput, UpdateTaskInput } from '@/lib/validations';
import { createServerClient } from '@/lib/supabase/server';
import { assertNoError } from './_error';

// ---------------------------------------------------------------------------
// Read operations
// ---------------------------------------------------------------------------

/**
 * Returns all tasks belonging to `userId`, optionally filtered by status
 * and/or priority. Results are ordered: open tasks first, then by created_at
 * descending so the newest tasks appear at the top within each group.
 *
 * @param userId   - The verified server-session user ID.
 * @param status   - Optional status filter ('open' | 'completed' | 'archived').
 * @param priority - Optional priority filter ('low' | 'medium' | 'high' | 'urgent').
 * @returns        An array of Task objects (may be empty).
 * @throws         APIError on database failure.
 */
export async function getTasks(
  userId: string,
  status?: TaskStatus,
  priority?: TaskPriority,
): Promise<Task[]> {
  const supabase = await createServerClient();

  let query = supabase
    .from('tasks')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (status !== undefined) {
    query = query.eq('status', status);
  }
  if (priority !== undefined) {
    query = query.eq('priority', priority);
  }

  const { data, error } = await query;
  assertNoError(error);
  return (data ?? []) as Task[];
}

/**
 * Returns a single task by its ID, verifying it belongs to `userId`.
 * Returns null if no matching task is found (instead of throwing).
 *
 * @param userId - The verified server-session user ID.
 * @param taskId - The UUID of the task to fetch.
 * @returns      The Task object or null if not found.
 * @throws       APIError on database failure.
 */
export async function getTaskById(
  userId: string,
  taskId: string,
): Promise<Task | null> {
  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('id', taskId)
    .eq('user_id', userId) // ownership check
    .maybeSingle();

  assertNoError(error);
  return data as Task | null;
}

// ---------------------------------------------------------------------------
// Write operations
// ---------------------------------------------------------------------------

/**
 * Creates a new task owned by `userId`.
 * The `user_id` is always set server-side — it is never taken from `data`.
 *
 * @param userId - The verified server-session user ID.
 * @param data   - Validated CreateTaskInput from the Zod schema.
 * @returns      The newly created Task.
 * @throws       APIError on database failure.
 */
export async function createTask(
  userId: string,
  data: CreateTaskInput,
): Promise<Task> {
  const supabase = await createServerClient();

  const { data: task, error } = await supabase
    .from('tasks')
    .insert({
      user_id: userId, // always server-sourced
      title: data.title,
      description: data.description ?? null,
      priority: data.priority ?? 'medium',
      status: 'open',
      due_date: data.due_date ?? null,
    })
    .select()
    .single();

  assertNoError(error, 'Failed to create task.');
  return task as Task;
}

/**
 * Applies a partial update to an existing task.
 * Verifies ownership via `user_id` filter — a missing row throws NOT_FOUND.
 *
 * @param userId - The verified server-session user ID.
 * @param taskId - The UUID of the task to update.
 * @param data   - Validated UpdateTaskInput (all fields optional).
 * @returns      The updated Task.
 * @throws       APIError on database failure or not-found.
 */
export async function updateTask(
  userId: string,
  taskId: string,
  data: UpdateTaskInput,
): Promise<Task> {
  const supabase = await createServerClient();

  // Build only the fields that were provided — prevents overwriting with undefined.
  const patch: Record<string, unknown> = {};
  if (data.title !== undefined) patch.title = data.title;
  if (data.description !== undefined) patch.description = data.description;
  if (data.status !== undefined) patch.status = data.status;
  if (data.priority !== undefined) patch.priority = data.priority;
  if (data.due_date !== undefined) patch.due_date = data.due_date;

  const { data: task, error } = await supabase
    .from('tasks')
    .update(patch)
    .eq('id', taskId)
    .eq('user_id', userId) // ownership check
    .select()
    .single();

  assertNoError(error, 'Failed to update task.');
  return task as Task;
}

/**
 * Permanently deletes a task.
 * Verifies ownership via `user_id` filter so users can only delete their own tasks.
 *
 * @param userId - The verified server-session user ID.
 * @param taskId - The UUID of the task to delete.
 * @throws       APIError on database failure.
 */
export async function deleteTask(userId: string, taskId: string): Promise<void> {
  const supabase = await createServerClient();

  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('id', taskId)
    .eq('user_id', userId); // ownership check

  assertNoError(error, 'Failed to delete task.');
}

/**
 * Marks a task as completed and records the completion timestamp.
 * Equivalent to `updateTask` with `{ status: 'completed', completed_at: now }`,
 * but expressed as a dedicated function for clarity at call sites.
 *
 * @param userId - The verified server-session user ID.
 * @param taskId - The UUID of the task to complete.
 * @returns      The updated Task with status 'completed'.
 * @throws       APIError on database failure or not-found.
 */
export async function completeTask(userId: string, taskId: string): Promise<Task> {
  const supabase = await createServerClient();

  const { data: task, error } = await supabase
    .from('tasks')
    .update({
      status: 'completed',
      completed_at: new Date().toISOString(),
    })
    .eq('id', taskId)
    .eq('user_id', userId) // ownership check
    .select()
    .single();

  assertNoError(error, 'Failed to complete task.');
  return task as Task;
}
