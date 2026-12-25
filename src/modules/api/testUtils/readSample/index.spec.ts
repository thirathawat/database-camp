import { describe, expect, it } from 'vitest';

describe('readSample()', async () => {
  const { default: readSample } = await import('.');

  it('should parse the shared sample of that name', () => {
    expect(readSample('requests/rename.json')).toEqual({ name: 'Mint J' });
  });
});
