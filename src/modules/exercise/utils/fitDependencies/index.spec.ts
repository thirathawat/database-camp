import { describe, expect, it } from 'vitest';
import { ExerciseKind } from 'modules/api/constants';
import type { ExerciseOf } from 'modules/api/types';
import type { Dependency } from 'modules/exercise/types';
import fitDependencies from '.';

const determine = (determinants: string[], dependent: string): Dependency => ({
  determinants,
  dependent,
});
const gaps: ExerciseOf<ExerciseKind.FunctionalDependencies> = {
  kind: ExerciseKind.FunctionalDependencies,
  dependencies: [determine(['guest_id', ''], ''), determine([''], 'price')],
  wordBank: ['name', 'room_id'],
  showsGaps: true,
};
const open: ExerciseOf<ExerciseKind.FunctionalDependencies> = {
  ...gaps,
  dependencies: [determine(['guest_id'], ''), determine([], 'price')],
  showsGaps: false,
};

describe('fitDependencies()', () => {
  it.each`
    mode           | exercise | dependencies
    ${'with gaps'} | ${gaps}  | ${[determine(['guest_id', 'name'], 'room_id'), determine([''], 'price')]}
    ${'open'}      | ${open}  | ${[determine(['guest_id', ''], ''), determine([], 'price'), determine([''], ''), determine([], '')]}
  `(
    'should give back an answer to an unchanged exercise, $mode',
    ({ exercise, dependencies }) => {
      expect(fitDependencies({ exercise, dependencies })).toEqual(dependencies);
    },
  );

  it('should empty only the texts that are not offered any more', () => {
    const fitted = fitDependencies({
      exercise: gaps,
      dependencies: [
        determine(['guest_id', 'phone'], 'name'),
        determine(['room_id'], 'price'),
      ],
    });

    expect(fitted).toEqual([
      determine(['guest_id', ''], 'name'),
      determine(['room_id'], 'price'),
    ]);
  });

  it('should empty lost determinants and drop added parts left without any', () => {
    const fitted = fitDependencies({
      exercise: open,
      dependencies: [
        determine(['guest_id', 'phone', 'name'], 'phone'),
        determine(['phone'], 'price'),
        determine(['phone', ''], 'phone'),
        determine(['phone'], 'name'),
      ],
    });

    expect(fitted).toEqual([
      determine(['guest_id', '', 'name'], ''),
      determine([''], 'price'),
      determine([''], 'name'),
    ]);
    expect(
      fitDependencies({ exercise: open, dependencies: fitted ?? [] }),
    ).toStrictEqual(fitted);
  });

  it('should keep an added dependency that has a determinant left', () => {
    const fitted = fitDependencies({
      exercise: open,
      dependencies: [
        determine(['guest_id'], ''),
        determine([], 'price'),
        determine(['name'], 'phone'),
      ],
    });

    expect(fitted?.[2]).toEqual(determine(['name'], ''));
  });

  it('should keep a part that is not given any more as the learner’s', () => {
    const dependencies = [
      determine(['guest_id', 'name'], 'room_id'),
      determine([], 'price'),
      determine(['guest_id'], 'name'),
    ];

    const fitted = fitDependencies({
      exercise: open,
      dependencies,
    });

    expect(fitted).toEqual(dependencies);
  });

  it('should empty a gap that holds a column which is only given', () => {
    const fitted = fitDependencies({
      exercise: gaps,
      dependencies: [
        determine(['guest_id', 'price'], 'guest_id'),
        determine(['name'], 'price'),
      ],
    });

    expect(fitted).toEqual([
      determine(['guest_id', ''], ''),
      determine(['name'], 'price'),
    ]);
  });

  it.each`
    condition                         | exercise                                                                                    | dependencies
    ${'given ones changed places'}    | ${{ ...open, dependencies: [determine([], 'price'), determine(['guest_id'], '')] }}         | ${[determine(['guest_id'], 'name'), determine(['name'], 'price')]}
    ${'a given one came in front'}    | ${{ ...open, dependencies: [determine(['name'], 'room_id'), determine(['guest_id'], '')] }} | ${[determine(['guest_id'], 'name')]}
    ${'a gap dependency is gone'}     | ${gaps}                                                                                     | ${[determine(['guest_id', 'name'], 'name')]}
    ${'a gap dependency is too many'} | ${gaps}                                                                                     | ${[determine(['guest_id', ''], ''), determine([''], 'price'), determine([''], '')]}
    ${'a gap determinant is new'}     | ${gaps}                                                                                     | ${[determine(['guest_id'], ''), determine([''], 'price')]}
  `(
    'should not keep an answer when $condition',
    ({ exercise, dependencies }) => {
      expect(fitDependencies({ exercise, dependencies })).toBeUndefined();
    },
  );
});
