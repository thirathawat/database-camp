import type {
  ExamDocument,
  LessonDocument,
  TopicDocument,
} from 'modules/admin/types';

export interface ContentListProps {
  topics: TopicDocument[];
  lessons: LessonDocument[];
  exams: ExamDocument[];
}
