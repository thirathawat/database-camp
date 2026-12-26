import { describe, expect, it } from 'vitest';

describe('stubExamEditing()', async () => {
  const { default: stubExamEditing } = await import('.');

  it('should have nothing to save until the draft differs', () => {
    expect(stubExamEditing().editor.hasChanges).toBe(false);

    const { editor } = stubExamEditing({ draft: { title: 'New' } });

    expect(editor.hasChanges).toBe(true);
    expect(editor.draft.title).toBe('New');
    expect(editor.saved.content.title).toBe('Design exam');
  });

  it('should be published unless that is said', () => {
    expect(stubExamEditing().editor.saved.isPublished).toBe(true);
    expect(
      stubExamEditing({ isPublished: false }).editor.saved.isPublished,
    ).toBe(false);
  });
});
