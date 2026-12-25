import { describe, expect, it } from 'vitest';
import getControlId from '.';

describe('getControlId()', () => {
  it('should join the id of the exercise and the control', () => {
    expect(getControlId({ id: 'q1', control: 'blank-0' })).toBe('q1-blank-0');
  });

  it('should be the id of the exercise for the whole of it', () => {
    expect(getControlId({ id: 'q1', control: '' })).toBe('q1');
  });
});
