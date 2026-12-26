import type {
  ExamDocument,
  LessonDocument,
  TopicDocument,
} from 'modules/admin/types';

export interface TopicItemProps {
  topic: TopicDocument;
  /** The lessons of this topic. */
  lessons: LessonDocument[];
  /** The exams of this topic, of which one at most is published. */
  exams: ExamDocument[];
}
