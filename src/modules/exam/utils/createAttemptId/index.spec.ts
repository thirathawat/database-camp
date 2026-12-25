import { describe, expect, it, vi } from 'vitest';

describe('createAttemptId()', async () => {
  const { default: createAttemptId } = await import('.');

  it('should write 16 random bytes as hex', () => {
    vi.spyOn(crypto, 'getRandomValues').mockImplementation((array) => {
      (array as Uint8Array).set((array as Uint8Array).map((_, at) => at * 17));
      return array;
    });

    expect(createAttemptId()).toBe('00112233445566778899aabbccddeeff');
  });
});
