import { useRef } from 'react';
import isSameContent from 'modules/admin/utils/isSameContent';
import type { ContentCollection } from 'modules/api/constants';
import createDocument from 'modules/api/services/createDocument';
import fetchDocuments from 'modules/api/services/fetchDocuments';
import saveDocument from 'modules/api/services/saveDocument';
import type { ContentDocuments } from 'modules/api/types';
import getProblem from 'modules/api/utils/getProblem';
import isOutcomeUnknown from 'modules/api/utils/isOutcomeUnknown';
import type {
  UseDocumentCreationParams,
  UseDocumentCreationReturn,
} from './types';

/**
 * Creates one document, also when it takes several tries. The server gives out
 * the IDs, so after a request without a reply only the list tells whether the
 * document is there.
 *
 * @example
 * ```ts
 * const { create } = useDocumentCreation({ collection, known: topics })
 * await send(() => create({ title: 'Design', summary: '', position: 1 }))
 * ```
 */
export default function useDocumentCreation<
  Collection extends ContentCollection,
>({
  collection,
  known,
}: UseDocumentCreationParams<Collection>): UseDocumentCreationReturn<Collection> {
  type Document = ContentDocuments[Collection];
  type Content = Document['content'];
  const unconfirmedRef = useRef<Content[]>([]);

  /** The one with this content comes before one with an earlier content. */
  const findCreated = async (content: Content) => {
    const documents: Document[] = await fetchDocuments({ collection });
    const created = documents.filter(
      (document) =>
        known.every(({ id }) => id !== document.id) &&
        unconfirmedRef.current.some((unconfirmed) =>
          isSameContent(unconfirmed, document.content),
        ),
    );
    return (
      created.find((document) => isSameContent(document.content, content)) ??
      created[0]
    );
  };

  const create = async (content: Content): Promise<Document> => {
    const earlier =
      unconfirmedRef.current.length > 0
        ? await findCreated(content)
        : undefined;
    if (earlier) {
      if (isSameContent(earlier.content, content)) {
        return earlier;
      }
      unconfirmedRef.current.push(content);
      const { id: documentId, revision } = earlier;
      return saveDocument({ collection, documentId, revision, content });
    }
    try {
      return await createDocument({ collection, content });
    } catch (error) {
      if (!isOutcomeUnknown(getProblem(error))) {
        throw error;
      }
      unconfirmedRef.current.push(content);
      const created = await findCreated(content).catch(() => undefined);
      if (!created || !isSameContent(created.content, content)) {
        throw error;
      }
      return created;
    }
  };

  return { create };
}
