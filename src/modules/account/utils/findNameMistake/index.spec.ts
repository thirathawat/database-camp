import { describe, expect, it } from 'vitest';

describe('findNameMistake()', async () => {
  const { default: findNameMistake } = await import('.');

  it.each([
    ['a name', 'Mint'],
    ['40 characters', 'ก'.repeat(40)],
    ['40 characters that take two UTF-16 units each', '😀'.repeat(40)],
    ['40 characters between spaces', `  ${'a'.repeat(40)}  `],
  ])('should accept %s', (_case, name) => {
    expect(findNameMistake(name)).toBeUndefined();
  });

  it.each([
    ['is empty', '', 'กรอกชื่อ'],
    ['is only spaces', '   ', 'กรอกชื่อ'],
    ['has 41 characters', 'a'.repeat(41), 'ชื่อยาวเกิน 40 ตัวอักษร'],
  ])('should say what is wrong when the name %s', (_case, name, mistake) => {
    expect(findNameMistake(name)).toBe(mistake);
  });
});
