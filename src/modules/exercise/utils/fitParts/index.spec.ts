import { describe, expect, it } from 'vitest';
import fitParts from '.';

const fit = (text: string) => (text === 'gone' ? '' : text);
const getTexts = (text: string) => [text];

describe('fitParts()', () => {
  it('should drop an added part that lost its texts, and no other', () => {
    const parts = ['gone', 'kept', 'gone', '', 'kept'];

    const fitted = fitParts({ parts, placeCount: 1, fit, getTexts });

    expect(fitted).toEqual(['', 'kept', '', 'kept']);
  });
});
