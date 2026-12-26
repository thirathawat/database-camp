import type { DocumentEditor } from 'modules/admin/hooks/useDocumentEditor/types';
import type {
  ErrorOf,
  LessonDocument,
  TopicDocument,
} from 'modules/admin/types';
import type { ContentCollection } from 'modules/api/constants';

/** A lesson that is being edited, with what its pages need around it. */
export interface LessonEditing {
  editor: DocumentEditor<ContentCollection.Lessons>;
  topics: TopicDocument[];
  /** Every other lesson, of all topics. */
  otherLessons: LessonDocument[];
  errorOf: ErrorOf;
  /** Takes the admin back to the list once the lesson is deleted. */
  onDelete: () => void;
}
