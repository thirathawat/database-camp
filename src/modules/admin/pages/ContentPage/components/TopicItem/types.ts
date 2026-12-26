import type { LessonDocument, TopicDocument } from 'modules/admin/types';

export interface TopicItemProps {
  topic: TopicDocument;
  /** The lessons of this topic. */
  lessons: LessonDocument[];
}
