import type { ContentCollection } from 'modules/api/constants';
import type { ContentDocuments } from 'modules/api/types';
import getDocumentSchema from 'modules/api/utils/getDocumentSchema';
import sendRequest from 'modules/api/utils/sendRequest';
import type { SaveDocumentParams } from './types';

/**
 * Replaces the whole content of a document. Learners who can see the document
 * get the change at once; a topic has no draft state.
 *
 * @returns The document with its new revision
 * @throws {ApiError} When the server refuses or does not reply
 *
 * @example
 * ```ts
 * const saved = await saveDocument({
 *   collection: ContentCollection.Topics,
 *   documentId: topic.id,
 *   revision: topic.revision,
 *   content: { ...topic.content, title: 'Design' },
 * })
 * ```
 */
export default function saveDocument<Collection extends ContentCollection>({
  collection,
  documentId,
  revision,
  content,
}: SaveDocumentParams<Collection>): Promise<ContentDocuments[Collection]> {
  return sendRequest({
    method: 'PUT',
    path: `/admin/${collection}/${encodeURIComponent(documentId)}`,
    body: { revision, content },
    schema: getDocumentSchema(collection),
  });
}
