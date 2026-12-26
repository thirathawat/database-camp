import type { DocumentEditor } from 'modules/admin/hooks/useDocumentEditor/types';
import type { LessonDocument, TopicDocument } from 'modules/admin/types';
import type { ContentCollection } from 'modules/api/constants';

/** A lesson that is being edited, with what its pages need around it. */
export interface LessonEditing {
  editor: DocumentEditor<ContentCollection.Lessons>;
  topics: TopicDocument[];
  /** Every other lesson, of all topics. */
  otherLessons: LessonDocument[];
  /** What to show beside the field with this path. */
  errorOf: (path: string) => string | undefined;
}
