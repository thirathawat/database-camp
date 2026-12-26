import { vi } from 'vitest';
import type { ExamEditing } from 'modules/admin/hooks/useExamEditing/types';
import { ContentCollection, ExamKind } from 'modules/api/constants';
import type { StubExamEditingParams } from './types';

/** What the pages of an exam get, with a draft that differs by `draft`. */
export default function stubExamEditing({
  draft = {},
  saved = {},
  isPublished = true,
  ...others
}: StubExamEditingParams = {}): ExamEditing {
  const content = {
    kind: ExamKind.Topic,
    topicId: 'design',
    title: 'Design exam',
    instruction: '',
    badge: { name: 'Designer' },
    questions: [],
    ...saved,
  };
  return {
    editor: {
      collection: ContentCollection.Exams,
      saved: { id: 'exam', revision: 1, isPublished, content },
      draft: { ...content, ...draft },
      setDraft: vi.fn(),
      hasChanges: Object.keys(draft).length > 0,
      isSaving: false,
      problems: [],
      refusalCount: 0,
      hasConflict: false,
      save: vi.fn(),
      setPublished: vi.fn(),
      openLatest: vi.fn(),
      remove: vi.fn(),
    },
    topics: [],
    wasPublished: isPublished,
    errorOf: () => undefined,
    onDelete: vi.fn(),
    ...others,
  };
}
