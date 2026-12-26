import type { LessonDocument, TopicDocument } from 'modules/admin/types';

export interface LessonEditorProps {
  lesson: LessonDocument;
  topics: TopicDocument[];
  otherLessons: LessonDocument[];
}
