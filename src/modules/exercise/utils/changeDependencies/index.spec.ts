import { describe, expect, it } from 'vitest';
import changeDependencies from '.';

const dependencies = [{ determinants: ['id'], dependent: 'name' }];

describe('changeDependencies()', () => {
  it.each`
    condition                 | change                                                                       | expected
    ${'add a dependency'}     | ${{ type: 'addDependency' }}                                                 | ${[dependencies[0], { determinants: [''], dependent: '' }]}
    ${'remove a dependency'}  | ${{ type: 'removeDependency', dependency: 0 }}                               | ${[]}
    ${'add a determinant'}    | ${{ type: 'addDeterminant', dependency: 0 }}                                 | ${[{ determinants: ['id', ''], dependent: 'name' }]}
    ${'remove a determinant'} | ${{ type: 'removeDeterminant', dependency: 0, determinant: 0 }}              | ${[{ determinants: [], dependent: 'name' }]}
    ${'change a determinant'} | ${{ type: 'changeDeterminant', dependency: 0, determinant: 0, text: 'day' }} | ${[{ determinants: ['day'], dependent: 'name' }]}
    ${'change the dependent'} | ${{ type: 'changeDependent', dependency: 0, text: 'day' }}                   | ${[{ determinants: ['id'], dependent: 'day' }]}
  `('should $condition', ({ change, expected }) => {
    expect(changeDependencies({ dependencies, change })).toEqual(expected);
  });
  it('should remove only the part in the middle', () => {
    const [first, second, third] = [
      { determinants: ['a', 'b', 'c'], dependent: 'd' },
      { determinants: ['e'], dependent: 'f' },
      { determinants: ['g'], dependent: 'h' },
    ];
    const three = [first, second, third] as typeof dependencies;

    const fewer = changeDependencies({
      dependencies: three,
      change: { type: 'removeDependency', dependency: 1 },
    });
    const shorter = changeDependencies({
      dependencies: three,
      change: { type: 'removeDeterminant', dependency: 0, determinant: 1 },
    });

    expect(fewer).toEqual([first, third]);
    expect(shorter[0]?.determinants).toEqual(['a', 'c']);
  });
});
