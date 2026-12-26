import * as v from 'valibot';
import type { ContentCollection } from 'modules/api/constants';
import type { ContentDocuments } from 'modules/api/types';
import getDocumentSchema from 'modules/api/utils/getDocumentSchema';
import sendRequest from 'modules/api/utils/sendRequest';
import type { FetchDocumentsParams } from './types';

/**
 * Loads every document of a collection for an admin, in no order.
 *
 * @throws {ApiError} When they could not be loaded
 *
 * @example
 * ```ts
 * const topics = await fetchDocuments({
 *   collection: ContentCollection.Topics,
 *   signal,
 * })
 * ```
 */
export default async function fetchDocuments<
  Collection extends ContentCollection,
>({
  collection,
  signal,
}: FetchDocumentsParams<Collection>): Promise<ContentDocuments[Collection][]> {
  const { documents } = await sendRequest({
    method: 'GET',
    path: `/admin/${collection}`,
    signal,
    schema: v.object({
      documents: v.array(getDocumentSchema(collection)),
    }),
  });
  return documents;
}
