import { describe, expect, it } from 'vitest';
import toTextOptions from '.';

describe('toTextOptions()', () => {
  it('should offer each text as itself', () => {
    expect(toTextOptions(['Table'])).toEqual([
      { value: 'Table', label: 'Table' },
    ]);
  });
});
