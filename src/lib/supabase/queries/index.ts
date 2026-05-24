/**
 * @file src/lib/supabase/queries/index.ts
 * Barrel export for all database query functions.
 * Import from this file at call sites rather than from individual modules.
 *
 * @example
 * ```ts
 * import { getTasks, createTask } from '@/lib/supabase/queries'
 * ```
 */

export * from './tasks';
export * from './habits';
export * from './journal';
export * from './ai';
export * from './audit';
