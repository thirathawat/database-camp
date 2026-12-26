import type {
  LessonContent,
  LessonDocument,
  TopicDocument,
} from 'modules/admin/types';

export interface LessonFieldsProps {
  value: LessonContent;
  onChange: (value: LessonContent) => void;
  /** What to show beside a field. */
  errorOf: (field: string) => string | undefined;
  topics: TopicDocument[];
  /** Every other lesson, of all topics. */
  otherLessons: LessonDocument[];
}
