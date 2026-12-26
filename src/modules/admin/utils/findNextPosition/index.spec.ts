import { describe, expect, it } from 'vitest';

describe('findNextPosition()', async () => {
  const { default: findNextPosition } = await import('.');

  const document = (position: number) => ({
    id: '',
    content: { title: '', position },
  });

  it.each([
    ['1 without others', [], 1],
    ['the one after the last', [document(4), document(7), document(2)], 8],
    ['1 after negative ones', [document(-3)], 1],
  ])('should be %s', (_case, documents, position) => {
    expect(findNextPosition(documents)).toBe(position);
  });
});
