import { describe, expect, it } from 'vitest';
import fitText from '.';

describe('fitText()', () => {
  it.each`
    condition                     | text         | given        | fitted
    ${'an offered text'}          | ${'name'}    | ${undefined} | ${'name'}
    ${'a text not offered'}       | ${'phone'}   | ${undefined} | ${''}
    ${'an empty text'}            | ${''}        | ${undefined} | ${''}
    ${'no text to start from'}    | ${undefined} | ${undefined} | ${''}
    ${'a given text not offered'} | ${'phone'}   | ${'phone'}   | ${'phone'}
  `('should give "$fitted" for $condition', ({ text, given, fitted }) => {
    expect(fitText({ text, offered: ['name'], given })).toBe(fitted);
  });
});
