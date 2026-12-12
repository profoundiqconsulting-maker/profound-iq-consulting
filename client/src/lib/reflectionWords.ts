export const MIN_REFLECTION_WORDS = 50;

/**
 * Count words in a reflection value, which may contain editor HTML.
 */
export function countReflectionWords(reflection: string): number {
  return reflection
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}
