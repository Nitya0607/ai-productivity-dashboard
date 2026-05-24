/**
 * @file src/lib/utils.ts
 * Shared utility functions used across the application.
 */

import { clsx, type ClassValue } from 'clsx';

// ---------------------------------------------------------------------------
// Styling
// ---------------------------------------------------------------------------

/**
 * Merges class names using clsx.
 * Use this instead of string concatenation to handle conditional classes cleanly.
 *
 * @param inputs - Any number of clsx-compatible class values.
 * @returns A single merged class string.
 *
 * @example
 * cn('base-class', isActive && 'active', { 'disabled': !enabled })
 */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}

// ---------------------------------------------------------------------------
// Date / Time
// ---------------------------------------------------------------------------

/**
 * Formats a date into a human-readable string using the user's locale.
 * Output example: "May 24, 2026"
 *
 * @param date - A Date object or an ISO-8601 date string.
 * @returns A locale-formatted date string.
 */
export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Returns a time-of-day greeting appropriate for the current local hour.
 *
 * - 05:00–11:59 → "Good morning"
 * - 12:00–16:59 → "Good afternoon"
 * - 17:00–20:59 → "Good evening"
 * - 21:00–04:59 → "Good night"
 *
 * @returns A greeting string.
 */
export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  if (hour >= 17 && hour < 21) return 'Good evening';
  return 'Good night';
}

// ---------------------------------------------------------------------------
// String utilities
// ---------------------------------------------------------------------------

/**
 * Truncates a string to a maximum length, appending an ellipsis if cut.
 *
 * @param str - The original string.
 * @param length - Maximum number of characters before truncation.
 * @returns The original string or a truncated version ending in "…".
 *
 * @example
 * truncate("Hello, world!", 5) // "Hello…"
 */
export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + '…';
}

/**
 * Counts the number of words in a string.
 * Words are separated by one or more whitespace characters.
 * Returns 0 for empty or whitespace-only strings.
 *
 * @param str - The string to analyse.
 * @returns The word count.
 *
 * @example
 * countWords("Hello world") // 2
 * countWords("")            // 0
 */
export function countWords(str: string): number {
  const trimmed = str.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}
