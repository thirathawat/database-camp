import { describe, expect, it } from 'vitest';

describe('parsePath()', async () => {
  const { default: parsePath } = await import('.');

  it.each([
    ['title', ['title']],
    ['badge.name', ['badge', 'name']],
    ['activities[0].hints[12].text', ['activities', 0, 'hints', 12, 'text']],
  ])('should split %s into its steps', (path, steps) => {
    expect(parsePath(path)).toEqual(steps);
  });
});
