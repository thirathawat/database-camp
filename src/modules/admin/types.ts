import type { UnsendableCode } from 'modules/admin/constants';
import type {
  ContentCollection,
  ContentProblemCode,
} from 'modules/api/constants';
import type { ContentDocuments } from 'modules/api/types';

export type TopicDocument = ContentDocuments[ContentCollection.Topics];
export type TopicContent = TopicDocument['content'];

export type LessonDocument = ContentDocuments[ContentCollection.Lessons];
export type LessonContent = LessonDocument['content'];

/** What decides the place of a topic or lesson in its list. */
export interface PositionedDocument {
  id: string;
  content: { title: string; position: number };
}

/** One part of a draft that has to change. */
export interface PartProblem {
  /** Leads to the part, such as `activities[0].title`. */
  path: string;
  code: ContentProblemCode | UnsendableCode;
}

/** The `name` of each field of a topic that can hold a mistake. */
export type TopicField = 'title' | 'position';

/** What a page passes on when a change leads back to the list. */
export interface ContentPageState {
  notice: string;
}
