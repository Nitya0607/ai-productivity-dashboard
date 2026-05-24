/**
 * @file src/lib/security/index.ts
 * Barrel export for all security-related utilities.
 * Import from this folder path directly to ensure consistent usage.
 *
 * @example
 * ```ts
 * import { requireAuth, sanitizeTaskTitle, success } from '@/lib/security';
 * ```
 */

export { requireAuth, requireOwnership } from './auth-guard';
export type { AuthContext } from './auth-guard';

export {
  sanitizeText,
  sanitizePromptInput,
  sanitizeTaskTitle,
  sanitizeJournalContent,
  validateUUID,
} from './input-sanitizer';

export { checkAIRateLimit } from './rate-limiter';

export { success, error, fromError, ErrorCodes } from './api-response';
export type { ErrorCode } from './api-response';
