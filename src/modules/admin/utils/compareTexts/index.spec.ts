import { describe, expect, it } from 'vitest';

describe('compareTexts()', async () => {
  const { default: compareTexts } = await import('.');

  it.each([
    ['a', 'b', -1],
    ['b', 'a', 1],
    ['a', 'a', 0],
    ['ขยาย', 'เก่า', -1],
  ])('should compare %s with %s by code', (a, b, order) => {
    expect(compareTexts(a, b)).toBe(order);
  });
});
