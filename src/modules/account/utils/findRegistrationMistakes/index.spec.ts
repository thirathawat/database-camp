import { describe, expect, it } from 'vitest';

describe('findRegistrationMistakes()', async () => {
  const { default: findRegistrationMistakes } = await import('.');

  const registration = {
    name: 'Mint',
    email: 'mint@example.com',
    password: 'password',
  };

  it.each([
    ['nothing is wrong', {}],
    ['the address has no dot, as the server allows', { email: 'mint@host' }],
    ['the address has spaces around it', { email: ' mint@example.com ' }],
  ])('should find no mistake when %s', (_case, change) => {
    expect(
      findRegistrationMistakes({ ...registration, ...change }),
    ).toStrictEqual({});
  });

  it('should pass on what is wrong with the name', () => {
    expect(
      findRegistrationMistakes({ ...registration, name: ' ' }),
    ).toStrictEqual({ name: 'กรอกชื่อ' });
  });

  it.each([
    ['is empty', ''],
    ['has no @', 'mint.example.com'],
    ['has nothing after the @', 'mint@'],
    ['has a space inside', 'mi nt@example.com'],
  ])('should mark the address when it %s', (_case, email) => {
    expect(findRegistrationMistakes({ ...registration, email })).toStrictEqual({
      email: 'กรอกอีเมลให้ครบ เช่น name@example.com',
    });
  });

  it('should pass on what is wrong with the password', () => {
    expect(
      findRegistrationMistakes({ ...registration, password: 'a'.repeat(7) }),
    ).toStrictEqual({ password: 'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร' });
  });
});
