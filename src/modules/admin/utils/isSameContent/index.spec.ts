import { describe, expect, it } from 'vitest';

describe('isSameContent()', async () => {
  const { default: isSameContent } = await import('.');

  const content = { title: 'Keys', hints: [{ id: 'a', cost: 5 }], given: null };

  it('should not mind the order of the fields', () => {
    expect(
      isSameContent(content, {
        given: null,
        hints: [{ cost: 5, id: 'a' }],
        title: 'Keys',
      }),
    ).toBe(true);
  });

  it.each([
    ['a text', { ...content, title: 'Key' }],
    ['a value inside a list', { ...content, hints: [{ id: 'a', cost: 6 }] }],
    ['the length of a list', { ...content, hints: [] }],
    ['a field more', { ...content, story: '' }],
    ['a field less', { title: 'Keys', hints: content.hints }],
    ['a field of another name', { ...content, given: undefined, gaps: null }],
    [
      'a list in place of an object',
      { ...content, hints: { 0: content.hints[0] } },
    ],
    ['an object in place of nothing', { ...content, given: {} }],
  ])('should tell a difference in %s', (_case, other) => {
    expect(isSameContent(content, other)).toBe(false);
    expect(isSameContent(other, content)).toBe(false);
  });
});
