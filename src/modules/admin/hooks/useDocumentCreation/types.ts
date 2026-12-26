import type { ContentCollection } from 'modules/api/constants';
import type { ContentDocuments } from 'modules/api/types';

export interface UseDocumentCreationParams<
  Collection extends ContentCollection,
> {
  collection: Collection;
  /** The documents from before, which are not the one being created. */
  known: ContentDocuments[Collection][];
}

export interface UseDocumentCreationReturn<
  Collection extends ContentCollection,
> {
  /** @throws {ApiError} When no document is known to hold this content */
  create: (
    content: ContentDocuments[Collection]['content'],
  ) => Promise<ContentDocuments[Collection]>;
}
