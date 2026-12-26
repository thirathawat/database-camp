import type { PositionedDocument } from 'modules/admin/types';

/**
 * Finds the position after the last of some topics or lessons.
 *
 * @example
 * ```ts
 * findNextPosition(topics) // 8
 * ```
 */
export default function findNextPosition(
  documents: PositionedDocument[],
): number {
  return Math.max(0, ...documents.map(({ content }) => content.position)) + 1;
}
