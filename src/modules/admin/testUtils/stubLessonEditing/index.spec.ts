import { describe, expect, it } from 'vitest';

describe('stubLessonEditing()', async () => {
  const { default: stubLessonEditing } = await import('.');

  it('should have nothing to save until the draft differs', () => {
    expect(stubLessonEditing().editor.hasChanges).toBe(false);

    const { editor } = stubLessonEditing({ draft: { title: 'New' } });

    expect(editor.hasChanges).toBe(true);
    expect(editor.draft.title).toBe('New');
    expect(editor.saved.content.title).toBe('Keys');
  });
});
