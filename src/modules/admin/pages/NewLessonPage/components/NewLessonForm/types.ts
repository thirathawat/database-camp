import type { LessonDocument, TopicDocument } from 'modules/admin/types';

export interface NewLessonFormProps {
  /** At least one. */
  topics: TopicDocument[];
  lessons: LessonDocument[];
}

/** The `name` of each field. */
export type NewLessonField = 'title' | 'topicId';
