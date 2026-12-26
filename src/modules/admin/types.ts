import type { ContentCollection } from 'modules/api/constants';
import type { ContentDocuments } from 'modules/api/types';

export type TopicContent =
  ContentDocuments[ContentCollection.Topics]['content'];

/** The `name` of each field of a topic that can hold a mistake. */
export type TopicField = 'title' | 'position';

/** What a page passes on when a change leads back to the list. */
export interface ContentPageState {
  notice: string;
}
