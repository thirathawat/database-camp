import { describe, expect, it } from 'vitest';

describe('createColumnDraft()', async () => {
  const { default: createColumnDraft } = await import('.');

  it('should make an empty column with an ID of its own', () => {
    const { id, ...column } = createColumnDraft();

    expect(column).toEqual({
      name: '',
      isPrimaryKey: false,
      isForeignKey: false,
    });
    expect(createColumnDraft().id).not.toBe(id);
  });
});
