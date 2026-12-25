import { describe, expect, it } from 'vitest';

describe('isHttpsUrl()', async () => {
  const { default: isHttpsUrl } = await import('.');

  it.each([
    ['https://example.com/video', true],
    ['http://example.com/video', false],
    ['javascript:alert(1)', false],
    ['not an address', false],
  ])('should read %s', (url, isHttps) => {
    expect(isHttpsUrl(url)).toBe(isHttps);
  });
});
