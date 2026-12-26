import { describe, expect, it } from 'vitest';

describe('findPasswordMistake()', async () => {
  const { default: findPasswordMistake } = await import('.');

  it.each([
    ['of 8 characters', 'ก'.repeat(8)],
    ['of 72 bytes', 'a'.repeat(72)],
    ['that is only spaces', ' '.repeat(8)],
  ])('should accept a password %s', (_case, password) => {
    expect(findPasswordMistake(password)).toBeUndefined();
  });

  it.each([
    ['is empty', '', 'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร'],
    ['has 7 characters', 'a'.repeat(7), 'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร'],
    ['takes 73 bytes', 'a'.repeat(73), 'รหัสผ่านต้องไม่เกิน 72 ไบต์'],
    ['has 25 Thai letters', 'ก'.repeat(25), 'รหัสผ่านต้องไม่เกิน 72 ไบต์'],
  ])('should say what is wrong when it %s', (_case, password, mistake) => {
    expect(findPasswordMistake(password)).toBe(mistake);
  });
});
