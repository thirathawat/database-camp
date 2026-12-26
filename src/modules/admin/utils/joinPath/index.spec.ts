import { describe, expect, it } from 'vitest';

describe('joinPath()', async () => {
  const { default: joinPath } = await import('.');

  it('should put steps together as the server writes a path', () => {
    expect(joinPath(['activities', 0, 'hints', 12, 'text'])).toBe(
      'activities[0].hints[12].text',
    );
  });
});
