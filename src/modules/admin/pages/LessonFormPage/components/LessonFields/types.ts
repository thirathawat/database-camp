import type {
  ErrorOf,
  LessonContent,
  LessonDocument,
  TopicDocument,
} from 'modules/admin/types';

export interface LessonFieldsProps {
  value: LessonContent;
  onChange: (value: LessonContent) => void;
  errorOf: ErrorOf;
  topics: TopicDocument[];
  /** Every other lesson, of all topics. */
  otherLessons: LessonDocument[];
}
