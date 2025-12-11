// Utility helper for composing Tailwind CSS class names.
// Combines clsx (conditional classes) with tailwind-merge (conflict resolution).
// This keeps JSX className props readable and avoids duplicated or conflicting classes.
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Merge multiple class name values into a single Tailwind-friendly string.
 * - Accepts strings, arrays, objects, and conditional expressions.
 * - Automatically resolves Tailwind conflicts (e.g., "px-2 px-4" → "px-4").
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
