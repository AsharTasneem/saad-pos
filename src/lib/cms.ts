/**
 * Guards for CMS data. Every list and every piece of text from Payload goes through these before it renders,
 * so a missing, empty or malformed value hides that part of the page instead of breaking it.
 */

/** The value as an array (null and undefined entries removed), or [] when it is not an array. */
export function list<T>(value: readonly (T | null | undefined)[] | null | undefined): T[] {
  return Array.isArray(value) ? (value.filter((v) => v !== null && v !== undefined) as T[]) : []
}

/** True only for a real, non-empty array. */
export const hasItems = (value: unknown): value is unknown[] => Array.isArray(value) && value.length > 0

/** The string when it holds visible text, otherwise null. */
export function text(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value : null
}
