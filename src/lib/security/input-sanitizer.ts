/**
 * @file src/lib/security/input-sanitizer.ts
 * Input sanitisation utilities for all user-supplied content.
 *
 * Addresses two threat vectors:
 *  1. XSS — strips HTML tags so user content is never rendered as markup.
 *  2. Prompt injection — removes well-known jailbreak patterns before any
 *     text is forwarded to the Gemini API.
 *
 * These functions are used server-side only (they import no browser APIs), but
 * the `validateUUID` helper is also safe to call on the client.
 *
 * Design note: sanitisation here is a defence-in-depth layer. Zod schemas
 * enforce type and length constraints; sanitisation enforces content safety.
 */

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/**
 * Removes all HTML/XML tags from a string using a simple regex.
 * This is not a full HTML parser — it handles the common tag shapes
 * `<tag>`, `<tag attr="val">`, `</tag>`, `<tag/>` and their uppercase forms.
 *
 * For richer sanitisation in a render context, use a library like DOMPurify
 * on the client. This helper is for server-side content safety only.
 */
function stripHtmlTags(input: string): string {
  return input.replace(/<[^>]*>/g, '');
}

// ---------------------------------------------------------------------------
// Core sanitizer
// ---------------------------------------------------------------------------

/**
 * The maximum character length enforced by `sanitizeText`.
 * Matches `MAX_JOURNAL_CHARS` from constants. Override per-function as needed.
 */
const ABSOLUTE_MAX_CHARS = 10_000;

/**
 * Base sanitiser applied to all user text input.
 *
 * 1. Strips all HTML tags (XSS prevention).
 * 2. Trims leading/trailing whitespace.
 * 3. Truncates to `maxLength` characters (default 10 000).
 *
 * @param input     - Raw user-supplied string.
 * @param maxLength - Maximum characters to retain. Defaults to 10 000.
 * @returns         Cleaned string.
 */
export function sanitizeText(
  input: string,
  maxLength = ABSOLUTE_MAX_CHARS,
): string {
  const stripped = stripHtmlTags(input);
  const trimmed = stripped.trim();
  return trimmed.slice(0, maxLength);
}

// ---------------------------------------------------------------------------
// Prompt injection sanitizer
// ---------------------------------------------------------------------------

/**
 * Patterns that are characteristic of prompt injection attacks.
 * Each entry is a regex that matches a known jailbreak phrase or technique.
 * Flags: `gi` — case-insensitive, global replacement.
 */
const PROMPT_INJECTION_PATTERNS: ReadonlyArray<{
  pattern: RegExp;
  replacement: string | ((match: string) => string);
}> = [
  // Role-override attempts
  { pattern: /ignore\s+(?:all\s+)?(?:previous\s+)?instructions?/gi, replacement: '' },
  // Fake system/assistant turn injection
  { pattern: /^system\s*:/gim, replacement: '' },
  { pattern: /^assistant\s*:/gim, replacement: '' },
  // Dangerous HTML elements (belt-and-suspenders after stripHtmlTags)
  { pattern: /<script[\s\S]*?<\/script>/gi, replacement: '' },
  { pattern: /<iframe[\s\S]*?<\/iframe>/gi, replacement: '' },
  { pattern: /<object[\s\S]*?<\/object>/gi, replacement: '' },
  // Self-closing dangerous tags
  { pattern: /<(?:script|iframe|object)[^>]*\/>/gi, replacement: '' },
  // Repeated character sequences of 10+ — common in token-budget attacks
  { pattern: /(.)\1{9,}/g, replacement: (match: string) => match[0]!.repeat(3) },
];

/**
 * Sanitises free-form text before it is embedded in an AI prompt.
 *
 * Applies `sanitizeText` first, then removes known prompt-injection patterns.
 * The output is safe to include in a Gemini API request as user context.
 *
 * @param input - Raw user-supplied string (e.g. journal content, task title).
 * @returns     Sanitised string with injection patterns neutralised.
 *
 * @example
 * ```ts
 * const safeContent = sanitizePromptInput(journalEntry.content)
 * const prompt = `Analyse the following journal entry:\n\n${safeContent}`
 * ```
 */
export function sanitizePromptInput(input: string): string {
  let text = sanitizeText(input);

  for (const { pattern, replacement } of PROMPT_INJECTION_PATTERNS) {
    text = text.replace(pattern, replacement as any);
  }

  // Final trim to clean up any whitespace left by removals.
  return text.trim();
}

// ---------------------------------------------------------------------------
// Domain-specific sanitizers
// ---------------------------------------------------------------------------

/** Maximum characters in a task title (mirrors `MAX_TASK_TITLE_CHARS`). */
const MAX_TASK_TITLE = 280;

/**
 * Sanitises a task title: strips HTML tags, trims, and enforces max length.
 *
 * @param input - Raw task title from user input.
 * @returns     Cleaned title string (max 280 chars).
 */
export function sanitizeTaskTitle(input: string): string {
  return sanitizeText(input, MAX_TASK_TITLE);
}

/**
 * Sanitises a journal entry: strips HTML tags, trims, and enforces max length.
 *
 * @param input - Raw journal text from user input.
 * @returns     Cleaned journal text (max 10 000 chars).
 */
export function sanitizeJournalContent(input: string): string {
  return sanitizeText(input, ABSOLUTE_MAX_CHARS);
}

// ---------------------------------------------------------------------------
// UUID validator
// ---------------------------------------------------------------------------

/**
 * UUID v4 regex — lowercase hex with canonical hyphen grouping.
 * Accepts both upper and lower case for resilience.
 */
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Returns `true` if `id` is a syntactically valid UUID v4 string.
 *
 * Use this to validate dynamic route parameters before passing them to
 * query functions — rejects path traversal and SQL injection attempts that
 * rely on non-UUID values reaching the database layer.
 *
 * @param id - The string to validate.
 * @returns  `true` if the string matches the UUID v4 format.
 *
 * @example
 * ```ts
 * if (!validateUUID(params.taskId)) {
 *   return error(ErrorCodes.NOT_FOUND, 'Task not found.', 404)
 * }
 * ```
 */
export function validateUUID(id: string): boolean {
  return UUID_REGEX.test(id);
}
