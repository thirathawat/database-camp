import { describe, expect, it } from 'vitest';
import getDependencyKey from '.';

describe('getDependencyKey()', () => {
  it('should give one key whatever the order of the determinants', () => {
    const determinants = ['b', 'a'];

    const key = getDependencyKey({ determinants, dependent: 'c' });

    expect(key).toBe('[["a","b"],"c"]');
    expect(determinants).toEqual(['b', 'a']);
  });

  it.each`
    condition                 | determinants | dependent
    ${'no determinant'}       | ${[]}        | ${'c'}
    ${'an empty determinant'} | ${['a', '']} | ${'c'}
    ${'no dependent'}         | ${['a']}     | ${''}
  `('should give no key with $condition', ({ determinants, dependent }) => {
    expect(getDependencyKey({ determinants, dependent })).toBeUndefined();
  });
});
