import type { ContentCollection } from 'modules/api/constants';
import type { ContentDocuments } from 'modules/api/types';
import getDocumentSchema from 'modules/api/utils/getDocumentSchema';
import sendRequest from 'modules/api/utils/sendRequest';
import type { PublishDocumentParams } from './types';

/**
 * Shows a complete lesson or exam to learners. Topics have no such state.
 *
 * @returns The document with its new revision
 * @throws {ApiError} When the server refuses or does not reply
 *
 * @example
 * ```ts
 * const published = await publishDocument({
 *   collection: ContentCollection.Lessons,
 *   documentId: lesson.id,
 *   revision: lesson.revision,
 * })
 * ```
 */
export default function publishDocument<Collection extends ContentCollection>({
  collection,
  documentId,
  revision,
}: PublishDocumentParams<Collection>): Promise<ContentDocuments[Collection]> {
  return sendRequest({
    method: 'PUT',
    path: `/admin/${collection}/${encodeURIComponent(documentId)}/publication`,
    body: { revision },
    schema: getDocumentSchema(collection),
  });
}
