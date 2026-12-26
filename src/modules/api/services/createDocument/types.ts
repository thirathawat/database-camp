import type { ContentCollection } from 'modules/api/constants';
import type { ContentDocuments } from 'modules/api/types';

export interface CreateDocumentParams<Collection extends ContentCollection> {
  collection: Collection;
  content: ContentDocuments[Collection]['content'];
}
