import { describe, expect, it } from 'vitest';
import getDependencyFocus from '.';

const dependencies = [
  { determinants: ['a'], dependent: '' },
  { determinants: ['a', 'b'], dependent: '' },
];

describe('getDependencyFocus()', () => {
  it.each`
    change                                                          | controls
    ${{ type: 'addDependency' }}                                    | ${['dependency-2']}
    ${{ type: 'removeDependency', dependency: 1 }}                  | ${['dependency-0', 'add-dependency']}
    ${{ type: 'addDeterminant', dependency: 1 }}                    | ${['dependency-1-determinant-2']}
    ${{ type: 'removeDeterminant', dependency: 1, determinant: 1 }} | ${['dependency-1-determinant-0', 'dependency-1-add-determinant']}
    ${{ type: 'changeDependent', dependency: 0, text: 'a' }}        | ${[]}
  `('should lead to $controls after $change.type', ({ change, controls }) => {
    expect(getDependencyFocus({ dependencies, change })).toEqual(controls);
  });
});
