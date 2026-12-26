import type { ContentCollection } from 'modules/api/constants';
import type { LoadParams } from 'modules/api/types';

export interface FetchDocumentParams<
  Collection extends ContentCollection,
> extends LoadParams {
  collection: Collection;
  documentId: string;
}
