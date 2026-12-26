import { describe, expect, it } from 'vitest';

describe('alignParts()', async () => {
  const { default: alignParts } = await import('.');

  it.each([
    ['nothing changed', ['a', 'b'], ['a', 'b'], [0, 1]],
    ['one was added', ['a'], ['a', ''], [0]],
    ['one was edited', ['a', 'b'], ['a', 'c'], [0, 1]],
    ['the first was removed', ['', 'x', ''], ['x', ''], [-1, 0, 1]],
    ['the last was removed', ['', 'x', ''], ['', 'x'], [0, 1, -1]],
    ['one was removed and one added', ['a', 'b'], ['b', ''], [-1, 0]],
    ['one was filled in and one added', [''], ['x', ''], [0]],
    ['one of two equal ones was edited', ['a', 'a'], ['a', 'b'], [0, 1]],
    ['one of two equal ones was removed', ['a', 'a'], ['a'], [0, -1]],
    ['all were removed', ['a', 'b'], [], [-1, -1]],
  ])('should tell where parts went when %s', (_, before, after, places) => {
    expect(alignParts(before, after)).toEqual(places);
  });

  it('should recognize an edited part by what is left of it', () => {
    expect(
      alignParts(
        [
          { name: 'A', items: ['1', '2'] },
          { name: 'B', items: ['3', '4'] },
        ],
        [{ name: 'C', items: ['3', '5'] }],
      ),
    ).toEqual([-1, 0]);
  });
});
