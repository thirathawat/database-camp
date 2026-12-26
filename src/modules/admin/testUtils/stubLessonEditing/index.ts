import { vi } from 'vitest';
import type { LessonEditing } from 'modules/admin/hooks/useLessonEditing/types';
import { ContentCollection } from 'modules/api/constants';
import type { StubLessonEditingParams } from './types';

/** What the pages of a lesson get, with a draft that differs by `draft`. */
export default function stubLessonEditing({
  draft = {},
  saved = {},
  isPublished = true,
  ...others
}: StubLessonEditingParams = {}): LessonEditing {
  const content = {
    topicId: 'design',
    title: 'Keys',
    text: '',
    videoUrl: '',
    position: 1,
    activities: [],
    ...saved,
  };
  return {
    editor: {
      collection: ContentCollection.Lessons,
      saved: { id: 'keys', revision: 1, isPublished, content },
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
    otherLessons: [],
    errorOf: () => undefined,
    onDelete: vi.fn(),
    ...others,
  };
}
