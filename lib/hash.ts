/**
 * Stable, deterministic hash for deriving card/question IDs from their text.
 * Same input always produces the same ID, which is what lets flashcard
 * progress in localStorage survive re-generating the same deck.
 */
export function stableHash(input: string): string {
  const normalized = input.trim().toLowerCase();
  let hash = 5381;
  for (let i = 0; i < normalized.length; i++) {
    hash = (hash * 33) ^ normalized.charCodeAt(i);
  }
  return (hash >>> 0).toString(36);
}
