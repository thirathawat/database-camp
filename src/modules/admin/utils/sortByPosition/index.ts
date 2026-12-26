import type { PositionedDocument } from 'modules/admin/types';

/**
 * Puts topics or lessons in the order in which learners see them: by position,
 * then title, then ID. Texts are compared by code, as the server does.
 *
 * @example
 * ```ts
 * sortByPosition(topics).map((topic) => topic.content.title)
 * ```
 */
export default function sortByPosition<Document extends PositionedDocument>(
  documents: Document[],
): Document[] {
  return documents.toSorted(
    (a, b) =>
      a.content.position - b.content.position ||
      compareTexts(a.content.title, b.content.title) ||
      compareTexts(a.id, b.id),
  );
}

function compareTexts(a: string, b: string) {
  return a < b ? -1 : Number(a > b);
}
